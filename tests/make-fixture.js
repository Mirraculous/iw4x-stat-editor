/* Regenerates tests/iw4x.stat — a SYNTHETIC sample profile.
 *
 * The fixture contains no personal data: every value below is deliberately
 * fake (round numbers, a class named «SYNTHETIC PROFILE»). The file is a
 * fully valid IW4x profile (version 161, correct CRC32 + custom-hash
 * digest), so tests/verify.js and the web editor treat it like a real one.
 *
 * The codec verification against real mod-generated profiles was done on
 * originals that live outside this repository (see docs/format.md §7).
 *
 * Run:  node tests/make-fixture.js        (overwrites tests/iw4x.stat)
 */
"use strict";
const path = require("path");
const fs = require("fs");
const S = require(path.join(__dirname, "..", "web", "js", "iw4x-stat.js"));
const H = require(path.join(__dirname, "..", "web", "js", "iw4x-hash.js"));
const OUT = path.join(__dirname, "iw4x.stat");

// fresh zeroed payload model (8188-byte SD buffer)
const ps = {
  byteStats: new Array(S.BINARY_COUNT).fill(0),
  intStats: new Array(S.DATA_COUNT).fill(0),
};

// version word (payload[4..7] == SD offset 0)
S.sdSetI32(ps, 0, 161);

// main stats (int32; offsets per defmeta v161)
S.sdSetI32(ps, 2056, 250000);   // experience (stat 2014)
S.sdSetI32(ps, 2064, 3);        // prestige   (stat 2016)
S.sdSetI32(ps, 2068, 55);       // level      (stat 2017)
S.sdSetI32(ps, 2072, 12345);    // score      (stat 2018)
S.sdSetI32(ps, 2076, 4242);     // kills      (stat 2019)
S.sdSetI32(ps, 2080, 8);        // killStreak (stat 2020)

// round summary (D4 @ 2180)
S.sdSetI32(ps, 2180, 42);       // kills this round
S.sdSetI32(ps, 2196, 3600);     // timePlayed
S.sdSetBit(ps, 2200, 0, 1);     // win = 1
S.sdSetBit(ps, 2200, 1, 0);     // loss = 0
S.sdSetU8(ps, 2201, 2);         // scoreboardType = allies
S.sdSetI32(ps, 2203, 2500);     // totalXp (unaligned i32)
S.sdSetU8(ps, 2223, 1);         // awardCount
S.sdSetU16(ps, 2224, 103);      // awards[0].award = pointscaptured
S.sdSetU16(ps, 2226, 3);        // awards[0].value
S.sdSetU16(ps, 2228, 1);        // awards[0].extra

// custom class #0 (D2 @ 3003, 64 B)
S.sdSetU8(ps, 3003, 1);         // inUse
S.sdSetU16(ps, 3004, 39);       // weaponSetups[0].weapon = cheytac
S.sdSetU16(ps, 3006, 1);        // attachment[0]
S.sdSetU8(ps, 3028, 5);         // perks[0]
S.sdSetU8(ps, 3038, 12);        // specialGrenade
const nm = "SYNTHETIC PROFILE";
for (let i = 0; i < 21; i++) S.sdSetU8(ps, 3040 + i, i < nm.length ? nm.charCodeAt(i) : 0);
S.sdSetU8(ps, 3061, 3);         // _deathstreak

// killstreaks[0]
S.sdSetU16(ps, 6529, 2);

// challenges: state u8 @ 3963+i, progress i32 @ 4475+4i.
// verify.js asserts these exact values + the global invariant
// «a not-completed slot never exceeds its own tier count».
function chSet(i, st, pr) { S.sdSetU8(ps, 3963 + i, st); S.sdSetI32(ps, 4475 + 4 * i, pr); }
chSet(0, 4, 4);      // prestige challenge, in progress
chSet(93, 5, 75);    // ch_marksman_famas, 5 tiers done
chSet(479, 2, 1);    // ch_prestige_10, completed (st > 1 tier)

// build (CRC32 recomputed inside rebuildPayload; digest = custom hash)
const payload = S.rebuildPayload(ps);
const digest = H.customHash(S.STATS_HASH, payload);
const file = S.encode(payload, digest);

// ---- verify before writing ----
if (file.length !== S.FILE_SIZE) throw new Error("size " + file.length);
const dec = S.decode(new Uint8Array(file));
if (!dec.digestMatches) throw new Error("digest mismatch");
const re = S.encode(dec.payload, dec.headerBytes);
if (!Buffer.from(re).equals(Buffer.from(file))) throw new Error("roundtrip not identical");
const ps2 = S.parsePayload(dec.payload);
if (ps2.version !== 161 || ps2.experience !== 250000 || ps2.prestige !== 3)
  throw new Error("main stats round-trip failed");

fs.writeFileSync(OUT, Buffer.from(file));
console.log("wrote " + OUT + " (8208 bytes, digest valid, roundtrip identical)");
console.log("version 161, experience 250000, prestige 3, class «SYNTHETIC PROFILE»,");
console.log("challenges 0/93/479 = 4/4, 5/75, 2/1 — all values synthetic.");