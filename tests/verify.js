/* Self-contained verification of the JS codec (web/js/*).
 * Run:  node tests/verify.js
 *
 * Checks:
 *   1. custom-hash golden vector (transform of a zero block from the MD5 IV)
 *   1b. hash port cross-check: iw4x-hash.js (readable port) == iw4x-hash-prog.js
 *       (baked reference / source of truth) on random blocks, fixture blocks
 *       and random-length framings
 *   2. decode of tests/iw4x.stat  -> digest must match the file header
 *   3. full decode -> re-encode round-trip is byte-identical
 *   4. edit workflow (change experience/prestige) -> values persist, integrity holds
 *   5. defmeta (mp/playerdata.def v161 schema) consistency
 *   6. struct/list editing via SD byte view (round, classes, cards, arrays,
 *      bitmasks) -> edit, rebuild, integrity holds, re-decode equals edits
 *   7. challenge tier thresholds (chtargets.js): names match the «challenges»
 *      enum, known threshold values, completion semantics vs tests/iw4x.stat
 *   7b. challenge menu taxonomy (chgroups.js): group classification spot checks
 *   8. localization (i18n.js): UI key coverage (en/ru), parameter
 *      substitution, default language, defmeta description coverage in both
 *      languages, localized category/group names
 */
"use strict";
const path = require("path");
const fs = require("fs");

const S = require(path.join(__dirname, "..", "web", "js", "iw4x-stat.js"));
const H = require(path.join(__dirname, "..", "web", "js", "iw4x-hash.js"));

let failures = 0;
function check(name, cond, extra) {
  const ok = !!cond;
  if (!ok) failures++;
  console.log((ok ? "  PASS  " : "  FAIL  ") + name + (extra ? "  (" + extra + ")" : ""));
}

// 1. golden hash vector
const gold = H.transformBlock(new Uint8Array(64), H.IV)
  .map(w => (w >>> 0).toString(16).padStart(8, "0")).join(" ");
check("hash golden vector", gold === "015155ef 2e5f67ab 3681c98d 7447ab15", gold);

// 1b. readable port vs baked reference (iw4x-hash-prog.js = source of truth)
const HP = require(path.join(__dirname, "..", "web", "js", "iw4x-hash-prog.js"));
{
  // deterministic LCG — the suite stays reproducible
  let s = 0xC0FFEE;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const r32 = () => Math.floor(rnd() * 4294967296) >>> 0;
  check("hash reference: golden vector + PROG size",
    HP.PROG.length === 417 &&
    HP.transformBlock(new Uint8Array(64), HP.IV)
      .map(w => (w >>> 0).toString(16).padStart(8, "0")).join(" ") ===
      "015155ef 2e5f67ab 3681c98d 7447ab15");
  let mism = 0;
  for (let t = 0; t < 256; t++) {
    const b = new Uint8Array(64);
    for (let i = 0; i < 64; i++) b[i] = Math.floor(rnd() * 256);
    const st = [r32(), r32(), r32(), r32()];
    const a = H.transformBlock(b, st), c = HP.transformBlock(b, st);
    if (a[0] !== c[0] || a[1] !== c[1] || a[2] !== c[2] || a[3] !== c[3]) mism++;
  }
  check("hash cross-check: port == reference on 256 random blocks", mism === 0,
    mism + " mismatches");
  const fp = path.join(__dirname, "iw4x.stat");
  if (fs.existsSync(fp)) {
    // fixture payload, chained block-by-block from the IV
    const decF = S.decode(new Uint8Array(fs.readFileSync(fp)));
    let stN = H.IV.slice(), stP = HP.IV.slice(), bad = -1;
    for (let i = 0; i + 64 <= decF.payload.length; i += 64) {
      const b = decF.payload.subarray(i, i + 64);
      stN = H.transformBlock(b, stN);
      stP = HP.transformBlock(b, stP);
      if (stN.join() !== stP.join()) { bad = i / 64; break; }
    }
    check("hash cross-check: fixture payload chained blocks port == reference",
      bad === -1, bad === -1 ? "" : "block " + bad);
  }
  let fmism = 0;
  for (const len of [0, 1, 55, 63, 64, 65, 127, 1000, 8196]) {
    const d = new Uint8Array(len);
    for (let i = 0; i < len; i++) d[i] = Math.floor(rnd() * 256);
    const seedV = r32();
    if (!Buffer.from(H.customHash(seedV, d)).equals(Buffer.from(HP.customHash(seedV, d)))) fmism++;
  }
  check("hash cross-check: framings (random lengths) port == reference",
    fmism === 0, fmism + " mismatches");
}

// fixture
const fixture = path.join(__dirname, "iw4x.stat");
if (!fs.existsSync(fixture)) {
  console.log("  (fixture tests/iw4x.stat missing — skipping file checks)");
} else {
  const orig = fs.readFileSync(fixture);
  const bytes = new Uint8Array(orig);

  // 2. decode + digest
  const dec = S.decode(bytes);
  check("digest matches header", dec.digestMatches);

  // 3. round-trip
  const re = S.encode(dec.payload, dec.headerBytes);
  check("decode->encode byte-identical", Buffer.from(re).equals(orig), "len " + re.length);

  // checksum (CRC32) sanity
  const ps0 = S.parsePayload(dec.payload);
  check("stored checksum == CRC32(payload[4:])",
    S.computeChecksum(dec.payload) === ps0.checksum,
    "0x" + ps0.checksum.toString(16));

  // 4. edit workflow
  const ps = S.parsePayload(dec.payload);
  ps.intStats[2014 - 2000] = 123456;   // experience
  ps.intStats[2016 - 2000] = 3;        // prestige
  const payload = S.rebuildPayload(ps);
  const digest = H.customHash(S.STATS_HASH, payload);
  const file = S.encode(payload, digest);
  const dec2 = S.decode(new Uint8Array(file));
  const ps2 = S.parsePayload(dec2.payload);
  check("edited experience persists", ps2.experience === 123456, String(ps2.experience));
  check("edited prestige persists", ps2.prestige === 3, String(ps2.prestige));
  check("edited digest valid", dec2.digestMatches);
  check("edited checksum valid", S.computeChecksum(dec2.payload) === ps2.checksum);

  // 6. struct/list editing via SD byte view (offsets >= 2180)
  {
    const psS = S.parsePayload(dec.payload);

    // baseline reads (real v161 profile)
    const kills0 = S.sdGetI32(psS, 2180);
    check("struct: round baseline readable", typeof kills0 === "number");

    // round (D4 @ 2180): i32 fields, win/loss bits, u8 enum, unaligned i32, awards D3[5]
    S.sdSetI32(psS, 2180, 777);              // kills
    S.sdSetI32(psS, 2196, 1234);             // timePlayed
    S.sdSetBit(psS, 2200, 0, 1);             // win = 1 (byte20 bit0)
    S.sdSetBit(psS, 2200, 1, 0);             // loss = 0 (byte20 bit1)
    S.sdSetU8(psS, 2201, 2);                 // scoreboardType = allies (teams enum)
    S.sdSetI32(psS, 2203, 987654);           // totalXp — unaligned i32 @ byte 23
    S.sdSetU8(psS, 2223, 5);                 // awardCount
    S.sdSetU16(psS, 2224, 103);              // awards[0].award = pointscaptured
    S.sdSetU16(psS, 2226, 42);               // awards[0].value
    S.sdSetU16(psS, 2228, 7);                // awards[0].extra

    // customClasses[0] (D2 @ 3003, 64 B)
    S.sdSetU8(psS, 3003, 1);                 // inUse
    S.sdSetU16(psS, 3004, 39);               // weaponSetups[0].weapon = cheytac
    S.sdSetU16(psS, 3006, 1);                // weaponSetups[0].attachment[0]
    S.sdSetU16(psS, 3028, 5);                // perks[0]
    S.sdSetU16(psS, 3038, 12);               // specialGrenade
    const nameStr = "TEST CLASS";
    for (let i = 0; i < 21; i++) S.sdSetU8(psS, 3040 + i, i < nameStr.length ? nameStr.charCodeAt(i) : 0);
    S.sdSetU16(psS, 3061, 3);                // _deathstreak

    // card u16 fields
    S.sdSetU16(psS, 6523, 52);               // cardIcon
    S.sdSetU16(psS, 6525, 176);              // cardTitle
    S.sdSetU16(psS, 6527, 1);                // cardNameplate

    // arrays
    S.sdSetU8(psS, 3963 + 10, 7);            // challengeState[10]
    S.sdSetI32(psS, 4475 + 4 * 10, 1234567); // challengeProgress[10]
    S.sdSetU16(psS, 6529, 2);                // killstreaks[0]
    S.sdSetU16(psS, 6535 + 6, 5);            // skills[3]

    // bitmasks
    S.sdSetBit(psS, 2308, 5, 1);             // weaponNew bit 5
    S.sdSetBit(psS, 2980, 24, 1);            // featureNew bit 24
    S.sdSetBit(psS, 7079, 3, 1);             // killstreakUnlocked bit 3

    const payloadS = S.rebuildPayload(psS);
    const digestS = H.customHash(S.STATS_HASH, payloadS);
    const fileS = S.encode(payloadS, digestS);
    const decS = S.decode(new Uint8Array(fileS));
    const psS2 = S.parsePayload(decS.payload);

    check("struct: digest valid after edits", decS.digestMatches);
    check("struct: checksum valid after edits", S.computeChecksum(decS.payload) === psS2.checksum);
    check("struct: round edits persist",
      S.sdGetI32(psS2, 2180) === 777 && S.sdGetI32(psS2, 2196) === 1234 &&
      S.sdGetBit(psS2, 2200, 0) === 1 && S.sdGetBit(psS2, 2200, 1) === 0 &&
      S.sdGetU8(psS2, 2201) === 2 && S.sdGetI32(psS2, 2203) === 987654);
    check("struct: award edits persist",
      S.sdGetU8(psS2, 2223) === 5 && S.sdGetU16(psS2, 2224) === 103 &&
      S.sdGetU16(psS2, 2226) === 42 && S.sdGetU16(psS2, 2228) === 7);
    check("struct: class edits persist",
      S.sdGetU8(psS2, 3003) === 1 && S.sdGetU16(psS2, 3004) === 39 &&
      S.sdGetU16(psS2, 3006) === 1 && S.sdGetU16(psS2, 3028) === 5 &&
      S.sdGetU16(psS2, 3038) === 12 && S.sdGetU16(psS2, 3061) === 3);
    let nm = "";
    for (let i = 0; i < 21; i++) { const c = S.sdGetU8(psS2, 3040 + i); if (!c) break; nm += String.fromCharCode(c); }
    check("struct: class name persists", nm === "TEST CLASS", nm);
    check("struct: card edits persist",
      S.sdGetU16(psS2, 6523) === 52 && S.sdGetU16(psS2, 6525) === 176 && S.sdGetU16(psS2, 6527) === 1);
    check("struct: array edits persist",
      S.sdGetU8(psS2, 3973) === 7 && S.sdGetI32(psS2, 4515) === 1234567 &&
      S.sdGetU16(psS2, 6529) === 2 && S.sdGetU16(psS2, 6541) === 5);
    check("struct: bitmask edits persist",
      S.sdGetBit(psS2, 2308, 5) === 1 && S.sdGetBit(psS2, 2980, 24) === 1 && S.sdGetBit(psS2, 7079, 3) === 1);
  }
}

// 5. defmeta consistency (mp/playerdata.def v161 schema)
const DM = require(path.join(__dirname, "..", "web", "js", "defmeta.js"));
check("defmeta: experience -> stat 2014", DM.byStat(2014) && DM.byStat(2014).name === "experience");
check("defmeta: prestige -> stat 2016", DM.byStat(2016) && DM.byStat(2016).name === "prestige");
check("defmeta: 55 fields (54 props + version)", DM.fields.length === 55, "n=" + DM.fields.length);
check("defmeta: 5 structs / 13 enums", DM.structs.length === 5 && DM.enums.length === 13);
check("defmeta: unique offsets", new Set(DM.fields.map(f => f.off)).size === DM.fields.length);
check("defmeta: int fields 4-byte aligned",
  DM.fields.every(f => f.stat == null || (f.off >= 2000 && (f.off - 2000) % 4 === 0 && f.size === 4)));
check("defmeta: int stat range 2014..2044",
  DM.fields.filter(f => f.stat != null).every(f => f.stat >= 2014 && f.stat <= 2044));
check("defmeta: features enum has 28 entries",
  DM.enums[0].entries === 28 && DM.enums[0].names && DM.enums[0].names.length === 28);
check("defmeta: enum names sigma^-1 (weapons/teams/accolades/camos)",
  DM.enumName(1, 39) === "cheytac" && DM.enumName(11, 2) === "allies" &&
  DM.enumName(7, 103) === "pointscaptured" && DM.enumName(4, 0) === "none");
check("defmeta: card icon/title pools (353/693)",
  DM.enums[8].names.length === 353 && DM.enums[9].names.length === 693 &&
  DM.enumName(8, 52) === "cardicon_beretta393_expert" && DM.enumName(9, 176) === "cardtitle_beretta393_master");
check("defmeta: struct layouts D1..D4",
  DM.structs[1].propsLayout.length === 3 && DM.structs[2].propsLayout.length === 6 &&
  DM.structs[3].propsLayout.length === 2 && DM.structs[4].propsLayout.length === 15);
check("defmeta: array descriptors (7 indexed / 18 enumed)",
  DM.indexedArrays.length === 7 && DM.enumedArrays.length === 18);

// 7. challenge tier thresholds (web/js/chtargets.js, allchallengestable.csv)
const CT = require(path.join(__dirname, "..", "web", "js", "chtargets.js"));
check("chtargets: 481 slots, names == enum «challenges»",
  CT.tiers.length === 481 && CT.names.length === 481 &&
  CT.names.every((n, i) => n === DM.enums[3].names[i]));
check("chtargets: slot 480 reserved (empty name, null tiers)",
  CT.names[480] === "" && CT.tiers[480] === null);
check("chtargets: all named slots have positive non-decreasing tiers",
  CT.names.every((n, i) => !n || (Array.isArray(CT.tiers[i]) && CT.tiers[i].length > 0 &&
    CT.tiers[i].every(v => Number.isInteger(v) && v > 0) &&
    CT.tiers[i].every((v, j) => j === 0 || v > CT.tiers[i][j - 1]))));
check("chtargets: known thresholds (prestige/marksman/expert/pr_/attach)",
  JSON.stringify(CT.tiers[0]) === "[1,2,3,4,5,6,7,8,9]" &&
  JSON.stringify(CT.tiers[93]) === "[10,25,75,150,300,500,750,1000]" && // ch_marksman_famas
  JSON.stringify(CT.tiers[94]) === "[5,15,30,75,150,250,350,500]" &&    // ch_expert_famas
  JSON.stringify(CT.tiers[CT.names.indexOf("pr_marksman_ak47")]) === "[500,1000,2500]" &&
  JSON.stringify(CT.tiers[CT.names.indexOf("ch_prestige_10")]) === "[1]" &&
  JSON.stringify(CT.tiers[CT.names.indexOf("ch_ak47_gl")]) === "[20]");
check("chtargets: completion semantics vs fixture (st > tierMax = done)", (() => {
  const psF = S.parsePayload(S.decode(fs.readFileSync(path.join(__dirname, "iw4x.stat"))).payload);
  const stOf = i => S.sdGetU8(psF, 3963 + i);
  const prOf = i => S.sdGetI32(psF, 4475 + 4 * i);
  // synthetic fixture (tests/make-fixture.js): slot 0 prestige challenge in
  // progress (4/4), slot 93 ch_marksman_famas 5 tiers (75 progress),
  // slot 479 ch_prestige_10 completed (st=2 > 1 tier)
  return stOf(0) === 4 && prOf(0) === 4 &&
    stOf(93) === 5 && prOf(93) === 75 && stOf(93) <= CT.tiers[93].length &&
    stOf(479) === 2 && stOf(479) > CT.tiers[479].length &&
    // no not-completed slot exceeds its own max
    CT.names.every((n, i) => !n || stOf(i) <= CT.tiers[i].length + 1);
})());

// 7b. challenge menu taxonomy (web/js/chgroups.js)
const CG = require(path.join(__dirname, "..", "web", "js", "chgroups.js"));
{
  const names = DM.enums[3].names;
  const built = CG.buildGroups(names);
  const at = n => names.indexOf(n);
  check("chgroups: slot 0 → prestige, no weapon key",
    built.cls[0] === "prestige" && built.wkey[0] === null);
  check("chgroups: pr_marksman_m16 → ar category + m16 subcategory",
    built.cls[at("pr_marksman_m16")] === "ar" && built.wkey[at("pr_marksman_m16")] === "m16");
  check("chgroups: attachment challenge → weapon category + key",
    built.cls[at("ch_ak47_gl")] === "ar" && built.wkey[at("ch_ak47_gl")] === "ak47");
  check("chgroups: *_pro → perks",
    built.cls[at("ch_marathon_pro")] === "perks");
  check("chgroups: special groups (equip / ks / hidden)",
    built.cls[at("ch_grenadekill")] === "equip" && built.cls[at("ch_uav")] === "ks" &&
    built.cls[at("ch_theedge")] === "hidden");
  check("chgroups: reserved slot 480 → nulls",
    built.cls[480] === null && built.wkey[480] === null);
  check("chgroups: unknown name → hidden",
    CG.buildGroups(["x", "ch_zzz_unknown"]).cls[1] === "hidden");
  check("chgroups: taxonomy shape (2 parents / 13 flat / 42 weapons)",
    CG.parents.length === 2 && CG.flat.length === 13 &&
    Object.keys(CG.weaponName).length === 42);
}

// 8. localization (web/js/i18n.js)
const I18N = require(path.join(__dirname, "..", "web", "js", "i18n.js"));
{
  // Collect every UI key used by app.js / index.html and verify both
  // language variants exist (t(key) falls back to the key itself when
  // missing — that is how absence is detected, without string literals).
  const appSrc = fs.readFileSync(path.join(__dirname, "..", "web", "js", "app.js"), "utf8");
  const htmlSrc = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const used = new Set();
  let m;
  const reT = /\bT\("([A-Za-z0-9]+)"/g;
  while ((m = reT.exec(appSrc))) used.add(m[1]);
  const reAttr = /data-i18n(?:-html|-ph|-title)?="([A-Za-z0-9]+)"/g;
  while ((m = reAttr.exec(htmlSrc))) used.add(m[1]);
  const missing = [];
  for (const k of used) {
    I18N.setLang("en");
    if (I18N.t(k) === k) missing.push(k + ":en");
    I18N.setLang("ru");
    if (I18N.t(k) === k) missing.push(k + ":ru");
  }
  I18N.setLang("en"); // restore the default language
  check("i18n: all UI keys (app.js + index.html) have en/ru translations",
    used.size > 100 && missing.length === 0,
    used.size + " keys" + (missing.length ? ", missing: " + missing.join(",") : ""));
  check("i18n: parameter substitution {n}",
    I18N.t("statusChanged", { n: 42 }) !== "statusChanged" &&
    /42/.test(I18N.t("statusChanged", { n: 42 })));
  check("i18n: default language is English", I18N.lang() === "en");
  check("i18n: en/ru variants differ for UI strings", (() => {
    I18N.setLang("en"); const enSave = I18N.t("saveBtn");
    I18N.setLang("ru"); const ruSave = I18N.t("saveBtn");
    I18N.setLang("en");
    return enSave !== ruSave && enSave.length > 0 && ruSave.length > 0;
  })());
  // DM coverage: every defmeta entry has a non-empty description in BOTH
  // languages (i18n.js DM_EN/DM_RU are the single source; defmeta.js itself
  // carries no human-readable text anymore).
  const dmMiss = [];
  const dmCheck = (kind, key) => {
    I18N.setLang("en"); const en = I18N.dmText(kind, key);
    I18N.setLang("ru"); const ru = I18N.dmText(kind, key);
    if (!en.text || !ru.text) dmMiss.push(kind + ":" + key);
    return en.text !== ru.text;
  };
  let differCount = 0;
  for (const f of DM.fields) if (dmCheck("fields", f.name)) differCount++;
  for (let si = 0; si < DM.structs.length; si++) if (dmCheck("structs", si)) differCount++;
  for (let ei = 0; ei < DM.enums.length; ei++) if (dmCheck("enums", ei)) differCount++;
  for (let ia = 0; ia < DM.indexedArrays.length; ia++) dmCheck("iarrays", ia);
  for (let ea = 0; ea < DM.enumedArrays.length; ea++) dmCheck("ears", ea);
  I18N.setLang("en");
  check("i18n: DM_EN/DM_RU cover every defmeta entry (fields/structs/enums/arrays)",
    dmMiss.length === 0, dmMiss.length ? "missing: " + dmMiss.join(",") : "");
  check("i18n: en/ru defmeta descriptions differ (majority)", differCount > 60,
    differCount + " entries differ");
  check("i18n: category names localized (array (indexed) vs ru variant), neutral stay equal", (() => {
    I18N.setLang("ru"); const ru6 = I18N.cat(6), ru0 = I18N.cat(0);
    I18N.setLang("en"); const en6 = I18N.cat(6), en0 = I18N.cat(0);
    return ru6 !== en6 && ru6.length > 0 && ru0 === en0 && en0 === "int32";
  })());
  check("i18n: challenge group names localized (grp)", (() => {
    I18N.setLang("ru"); const ruP = I18N.grp("primary");
    I18N.setLang("en"); const enP = I18N.grp("primary");
    return ruP !== enP && ruP.length > 0 && I18N.grp("no_such_id") === "no_such_id";
  })());
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : "\n" + failures + " CHECK(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
