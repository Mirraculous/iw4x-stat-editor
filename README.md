# IW4X Stats — `iw4x.stat` Profile Editor & Analyzer

> **AI disclaimer.** This project was a test of AI-assisted development using
> **Qwen4-35B-A3B**. Every line of code is AI-generated.

Reverse engineering and tooling for the multiplayer profile of **IW4x**
(a mod for Modern Warfare 2). The project reconstructs the `iw4x.stat` file
format, decrypts it, displays and edits the statistics, and encrypts it back —
**without touching the original game files**.

> All encryption/decryption and editing happen **locally**.
> The web app runs entirely in the browser; the file is never sent anywhere.

---

## Project layout

| Path | Purpose |
|------|---------|
| `docs/format.md` | Detailed description of the binary format |
| `index.html` | **Web app**: decrypt / edit / encrypt (site entry point; assets live in `web/`) |
| `web/js/iw4x-hash.js` | Custom profile hash (MD5 framing + custom 3-phase transform) — readable straight-line port, verified against the native binary |
| `web/js/iw4x-hash-prog.js` | Source of truth: the raw instruction sequence extracted from `iw4x.exe` + interpreter (reference only — not loaded by the app; tests cross-check the port against it) |
| `web/js/iw4x-stat.js` | XXTEA cipher + CRC32 + payload parsing (JS port) |
| `web/js/defmeta-data.js` | Full `mp/playerdata.def` v161 schema tables: 55 fields, layouts of 5 structs, 13 enums (σ⁻¹ names), 7 indexed and 18 enum arrays — pretty-printed, one record per line. Layout data only — all UI labels in both languages live in `i18n.js` |
| `web/js/defmeta.js` | Schema API on top of the tables: grp marker for the int-stats group, `byStat`/`byName` maps, `enumName()` |
| `web/js/chtargets.js` | Tier thresholds of all 480 challenges (csv `allchallengestable` from `code_post_gfx_mp.ff`, decoded via Java hashCode) |
| `web/js/chgroups.js` | Challenge menu taxonomy: parent/flat groups, weapon classification (`buildGroups`) |
| `web/js/i18n.js` | UI localization — **the single source of every displayed string** (EN default + RU): UI string dictionary, defmeta descriptions/notes in both languages (DM_EN/DM_RU), category and challenge group names; choice persisted in localStorage |
| `web/js/app.js` | UI logic ("Editing" and "Field dictionary" tabs) |
| `web/css/style.css` | Styles |
| `tests/iw4x.stat` | **Synthetic** sample profile for tests — no personal data; valid digest/CRC, the editor treats it like a real one |
| `tests/make-fixture.js` | Regenerates the synthetic fixture (`node tests/make-fixture.js`) |
| `tests/verify.js` | Self-check of the JS codec (`node tests/verify.js`) |

---

## Web app

Just open **`index.html`** (repository root) in a browser (double-click, or drag
and drop the file into the browser window). No server needed.

Features:

- **Localization**: an **EN / RU** language switcher in the header (English is
  the default). Every UI label, tooltip, field-dictionary description and
  challenge group name is translated; the language choice is stored in
  localStorage and survives page reloads. Switching the language re-renders
  all panes while preserving the UI state (open blocks, search filters,
  unsaved edits).
- **Decryption** of an `iw4x.stat` file (by drag-and-drop or file picker).
- **Summary**: playerdata version, CRC32 checksum (with a validity indicator),
  file digest status, size.
- **"Main" tab** — all edits go through the byte-level structured data view
  (including unaligned fields and bits) and are synchronized with the named
  statistics. Blocks:
  - **Awards** — accolade counters i32[256] @ 8…1031 in an editable grid
    (names from the "accolades" enum; search by name/index/value, "hide
    zero values" checkbox).
  - **Main stats** — collapsible block of int32[31] @ 2056…2179 (stats
    2014…2044 from `mp/playerdata.def` — the values shown in the in-game
    Barracks section; always viewed as `int32`, with names and hints;
    changed fields highlighted; experience (stat 2014) and prestige (stat
    2016) are edited here; unsigned words are hidden — they are not named
    fields of the root list).
  - **Custom classes** — each of the 15 classes is collapsible (the header
    shows the name and an "in use" mark; inside — weapon/attachments/camos/
    perks with dropdowns and hints by enum name).
  - **Challenges** — a named list with nesting following the MW2 challenge
    menu structure (categories from game files and wiki): parents "Primary
    Weapons" (assault rifles/SMGs/machine guns/sniper rifles/shield) and
    "Secondary Weapons" (machine pistols/shotguns/handguns/launchers) →
    categories → per-weapon subcategories (M16A4, FAMAS, …); prestige
    challenges pr_marksman_*/pr_expert_* are assigned to their weapon's
    subcategory; flat groups: perks, equipment, basic training, operations,
    killstreaks, precision, finishing moves, humiliation, payback, elite,
    intimidation, prestige, hidden. The name comes from the "challenges"
    enum instead of the slot number, tier state (0 — not started, 1 — in
    progress, N≥2 — N−1 tiers completed) and accumulated progress; right of
    the state field — a "current / max" tier pair (gray at state 0 —
    challenge not started, blue in progress, green when completed), right
    of the progress field — "/ X" (the threshold needed to complete the
    current tier); completed challenges (state above the max) are
    highlighted in green. Thresholds come from the `allchallengestable` csv
    table (`code_post_gfx_mp.ff`) and are stored in `web/js/chtargets.js`.
    Search by name, "hide not started" filter, "expand all" button.
  - **Player card** — icon/title/nameplate dropdowns.
  - **Killstreaks & unlocks** — killstreak reward selection (u16[3]);
    unlock bitmasks (icon/title/killstreakUnlocked) with checkboxes and
    "Mark all"/"Clear" buttons.
- **"Additional Stats" tab** — viewing-only (no edits): technical and
  less-documented statistics — bests (personal-best records per accolade,
  read-only grid), round summary (round: 15 fields + 5 awards), last-match
  «new» flags (weaponNew, perkNew, featureNew, challengeTierNew,
  killstreakNew, iconNew, titleNew; camoNew/attachmentNew — anomalous
  descriptors, semantics unknown) and unused skills.
- **"Field dictionary" tab**: the full schema (offsets, types, sizes, 5
  structs, 13 σ⁻¹ enumerations, array descriptors).
- **Saving**: CRC32 + digest recomputation and re-encryption → download a
  valid `.stat`. Also JSON export and reset to the original.

---

## Verification

```bash
node tests/verify.js
```

The script checks (55 checks):
1. golden vector of the custom hash;
2. hash port cross-check: `iw4x-hash.js` (readable port) matches the baked
   reference `iw4x-hash-prog.js` (source of truth) on random blocks, the
   fixture payload's chained blocks and random-length framings;
3. digest matches the file header;
4. decode → encode is byte-identical to the original;
5. the stored CRC32 checksum equals `CRC32(payload[4:])`;
6. editing experience/prestige persists and integrity stays valid;
7. round-trip of struct/list edits through the byte-level SD view (round,
   classes, cards, arrays, bitmasks): rebuild → digest/CRC valid → re-decode
   equals the edits;
8. defmeta consistency (offsets, σ⁻¹ enum tables, struct layouts, array
   descriptors);
9. challenge tier thresholds (`chtargets.js`): names match the "challenges"
   enum, known values (prestige 1..9, marksman/expert 8 tiers, pr_ 3 tiers),
   monotonicity and completion semantics against the `tests/iw4x.stat`
   fixture;
10. challenge menu taxonomy (`chgroups.js`): group classification spot checks;
11. localization (`i18n.js`): all UI keys (146) have en/ru translations,
    parameter substitution, EN default language, defmeta description coverage
    in both languages (DM_EN/DM_RU), localized category and challenge group
    names. No Russian strings exist outside `i18n.js` in the sources.

---

## Format in brief

The file is **8208 bytes** = 16-byte header (digest) + 8192-byte payload.
The cipher is a two-layer variant of **XXTEA** (8 rounds, delta
`0x9E3779B9`) with constant key material (the mod forces SteamID/hash).
Payload: `checksum(u32, CRC32) + binary[2000] + data[1547]` (int32). Known
fields: stat 2014 = experience, stat 2016 = prestige. The full field schema
(55 fields from `mp/playerdata.def` v161: names, offsets, types, sizes) — in
**[`docs/format.md`](docs/format.md), section 8**, in `web/js/defmeta-data.js`
(tables) and `web/js/defmeta.js` (API).

Full description — in **[`docs/format.md`](docs/format.md)**.