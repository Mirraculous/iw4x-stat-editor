# IW4x Profile Format (`iw4x.stat`)

This document describes the binary format of the Call of Duty: MW2 (IW4x)
multiplayer profile, reconstructed from the disassembly of `iw4x.exe` (x64)
and the `iw4x-client` mod sources, then verified with a **byte-exact** match
on real backup profiles (the "decrypt → encrypt" cycle returns identical
bytes, and the embedded digest matches the header).

> Code: [`web/js/iw4x-stat.js`](../web/js/iw4x-stat.js)

---

## 1. Overall file structure

Fixed file length — **8208 bytes**:

```
offset  size  description
------  ----  ----------------------------------------------------------
0       16    header   — 128-bit payload digest (encrypted)
16      8192  payload  — 8192-byte stats block (encrypted)
```

Both regions are stored as 32-bit little-endian words. The whole file is
**2052 u32 words**: 4 header words + 2048 payload words.

The `iw4x` mod forces **constant key material**, so decoding a profile it
created requires no user secret at all (neither SteamID nor a file hash):

| Name           | Value                              | Source                          |
|----------------|------------------------------------|---------------------------------|
| `SteamID`      | `0x0110000100001337`               | forced in read & write          |
| `seed`         | `0xFC30D07E`                       | `STATS_HASH` (file-hash swap)   |
| key `KF`       | `{93a48ab4, 0122c9df, ab76d29f, 20087dbe}` | `.rdata iw4x.exe @ 0x14039EF10` |
| key `K_CONST`  | `{1083aa92, 2901ff99, 20afbb11, b29b337f}` | `.rdata iw4x.exe @ 0x14039F358` |

> Note. The "native" (unpatched) IW4 scheme uses the filename
> `"%s_%I64x.stat"` and seed = `crc32(filename) + ((h>>32)^low32(h))`, where
> `h=(0xCADBAB09+steamid)*0x83F7`. The mod patches the filename format to
> `"%s"` (`0x14024B452`/`0x14024BA98`), replaces the seed function
> (`0x14024BD70` → returns `STATS_HASH`) and disables `.bak` backups.
>
> **Why any foreign profile opens.** The native `ISteamUser::GetSteamID()`
> returns a per-machine value (an ECDSA key hash, or a time-based random),
> but the mod overwrites it in both stat paths at runtime: `0x14024B3C2`
> (read — `mov r13, STATS_ID`) and `0x14024B837` (write — `mov r14,
> STATS_ID`, then the ID-derived seed term is zeroed and replaced by
> `STATS_HASH`). So every IW4x profile is written and read with the same
> constants no matter who created it. Confirmed by the
> [iw4x-client](https://github.com/iw4x/iw4x-client) source:
> `src/Components/Modules/Stats.cpp` (the runtime patches) and
> `src/Components/Modules/Stats.hpp` (`STATS_ID = 0x110000100001337`,
> `STATS_HASH = 0xFC30D07E`, kept from earlier IW4x versions "so that the
> old files still read"). `KF`/`K_CONST` are static `.rdata` tables of the
> game binary itself. The cipher therefore contains no per-user secret —
> profiles from any IW4x install can be decoded with these constants alone.

---

## 2. Cipher — two-layer XXTEA/TEA variant

Each pass is a standard TEA "butterfly" (8 rounds, delta `0x9E3779B9`), but
with a non-standard word order and a key-index offset. Two directions are
implemented: **SUB** (decryption) and **ADD** (encryption).

### Decryption (reading)

1. SUB pass over the **entire** 2052-word buffer with key `KF` → `H || P_mid`.
2. Header key: `M = H ^ K_CONST`; the low 64 bits `M ^= SteamID`.
3. SUB pass over the 2048 payload words with key `M` → `P_plain`.
4. Integrity check: `H` must equal `custom_hash(P_plain, seed)`.

### Encryption (writing) — exact inverse

1. `D = custom_hash(P_plain, seed)` (16-byte digest).
2. `M = D ^ K_CONST`; the low 64 bits `M ^= SteamID`.
3. ADD pass over the payload words with key `M` → `P_mid`.
4. ADD pass over the whole 2052-word buffer with key `KF`.

Exact pass formulas — in [`web/js/iw4x-stat.js`](../web/js/iw4x-stat.js)
(`passSub` / `passAdd`). Key details: `e = (sum >> 2) & 3`,
`DELTA = 0x9E3779B9`, key index `(q & 3) ^ e`.

### Open / save pipeline at a glance

The steps above as one data flow (function names from
[`web/js/iw4x-stat.js`](../web/js/iw4x-stat.js), digest from
[`web/js/iw4x-hash.js`](../web/js/iw4x-hash.js)):

```text
decode (open)
  file, 8208 B
    | bytesToWords -> 2052 u32 (LE)
    v
  outer TEA-SUB, key KF, 8 rounds
    +- h[0..3]      header words = 16-byte digest
    +- p[0..2047]   encrypted payload
    | M = h ^ K_CONST ; M.lo64 ^= STATS_ID        (mixHeader)
    v
  inner TEA-SUB, key M, 8 rounds
    v
  payload, 8192 B
    +- customHash(STATS_HASH, payload) == h ?     -> digestMatches
    +- parsePayload
         [0:4]       checksum u32 = CRC32([4:8192])
         [4:8]       version i32 (= binary[0..3])
         [4:2004]    binary[2000] bytes           <- SD offsets 0..1999
         [2004:8192] int32 data[1547]             <- SD offsets 2000..8187

encode (save)
  edited payload, 8192 B
    | rebuildPayload: byteStats + intStats -> bytes,
    | CRC32 recomputed into [0:4]
    v
  D = customHash(STATS_HASH, payload)             new tamper mark
    | h = D words ; M = h ^ K_CONST ; M.lo64 ^= STATS_ID
    v
  inner TEA-ADD, key M, 8 rounds          -> P_mid
    v
  outer TEA-ADD, key KF, over h || P_mid (2052 words)
    v
  file, 8208 B
```

Three marks, three roles:

- **CRC32** (payload `[0:4]`) — self-check of the stats bytes;
  `rebuildPayload` recomputes it on save.
- **Header digest** (16 B) — the mod's tamper mark: on load the game
  recomputes `custom_hash(payload, STATS_HASH)` and compares it with the
  header (section 4).
- **Inner key `M` derived from the header** — digest and encryption are
  chained: an edited payload requires a recomputed digest (the editor writes
  it on save), otherwise the file fails the game's check.

Why the codec is split in two files: `iw4x-stat.js` is the format/cipher
logic (decode/encode, payload parsing, sd accessors, CRC32); `iw4x-hash.js`
is the custom digest — a readable straight-line port of the raw instruction
sequence, which lives in `iw4x-hash-prog.js` (reference / source of truth,
section 4); the first calls the second only for the digest.

---

## 3. Payload layout (8192 bytes)

The plaintext payload is the exact server-side client structure
(`client_s::stats` from `Structs.hpp`):

```
offset   type        size   name in code        stat indices
-------  ---------  -------  ----------------  ------------------
0        u32        4        checksum          —
4        u8[2000]   2000     __s0.binary       0 .. 1999
2004     i32[1547]  6188     __s0.data         2000 .. 3546
```

Total: `4 + 2000 + 1547*4 = 8192` bytes.

### Checksum (CRC32)

The `checksum` field at the start of the payload is a standard **CRC32**
(IEEE polynomial, as in gzip/zlib/PNG) computed over all bytes **after** it,
i.e. over `payload[4:]` (8188 bytes: `binary` + `data`). The values were
verified byte-exactly on real mod-generated profiles (the originals live
outside the repository — section 7). When
editing stats this sum must be recomputed — otherwise the profile will be
rejected; our codecs (`rebuild_payload` / `rebuildPayload`) do this
automatically.

Index mapping (from `Server.cpp::SV_GetClientStat` / `SV_SetClientStat`):

```
stat i  (0    ≤ i < 2000)  ->  payload[4 + i]              (byte,  u8)
stat j  (2000 ≤ j < 3498)  ->  payload[2004 + 4*(j-2000)]  (int32, LE)
```

Indices ≥ 3498 hit `assert(0 && "Unhandled stat index")` in the engine
functions. The boundary is baked into the **original engine's client
struct**, not an IW4x invention: `Structs.hpp` (reversed from the base game)
defines `client_s::stats` as `{ u32 checksum; struct { u8 binary[2000]; int
data[1547]; } __s0; }`, and IW4x's `SV_GetClientStat` carries the matching
comment: "The stats start with a checksum, which we skip. After it come the
2000 stats that are bytes, and then the ones that are ints." The mod simply
reuses these original engine functions.

Two layers of range checks:

* engine `SV_Get/SetClientStat` — byte stats 0…1999, int32 stats 2000…3497;
* IW4x `setstat` wrapper (`Components/Modules/Stats.cpp`) — accepts
  0…3499 and rejects non-byte values for indices < 2000 ("index %i is a
  byte value"). Indices 3498…3499 pass the wrapper but then hit the
  engine's `assert(0)`.

The 2000 boundary is a property of the **stat API addressing view** only, not
of the field layout: the descriptor describes flat offsets and fields may
span it (e.g. `bests` @ 1032, 1024 B). The player data buffer itself is flat
(`PlayerDataSize = 0x1FFC` = 8188 = `binary` + `data`,
`StructuredDataBuffer {stats + 4, size}`); physically `data` reaches stat
3546, but the stat API exposes indices only up to 3497.

### The playerdata "version" field

The first 4 bytes of the player data (i.e. `payload[4:8]`, which coincides
with `binary[0..3]`) are the first `i32` of the structured data buffer — the
**playerdata schema version**. On the real profiles used for verification it
equals **161** (base IW4 version is 155; the mod's 156..161 adds unlocks).

### Known stats

| Stat index | Field     | Maximum  | Note                          |
|------------|-----------|----------|-------------------------------|
| `2014`     | experience| `2516000`| `data[14]`, XP/level          |
| `2016`     | prestige  | `10`     | `data[16]`, prestige (`MAX_PRESTIGE`) |

### Field-name source and "packed" pairs

The full field schema was extracted from the compiled `mp/playerdata.def` —
a `STRUCTURED_DATA_DEF` *XAsset*. For IW4x profiles the authoritative source
is the **multi-version descriptor set (v155..v161)** inside the mod's
patch fastfile: `zone\iw4x\x86\patch\iw4x_code_post_gfx_mp.ff` (zlib stream,
image 350169 B; v161 header: checksum `0x9085448B`, size 7085). The stock
`zone/english/code_post_gfx_mp.ff` contains only the base v155 and serves as
a cross-check source.

"Offset → stat index" mapping: offset `< 2000` → byte stat `binary[off]`;
offset `≥ 2000` → int stat `data[(off-2000)/4]`. The "property entry → name"
link in the descriptor is **positional**: the i-th entry ↔ the i-th string of
the name pool immediately following the entries. Verified with anchors from
the IW4x sources: `experience` = offset 2056 (stat 2014), `prestige` = offset
2064 (stat 2016); additionally `round` = struct #4 (128 bytes) matched in
both def versions. Known landmarks: `0` = playerdata version (i32),
`customClasses` = array @ 3003 (15 × 64 bytes), `challengeState` = @ 3963
(in v155 — 3643; a +320 shift for fields ≥ 3643 — the v159 migration).

The full table (55 fields: names → offsets → types → sizes) — in section 8.
Ratios are stored as scaled integers (`kdRatio` = K/D × 1000 etc., see the
section 8 notes). For viewing "packed" values the web editor can show any
int32 both as an integer and as a `2×u16` pair.

### Embedded strings

ASCII strings appear in the payload body — weapon/challenge names with status
marks that the game appends upon unlocking:

- `(Done)` / `(D)` — completed;
- `(Now)` — just unlocked;
- `(NF)` — not completed.

They are extracted into the `embedded_strings` JSON field (with offsets into
the payload).

---

## 4. Custom hash (`custom_hash`)

The digest in the header is computed by **not** standard MD5 but a custom
3-round variant with the MD5 IV and SHA-1 constants.

**Framing:** message = `seed (4 bytes, LE) || payload`. The bit counter is
pre-seeded with `0x20` (32 bits = 4 seed bytes), then standard MD5 padding
(`0x80` + zeros + 64-bit LE length of the total bit count). _transform_
processes 64-byte blocks and accumulates the result into the state `h[0..3]`
(as in MD5).

**Transform** (`0x14007D260`) — a fully unrolled (loop-free) function: 3
phases × 16 steps, IV = MD5 (`67452301 efcdab89 98badcfe 10325476`), rotate
schedules `3,7,11,13` / `3,5,9,13` / `3,9,11,15`; round constants: phase 1 —
none, phase 2 — `0x5a827999`, phase 3 — `0x6ed9eba1` (the SHA-1 constants).
Phase 1 is a multiplexer cascade over the seed sequence `A, D, C, B`:
`t[k] = rot(((~t[k-1] & t[k-3]) | (t[k-2] & t[k-1])) + m[k-1] + t[k-4], s)`;
phases 2–3 add the round constants and replace the and/or multiplexers with
xor parity chains. Every step consumes one message word.

The exact sequence lives in two files: **[`web/js/iw4x-hash-prog.js`](../web/js/iw4x-hash-prog.js)** is
the source of truth — the raw instructions extracted from `iw4x.exe` as a
tuple array plus a small interpreter (not loaded by the app);
**[`web/js/iw4x-hash.js`](../web/js/iw4x-hash.js)** is the readable port — a
straight-line translation, one JS statement per instruction. `tests/verify.js`
cross-checks the two 1:1 (random blocks, fixture blocks, framings).

> Reference vector: `transform(IV, 64 zero bytes) =
> 015155ef 2e5f67ab 3681c98d 7447ab15`. The implementation (`web/js/iw4x-hash.js`) reproduces this vector and the
> header digests of real profiles byte-for-byte.

---

## 5. Constants (summary)

```
DELTA        = 0x9E3779B9
STATS_ID     = 0x0110000100001337
STATS_HASH   = 0xFC30D07E            (seed)
KF           = 93a48ab4 0122c9df ab76d29f 20087dbe     @ 0x14039EF10
K_CONST      = 1083aa92 2901ff99 20afbb11 b29b337f     @ 0x14039F358
MD5 IV       = 67452301 efcdab89 98badcfe 10325476
H_R2 / H_R3  = 0x5a827999 / 0x6ed9eba1
MAX_PRESTIGE = 10
MAX_XP       = 2516000
```

Key addresses in `iw4x.exe` (image base `0x140000000`): read `0x14024B380`,
write tail `0x14024B830+`, CRC32 `0x14007D090` (polynomial `0xEDB88320`),
transform `0x14007D260`, wrappers `0x14007D030` / `0x14007D150` /
`0x14007D830`.

---

## 6. Limitations and open questions

1. ~~The full `mp/playerdata.def` field schema was not extracted~~ —
   **extracted**: 55 fields (names → offsets → types → sizes) for v161,
   layouts of structs D1..D4, descriptors of 7 indexed and 18 enum arrays,
   13 enums with σ⁻¹ names; see section 8; in the web editor — the "Main"
   tab (main stats, the awards accolade array, custom classes / challenges /
   player card / killstreaks / unlocks), the read-only "Additional Stats"
   tab (bests records, round summary, «new» flags, unused skills) and
   "Field dictionary"
   (`web/js/defmeta.js`, `web/js/app.js`).
2. ~~Clean `custom_hash` implementation~~ — **done**: `web/js/iw4x-hash.js`
   is a readable straight-line port of the transform (one JS statement per
   instruction); the raw sequence extracted from `iw4x.exe` lives in
   `web/js/iw4x-hash-prog.js` (source of truth; cross-checked 1:1 in
   `tests/verify.js`). Reproduces the reference vector and the header
   digests of real profiles (section 4). Decryption does not depend on it.
3. `statstable.csv` from `iw4x-rawfiles` is a table of **display** stats for
   weapons/perks (damage/range etc.), **not** a profile index map, so it is
   unsuitable for naming profile fields.
4. Semantics not established — shown in the read-only "Additional Stats"
   tab as raw numbers / bit fields, with notes: `camoNew`, `attachmentNew`
   (anomalous descriptors), `skills`, `challengeTierNew`, `awardCount` in D4.

---

## 7. Verified

- Decryption → encryption is byte-identical for real mod-generated
  profiles. The originals used for this verification live outside the
  repository; the in-repo fixture `tests/iw4x.stat` is **synthetic**
  (regenerate it with `tests/make-fixture.js`).
- The header digest matches `custom_hash(payload, seed)` for those files.
- `payload → dict → payload` — lossless round-trip.
- version/experience/prestige and the D1..D4 struct fields (round summary,
  classes, awards, cards, challenges) read back correctly through the
  byte-level SD view.
- The D1..D4 layouts and arrays were cross-checked against the def-block
  entry bytes and profile data.
- Round-trip of struct/list edits through the byte-level SD view (edit →
  rebuild → digest/CRC valid → re-decode equals the edits):
  `node tests/verify.js` (55 checks); in the browser — manual field editing,
  the downloaded file is byte-identical to the original outside the changed
  bytes.

---

## 8. Field names and types (`mp/playerdata.def`, v161)

### 8.1 Source and method

- **Asset**: `mp/playerdata.def`, XAsset `STRUCTURED_DATA_DEF`; the IW4x
  patch file (`zone\iw4x\x86\patch\iw4x_code_post_gfx_mp.ff`) contains a set
  of **7 versions** (v155..v161). For IW4x profiles **v161** is current
  (checksum `0x9085448B`, size 7085; v155..v158/v160 — `0x7BA0F06F`).
  Descriptor header: `enumCount = 13`, `structCount = 5`,
  `indexedArrayCount = 7`, `enumedArrayCount = 18`, root — struct #0.
- **Property entries**: 16 bytes `[f3 = -1][cat i32][union i32][offset i32]`;
  before the entries — a `-1` marker, after them — the name-string pool
  (alphabetical). The meaning of `union` depends on the category: for enum —
  the enum number, for struct — the struct number, for indexed/enum array —
  the descriptor number, for string — the buffer length, for bool — the
  **bit** offset inside the struct.
- **Entry → name mapping is positional** (i-th entry ↔ i-th pool string).
  Confirmed by anchors from the IW4x sources (`experience` @ 2056,
  `prestige` @ 2064) and by unpacking all five structs from the entry bytes.
- **Categories** (`StructuredDataTypeCategory`, `Structs.hpp`):
  `0 = int32` (4 B), `1 = byte` (1 B), `2 = bool`, `3 = string`, `4 = enum`,
  `5 = struct`, `6 = indexed array`, `7 = enum array`, `8 = float` (4 B),
  `9 = short` (2 B).
- **Enum names are in σ⁻¹ order**: `names[value] = name`. The logic — from
  `StructuredData.cpp::PatchPlayerDataEnum` (builds an index-sorted vector;
  it is never called at IW4x runtime, so the blob order is final). Verified
  on real profiles: a beretta393 expert card → `cardicon_beretta393_expert`,
  a master title → `cardtitle_beretta393_master`); `skills`/`award` names
  are consistent.
- **Enum count triplets** (`{entryCount, X, −1}`): the second value `X` is
  the number of **allocated cells** (bits for BOOL masks, elements for the
  rest) and matches all field footprints: weapons 84 → 128 bits (16 B),
  perks 97 → 128 bits, killstreaks 26 → 48 bits (6 B), features 28 → exactly
  4 B etc. The accolades triplet is `{111, 256, −1}`: both `awards` and
  `bests` use it with elemSize 4 → **256 × 4 B = 1024 B each** (verified
  against the descriptor rows @ 0xD027 and the raw profile bytes: `bests`
  words 242..255 — stat 2000..2013 — are zeros, `experience` starts at 2056).
- **Decoding the descriptor "tail"** (v161, offsets inside the def block):
  struct headers D0..D4 @ `0xC748` (16 B each: `[propCount][-1][size][bitOffset]`);
  property entries D0 @ `0xC798`, D1 @ `0xCD3C`, D2 @ `0xCD83`, D3 @ `0xCE1C`,
  D4 @ `0xCE49` (the name pool — immediately after the entries); **7 indexed
  array descriptors** @ `0xCFC7` (16 B each: `[arraySize][elemCat][elemUnion][elemSize]`);
  **18 enum array rows** @ `0xD027` (`[enumIdx][cat][0][elemSize]`,
  row k ↔ union k); enum count triplets @ `0xD147`.

### 8.2 Field table (55 entries, including the version)

Offsets are from the start of the structured data (`payload[4:]`).
`stat` — only for fields lying exactly on an int32-word boundary.

| offset | stat | field | type | size | description / note |
|-------:|-----:|-------|------|-----:|--------------------|
| 0 | — | `version` | int32 | 4 B | playerdata schema version (161) |
| 8 | — | `awards` | array (enum) | 1024 B | i32[256] — per-accolade award counts (`binary[8..1031]`) |
| 1032 | — | `bests` | array (enum) | 1024 B | i32[256] — per-accolade best single-match values (`1032..2055`) |
| 2056 | 2014 | `experience` | int32 | 4 B | XP, max 2,516,000 |
| 2060 | 2015 | `restXPGoal` | int32 | 4 B | rest XP goal |
| 2064 | 2016 | `prestige` | int32 | 4 B | prestige, max 10 |
| 2068 | 2017 | `level` | int32 | 4 B | level |
| 2072 | 2018 | `score` | int32 | 4 B | score |
| 2076 | 2019 | `kills` | int32 | 4 B | kills |
| 2080 | 2020 | `killStreak` | int32 | 4 B | kill streak (current) |
| 2084 | 2021 | `deaths` | int32 | 4 B | deaths |
| 2088 | 2022 | `deathStreak` | int32 | 4 B | death streak |
| 2092 | 2023 | `assists` | int32 | 4 B | assists |
| 2096 | 2024 | `headshots` | int32 | 4 B | headshots |
| 2100 | 2025 | `teamkills` | int32 | 4 B | team kills |
| 2104 | 2026 | `suicides` | int32 | 4 B | suicides |
| 2108 | 2027 | `timePlayedAllies` | int32 | 4 B | time played as allies |
| 2112 | 2028 | `timePlayedOpfor` | int32 | 4 B | time played as opfor |
| 2116 | 2029 | `timePlayedOther` | int32 | 4 B | time played on other teams |
| 2120 | 2030 | `timePlayedTotal` | int32 | 4 B | total time played |
| 2124 | 2031 | `kdRatio` | int32 | 4 B | K/D × 1000 (floor): kills/deaths |
| 2128 | 2032 | `wins` | int32 | 4 B | wins |
| 2132 | 2033 | `losses` | int32 | 4 B | losses |
| 2136 | 2034 | `ties` | int32 | 4 B | ties |
| 2140 | 2035 | `winStreak` | int32 | 4 B | win streak |
| 2144 | 2036 | `currentWinStreak` | int32 | 4 B | current win streak |
| 2148 | 2037 | `winLossRatio` | int32 | 4 B | W/L × 1000 (floor): wins/losses |
| 2152 | 2038 | `hits` | int32 | 4 B | hits |
| 2156 | 2039 | `misses` | int32 | 4 B | misses |
| 2160 | 2040 | `totalShots` | int32 | 4 B | total shots |
| 2164 | 2041 | `accuracy` | int32 | 4 B | accuracy: hits/totalShots × 10000 (floor) |
| 2168 | 2042 | `money` | int32 | 4 B | money |
| 2172 | 2043 | `timeSinceLastLoot` | int32 | 4 B | time since last loot |
| 2176 | 2044 | `lastPlayedTime` | int32 | 4 B | time of the last game |
| 2180 | — | `round` | struct #4 | 128 B | round summary (15 fields, see 8.3) |
| 2308 | — | `weaponNew` | BOOL mask | 16 B | new weapons: 84 significant bits (128 allocated) |
| 2324 | — | `camoNew` | raw bytes | 256 B | anomalous descriptor `{1,7,3,2}`; semantics unknown (zeros in tests) |
| 2580 | — | `attachmentNew` | raw bytes | 384 B | anomalous descriptor `{1,7,5,3}`; semantics unknown (zeros in tests) |
| 2964 | — | `perkNew` | BOOL mask | 16 B | new perks: 97 significant bits (128 allocated) |
| 2980 | — | `featureNew` | BOOL mask | 4 B | features: 28 bits (enum #0), exactly 4 bytes |
| 2984 | — | `challengeTierNew` | bool[100] | 13 B | challenge tiers: 100 bool elements → ⌈100/8⌉ = 13 B |
| 2997 | — | `killstreakNew` | BOOL mask | 6 B | new killstreaks: 26 significant bits (48 allocated) |
| 3003 | — | `customClasses` | struct #2 ×15 | 960 B | custom classes: 15 × 64 B |
| 3963 | — | `challengeState` | u8[512] | 512 B | challenge tier state (enum #3; 0 — not started, 1 — in progress, N≥2 — N−1 tiers completed; in v155 — @ 3643) |
| 4475 | — | `challengeProgress` | i32[512] | 2048 B | accumulated challenge progress (enum #3) |
| 6523 | — | `cardIcon` | enum | 2 B | card icon (u16; enum #8: 353 entries in v158+; bit 353 — v155–157 legacy) |
| 6525 | — | `cardTitle` | enum | 2 B | card title (u16; enum #9, 693 entries) |
| 6527 | — | `cardNameplate` | enum | 2 B | card nameplate (u16; enum #10, 2 entries) |
| 6529 | — | `killstreaks` | u16[3] | 6 B | selected killstreak rewards (enum #6) |
| 6535 | — | `skills` | u16[16] | 32 B | skills (enum #12 "gametypes"; semantics unclear, zeros in all available profiles — likely unused in-game) |
| 6567 | — | `iconNew` | BOOL mask | 128 B | new icons: 354 significant bits (1024 allocated) |
| 6695 | — | `titleNew` | BOOL mask | 128 B | new titles: 693 significant bits (1024 allocated) |
| 6823 | — | `iconUnlocked` | BOOL mask | 128 B | unlocked icons: 354 bits (bit 353 — v155–157 legacy) |
| 6951 | — | `titleUnlocked` | BOOL mask | 128 B | unlocked titles: 693 bits (1024 allocated) |
| 7079 | — | `killstreakUnlocked` | BOOL mask | 6 B | unlocked killstreaks: 26 bits |

Notes:

- List types and sizes were reconstructed from the descriptors (8.5) and
  confirmed by real profile bytes: `challengeState`/`challengeProgress` —
  challenge u8/i32 arrays, `killstreaks`/`skills` — u16 arrays, BOOL masks —
  bitmasks (significant bits = enum entry count, allocated — the second
  value of the count triplet).
- MW2 challenges: each has a set of tiers with thresholds (Marksman
  I…VIII by kills 10/25/75/…/1000, Expert I…VIII by headshots
  5/15/30/…/500, plus one-off ones — unlocking attachments, camos etc.).
  `challengeState[i]` = number of completed tiers + 1 (0 — not started, 1 —
  in progress, max = tier count + 1; that is what `QuickPatch::UnlockStats`
  in IW4x writes, reading thresholds from `mp/allchallengestable.csv`),
  `challengeProgress[i]` = accumulated progress counter. The slot i name
  comes from the "challenges" enum (σ⁻¹ order, `names[i]`); the mapping was
  verified on data: slot 0 `ch_prestige` (prestige = progress), slot 93
  `ch_marksman_famas` = 8 tiers / 1000 kills. Slots 480..511 —
  unnamed/reserved.
- Tier thresholds of all 480 challenges were extracted from the
  `allchallengestable` asset stringtable (24 columns × 480 rows; base file
  `zone/english/code_post_gfx_mp.ff` and the iw4x variant
  `zone/iw4x/stage/english/code_post_gfx_mp.ff`): columns 6, 8, …, 22 —
  tier progress (`QuickPatch::UnlockStats` semantics: after the j-th
  threshold maxState = j+2). Stringtable cells store {pointer, hash} pairs;
  the pointers in csv rows are misaligned to mid-string, so the values were
  recovered via the hash field = Java hashCode (h·31+c) through a hash table
  of payload strings (6741 distinct hashes) — all 480 names of column 0
  matched the "challenges" enum 1:1, no hash collisions. Tier count
  distribution: 1×222 (attachments/one-off), 2×11, 3×136 (pr_marksman/expert
  — 500/1000/2500 and 250/500/1000, special challenges), 4×15, 5×2, 6×18
  (pro perks and pistol marksman), 8×75 (weapon marksman/expert), 9×1
  (`ch_prestige` = 1..9). The data is baked into `web/js/chtargets.js`
  (order = σ⁻¹ order of the enum; slot 480 — reserved, null); the editor
  shows right of the state field a "current / max" tier pair (gray at state
  0 — challenge not started, blue in progress, green at state > max), right
  of the progress field — "/ X" (threshold of the (N−1)-th tier; after all
  tiers are completed — the last threshold), completed rows (state > max)
  are highlighted in green; fully completed categories and subcategories are
  painted green including their headers.
- Challenge grouping in the editor (= MW2 menu structure, nested): 13
  categories confirmed by game files — `code_post_gfx_mp.ff` contains
  `CHALLENGE_PERKS` → `ChallengeTable_Perk.csv`, EQUIPMENT,
  BASIC → BootCamp, OPERATIONS, KILLSTREAK, PRECISION, FINAL_KILLCAM,
  HUMILIATION, REVENGE, ELITE, INTIMIDATION → Killer, PRESTIGE, SECRET
  triplets and 43 challenge csv tables (42 weapons + shield). Display names
  were verified via `localized_code_post_gfx_mp.ff` — `WEAPON_*` keys
  (m16 = M16A4, m4 = M4A1, beretta = M9, beretta393 = M93 Raffica,
  glock = G18, m79 = Thumper, coltanaconda = .44 Magnum,
  barrett = Barrett .50cal, m21 = M21 EBR, rpg = RPG-7, …) and `CHALLENGE_*`
  keys (`ch_wopr` = "Ultimate Sacrifice", `ch_plague` = "STD",
  `ch_no` = "Martyrdoh!", `ch_masterblaster` = "Solid Steel",
  `ch_bullseye` = "Plastered", `ch_bothbarrels` = "Both Barrels" — the
  Ranger challenge). The slot order in the array does NOT follow the category
  order (slot 350 `ch_theedge` — a hidden challenge inside the "Finishing
  Moves" block), so the classification in `chgroups.js` (`IW4X_CHGROUPS.buildGroups`) goes by
  name: weapon → category by the attachment-challenge set (AR:
  gl/reflex/silencer/acog/fmj/mastery; SMG: rof/reflex/acog/fmj/mastery;
  LMG: without gl; snipers: without gl and reflex;
  pistols/machine pistols/shotguns: marksman/expert only; launchers:
  marksman only), the rest — by name lists. Display tree: "Primary Weapons"
  (AR/SMG/LMG/snipers/shield) and "Secondary Weapons" (machine
  pistols/shotguns/handguns/launchers) → categories → weapon subcategories;
  `pr_marksman_<w>`/`pr_expert_<w>` challenges (weapon challenges on the
  prestige branch, slots 1..84) are assigned to weapon subcategory w, not to
  "Prestige". Total: primary 218 (AR 90 / SMG 45 / LMG 45 / snipers 32 /
  shield 6) + secondary 71 (machine pistols 16 / shotguns 24 / pistols 16 /
  launchers 15) + perks 16 / equipment 11 / basic training 10 / operations
  13 / killstreaks 19 / precision 18 / finishing moves 14 / humiliation 17 /
  payback 10 / elite 14 / intimidation 16 / prestige 17 / hidden and other
  16 = 480.
- Ratios are stored as scaled integers (verified on real profiles):
  `kdRatio` = kills/deaths × 1000, `winLossRatio` = wins/losses × 1000,
  `accuracy` = hits/totalShots × 10000 (floor). For example, kills 4500 /
  deaths 1000 → `kdRatio` = 4500; hits 2701 / totalShots 10000 →
  `accuracy` = 2701 (27.01%).
- Fields `cardIcon`/`cardTitle`/`cardNameplate` — three consecutive u16
  (6523/6525/6527), not aligned to 4 bytes and therefore not separate
  int32 stats.
- Stat-index interval of int fields: **2014..2044** (31 fields); int stats
  2000..2013 are the tail of `bests` (`bests[242..255]`, unused — zeros in
  the test profile). Beyond the named fields the i32 region carries the rest
  of the root struct (round, classes, challenges, «new» flags,
  killstreakUnlocked — stats 2045..3271; struct D0 ends at SD offset 7084)
  and then stats 3272..3546 (SD 7088..8187 plus the 3 padding bytes of the
  stat-3271 cell) — 1103 bytes the def does not describe: reservation inside
  the fixed engine buffer, all zeros in all seven profiles (the stat API
  still addresses stats up to 3497; above that the engine asserts).
- **`awards` / `bests` (accolades) semantics.** Both are i32[256] arrays
  keyed by the «accolades» enum. 109 of the 111 enum names occur in
  `iw4mp.exe`; the two absent ones (`damagedone`, `damagetaken`) are always
  zero, and `none` (value 0) is the placeholder — leaving **108 live
  accolades**, matching the in-game UI count. `awards[i]` counts **how many
  times accolade `i` was awarded** over the career — not a raw stat total
  (the `kills` accolade counts the matches in which kills happened — at
most +1 per match — while the named `kills` stat accumulates every kill);
in a one-match
  snapshot diff every accolade triggered that match rose by exactly 1, and
  all values stay ≤ matches played. `bests[i]` is the **best single-match
  value** for accolade `i` (personal best): durations in ms (e.g. 1200000 ms = 20
  minutes), ratios ×100 (e.g. 25000 → 250.00), counts as-is; it
  changes only when a record is beaten. The engine forms these in its
  round-end processing (`endround` / `roundEnd` in `iw4mp.exe`); GSC reads
  them via `getplayerdata` and writes via `setPlayerData` (IW4x re-registers
  that command on x64 and patches the enum, but does not compute accolades
  itself). The unnamed reserve (cells 111…255, 145 × 4 B = 580 B per array)
  is **all zeros** — byte-verified across all seven available profiles; the
  256-cell allocation is a layout reservation: it fixes the offsets of the
  following fields and leaves room for future accolade ids, while the engine
  only ever writes ids ≤ 110.

### 8.3 Structs (5) — full layouts

Header sizes of D0..D4: **7085 / 12 / 64 / 6 / 128** bytes.

**D0 — root** (54 properties): offsets and types — in table 8.2.

**D1 — weapon setup (12 B)**, `weaponSetups` element:

| offset | field | type |
|-------:|-------|------|
| 0 | `weapon` | u16, enum #1 "weapons" |
| 2..5 | `attachment[2]` | u16[2], enum #2 "attachments" |
| 6 | `camo` | u16, enum #4 "camos" |
| 8..11 | — | pad |

**D2 — custom class (64 B)**, `customClasses` element:

| offset | field | type |
|-------:|-------|------|
| 0 | `inUse` | bool (u8) |
| 1..24 | `weaponSetups[2]` | D1 ×2 of 12 B |
| 25..34 | `perks[5]` | u16[5], enum #5 "perks" |
| 35 | `specialGrenade` | u16, enum #1 "weapons" |
| 37..57 | `name` | string[21] (latin/ASCII) |
| 58 | `_deathstreak` | u16, enum #5 "perks" |
| 60..63 | — | pad |

**D3 — "award/value" pair (6 B)**, round `awards` element:

| offset | field | type |
|-------:|-------|------|
| 0 | `award` | u16, enum #7 "accolades" |
| 2 | `value` | u16 (main value; per def — i32, data shows 2×u16) |
| 4 | — | u16 (extra field; observations: mvp → deaths, punisher → killStreak) |

**D4 — round summary (128 B)**, `round` field @ 2180:

| offset | field | type |
|-------:|-------|------|
| 0 | `kills` | i32 |
| 4 | `killStreak` | i32 |
| 8 | `deaths` | i32 |
| 12 | `score` | i32 |
| 16 | `timePlayed` | i32 (sec) |
| 20 bit 0 / 1 | `win` / `loss` | bool (bits) |
| 21 | `scoreboardType` | u8, enum #11 "teams" |
| 23 | `totalXp` | i32 (**unaligned**) |
| 27 | `scoreXp` | i32 |
| 31 | `challengeXp` | i32 |
| 35 | `matchXp` | i32 |
| 39 | `miscXp` | i32 |
| 43 | `awardCount` | u8 (semantics unclear) |
| 44..73 | `awards[5]` | D3 ×5 of 6 B |
| 74..127 | — | pad |

The D1..D4 layouts were confirmed by property entry bytes and data from three
real profiles (round summary, weapon-named classes carrying `(Done)`
status marks, awards mvp/punisher/pointscaptured).

### 8.4 Enumerations (13) — σ⁻¹ order `names[value] = name`

| # | entries | enum | list start (value 0…) |
|--:|--------:|------|-----------------------|
| 0 | 28 | `features` | ac, demolitions, sniper, challenges, hardcore, oldschool, clantag, prestige, cas, playercard, playercard_title, playercard_icon, token_1..token_12, ghillie_urban, ghillie_arctic, ghillie_desert, ghillie_forest |
| 1 | 84 | `weapons` | m4, m16, ak74u… (full list in defmeta-data.js) |
| 2 | 16 | `attachments` | gl, sil, ... |
| 3 | 481 | `challenges` | challenge_... |
| 4 | 11 | `camos` | none, desert, woodland, digital, red_tiger, blue_tiger, gold, prestige, arctic, red_urban, orange_fall |
| 5 | 97 | `perks` | special, flak jacket, ... |
| 6 | 26 | `killstreaks` | ... |
| 7 | 111 | `accolades` | ... (mvp = 16, punisher = 38, pointscaptured = 103) |
| 8 | 353 | `cardicons` | v158+; in v155–157 there were 354 (index 353 — legacy in `iconUnlocked`) |
| 9 | 693 | `cardtitles` | ... |
| 10 | 2 | `cardnameplates` | ... |
| 11 | 4 | `teams` | none, neutral, allies, axis |
| 12 | 9 | `gametypes` | dm, tdm, dsd, sab, dom, koth, oneflag, arena, ctf |

The value order is **not** alphabetical (σ-permutation from the blob); full
lists — in `web/js/defmeta-data.js`, the "Field dictionary" tab and the collapsible
blocks of the "Main" / "Additional Stats" tabs.

### 8.5 Array descriptors

**Indexed arrays (7 × 16 B @ 0xCFC7)** — `[arraySize][elemCat][elemUnion][elemSize]`:

| # | elements | element | elem size | usage |
|--:|---------:|---------|----------:|-------|
| 0 | 100 | bool | 1 B | `challengeTierNew` → 13 B |
| 1 | 15 | struct #2 | 64 B | `customClasses` = 960 B |
| 2 | 3 | enum #6 | 2 B | `killstreaks` = u16[3] |
| 3 | 2 | enum #2 | 2 B | D1.`attachment` = u16[2] |
| 4 | 2 | struct #1 | 12 B | D2.`weaponSetups` = D1[2] |
| 5 | 5 | enum #5 | 2 B | D2.`perks` = u16[5] |
| 6 | 5 | struct #3 | 6 B | D4.`awards` = D3[5] |

**Enum arrays (18 × 16 B @ 0xD027)** — `[enumIdx][cat][0][elemSize]`, row k ↔ union k:

| # | enum | elem type | elem size | field / purpose |
|--:|------|-----------|----------:|-----------------|
| 0 | 7 accolades | int32 | 4 B | `awards` — i32[256] per-accolade award counts @ 8…1031 |
| 1 | 7 accolades | int32 | 4 B | `bests` — i32[256] per-accolade best values @ 1032…2055 |
| 2 | 1 weapons | bool | 1 B | `weaponNew` |
| 3 | 4 camos | bool | 1 B | — (unused) |
| 4 | 1 weapons | raw | 2 B | `camoNew` — anomaly `{1,7,3,2}` |
| 5 | 2 attachments | bool | 1 B | — (unused) |
| 6 | 1 weapons | raw | 3 B | `attachmentNew` — anomaly `{1,7,5,3}` |
| 7 | 5 perks | bool | 1 B | `perkNew` |
| 8 | 0 features | bool | 1 B | `featureNew` |
| 9 | 6 killstreaks | bool | 1 B | `killstreakNew` |
| 10 | 3 challenges | byte | 1 B | `challengeState` |
| 11 | 3 challenges | int32 | 4 B | `challengeProgress` |
| 12 | 12 gametypes | short | 2 B | `skills` |
| 13 | 8 cardicons | bool | 1 B | `iconNew` |
| 14 | 9 cardtitles | bool | 1 B | `titleNew` |
| 15 | 8 cardicons | bool | 1 B | `iconUnlocked` |
| 16 | 9 cardtitles | bool | 1 B | `titleUnlocked` |
| 17 | 6 killstreaks | bool | 1 B | `killstreakUnlocked` |