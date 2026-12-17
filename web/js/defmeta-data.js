/* IW4X mp/playerdata.def — full profile schema (v161), language-neutral data.
 *
 * Source: compiled asset `mp/playerdata.def` (rdata.def) from the mod patch
 * fastfile: zone\iw4x\x86\patch\iw4x_code_post_gfx_mp.ff (zlib section,
 * image 350169 B). Header: "rdata.def", version=161, checksum=0x9085448B,
 * struct sizes D0..D4 = 7085/12/64/6/128.
 *
 * Categories (StructuredDataTypeCategory from Structs.hpp):
 *   0 int32 (4 B) | 1 byte (1 B) | 2 bool | 3 string | 4 enum
 *   5 struct | 6 indexed array | 7 enum array | 8 float | 9 short (2 B)
 *
 * Offsets are counted from the start of the structured data = payload[4:]:
 *   offset < 2000  → byte area binary[off]
 *   offset >= 2000 → int32 area (bytes accessible via S.sdGetU8/sdSetU8 etc.)
 *
 * Enum names are in σ⁻¹ order: names[value] = name (verified on real
 * profiles: cardIcon=52 → cardicon_beretta393_expert etc.). The σ logic —
 * from StructuredData.cpp PatchPlayerDataEnum (not called at runtime; the
 * blob order is final). Struct entries are matched to names positionally
 * (i-th entry ↔ i-th name-pool entry, both alphabetical).
 *
 * The second value of enum counter triplets = number of allocated cells
 * (bits for BOOL masks, elements otherwise) — matches every field footprint.
 *
 * All human-readable descriptions live in web/js/i18n.js (DM_EN/DM_RU);
 * this file carries layout/data only.
 *
 * Assembly logic (grp markers, lookup maps, enumName) lives in defmeta.js;
 * this file carries the tables only.
 */
"use strict";

globalThis.IW4X_DEFMETA_DATA = (function () {
  // Root fields (D0), sorted by offset (memory layout).
  var fields = [
    { "off": 0, "name": "version", "cat": 0, "size": 4, "stat": null, "where": "binary[0..3]" },
    { "off": 8, "name": "awards", "cat": 7, "size": 1024, "stat": null, "where": "binary[8..1031]" },
    { "off": 1032, "name": "bests", "cat": 7, "size": 1024, "stat": null, "where": "i32[256] @ 1032..2055" },
    { "off": 2056, "name": "experience", "cat": 0, "size": 4, "stat": 2014, "where": "data[14]" },
    { "off": 2060, "name": "restXPGoal", "cat": 0, "size": 4, "stat": 2015, "where": "data[15]" },
    { "off": 2064, "name": "prestige", "cat": 0, "size": 4, "stat": 2016, "where": "data[16]" },
    { "off": 2068, "name": "level", "cat": 0, "size": 4, "stat": 2017, "where": "data[17]" },
    { "off": 2072, "name": "score", "cat": 0, "size": 4, "stat": 2018, "where": "data[18]" },
    { "off": 2076, "name": "kills", "cat": 0, "size": 4, "stat": 2019, "where": "data[19]" },
    { "off": 2080, "name": "killStreak", "cat": 0, "size": 4, "stat": 2020, "where": "data[20]" },
    { "off": 2084, "name": "deaths", "cat": 0, "size": 4, "stat": 2021, "where": "data[21]" },
    { "off": 2088, "name": "deathStreak", "cat": 0, "size": 4, "stat": 2022, "where": "data[22]" },
    { "off": 2092, "name": "assists", "cat": 0, "size": 4, "stat": 2023, "where": "data[23]" },
    { "off": 2096, "name": "headshots", "cat": 0, "size": 4, "stat": 2024, "where": "data[24]" },
    { "off": 2100, "name": "teamkills", "cat": 0, "size": 4, "stat": 2025, "where": "data[25]" },
    { "off": 2104, "name": "suicides", "cat": 0, "size": 4, "stat": 2026, "where": "data[26]" },
    { "off": 2108, "name": "timePlayedAllies", "cat": 0, "size": 4, "stat": 2027, "where": "data[27]" },
    { "off": 2112, "name": "timePlayedOpfor", "cat": 0, "size": 4, "stat": 2028, "where": "data[28]" },
    { "off": 2116, "name": "timePlayedOther", "cat": 0, "size": 4, "stat": 2029, "where": "data[29]" },
    { "off": 2120, "name": "timePlayedTotal", "cat": 0, "size": 4, "stat": 2030, "where": "data[30]" },
    { "off": 2124, "name": "kdRatio", "cat": 0, "size": 4, "stat": 2031, "where": "data[31]" },
    { "off": 2128, "name": "wins", "cat": 0, "size": 4, "stat": 2032, "where": "data[32]" },
    { "off": 2132, "name": "losses", "cat": 0, "size": 4, "stat": 2033, "where": "data[33]" },
    { "off": 2136, "name": "ties", "cat": 0, "size": 4, "stat": 2034, "where": "data[34]" },
    { "off": 2140, "name": "winStreak", "cat": 0, "size": 4, "stat": 2035, "where": "data[35]" },
    { "off": 2144, "name": "currentWinStreak", "cat": 0, "size": 4, "stat": 2036, "where": "data[36]" },
    { "off": 2148, "name": "winLossRatio", "cat": 0, "size": 4, "stat": 2037, "where": "data[37]" },
    { "off": 2152, "name": "hits", "cat": 0, "size": 4, "stat": 2038, "where": "data[38]" },
    { "off": 2156, "name": "misses", "cat": 0, "size": 4, "stat": 2039, "where": "data[39]" },
    { "off": 2160, "name": "totalShots", "cat": 0, "size": 4, "stat": 2040, "where": "data[40]" },
    { "off": 2164, "name": "accuracy", "cat": 0, "size": 4, "stat": 2041, "where": "data[41]" },
    { "off": 2168, "name": "money", "cat": 0, "size": 4, "stat": 2042, "where": "data[42]" },
    { "off": 2172, "name": "timeSinceLastLoot", "cat": 0, "size": 4, "stat": 2043, "where": "data[43]" },
    { "off": 2176, "name": "lastPlayedTime", "cat": 0, "size": 4, "stat": 2044, "where": "data[44]" },
    { "off": 2180, "name": "round", "cat": 5, "size": 128, "stat": null, "where": "int data @ 45" },
    { "off": 2308, "name": "weaponNew", "cat": 7, "size": 16, "stat": null, "where": "int data @ 77", "bits": 84 },
    { "off": 2324, "name": "camoNew", "cat": 7, "size": 256, "stat": null, "where": "int data @ 81" },
    { "off": 2580, "name": "attachmentNew", "cat": 7, "size": 384, "stat": null, "where": "int data @ 145" },
    { "off": 2964, "name": "perkNew", "cat": 7, "size": 16, "stat": null, "where": "int data @ 241", "bits": 97 },
    { "off": 2980, "name": "featureNew", "cat": 7, "size": 4, "stat": null, "where": "int data @ 245", "bits": 28 },
    { "off": 2984, "name": "challengeTierNew", "cat": 6, "size": 13, "stat": null, "where": "int data @ 246", "bits": 100 },
    { "off": 2997, "name": "killstreakNew", "cat": 7, "size": 6, "stat": null, "where": "int data (unaligned)", "bits": 26 },
    { "off": 3003, "name": "customClasses", "cat": 6, "size": 960, "stat": null, "where": "int data (unaligned)" },
    { "off": 3963, "name": "challengeState", "cat": 7, "size": 512, "stat": null, "where": "int data (unaligned)" },
    { "off": 4475, "name": "challengeProgress", "cat": 7, "size": 2048, "stat": null, "where": "int data (unaligned)" },
    { "off": 6523, "name": "cardIcon", "cat": 4, "size": 2, "stat": null, "where": "int data (unaligned)" },
    { "off": 6525, "name": "cardTitle", "cat": 4, "size": 2, "stat": null, "where": "int data (unaligned)" },
    { "off": 6527, "name": "cardNameplate", "cat": 4, "size": 2, "stat": null, "where": "int data (unaligned)" },
    { "off": 6529, "name": "killstreaks", "cat": 6, "size": 6, "stat": null, "where": "int data (unaligned)" },
    { "off": 6535, "name": "skills", "cat": 7, "size": 32, "stat": null, "where": "int data (unaligned)" },
    { "off": 6567, "name": "iconNew", "cat": 7, "size": 128, "stat": null, "where": "int data (unaligned)", "bits": 354 },
    { "off": 6695, "name": "titleNew", "cat": 7, "size": 128, "stat": null, "where": "int data (unaligned)", "bits": 693 },
    { "off": 6823, "name": "iconUnlocked", "cat": 7, "size": 128, "stat": null, "where": "int data (unaligned)", "bits": 354 },
    { "off": 6951, "name": "titleUnlocked", "cat": 7, "size": 128, "stat": null, "where": "int data (unaligned)", "bits": 693 },
    { "off": 7079, "name": "killstreakUnlocked", "cat": 7, "size": 6, "stat": null, "where": "int data (unaligned)", "bits": 26 },
  ];

  // Structs: D0..D4. propsLayout — technical property descriptors
  // (name/cat/uni/off[/stat|bit|iarray]), verified against record bytes.
  var structs = [
    {
      "idx": 0,
      "props": 54,
      "size": 7085,
      "names": [
        "accuracy", // 0
        "assists", // 1
        "attachmentNew", // 2
        "awards", // 3
        "bests", // 4
        "camoNew", // 5
        "cardIcon", // 6
        "cardNameplate", // 7
        "cardTitle", // 8
        "challengeProgress", // 9
        "challengeState", // 10
        "challengeTierNew", // 11
        "currentWinStreak", // 12
        "customClasses", // 13
        "deathStreak", // 14
        "deaths", // 15
        "experience", // 16
        "featureNew", // 17
        "headshots", // 18
        "hits", // 19
        "iconNew", // 20
        "iconUnlocked", // 21
        "kdRatio", // 22
        "killStreak", // 23
        "kills", // 24
        "killstreakNew", // 25
        "killstreakUnlocked", // 26
        "killstreaks", // 27
        "lastPlayedTime", // 28
        "level", // 29
        "losses", // 30
        "misses", // 31
        "money", // 32
        "perkNew", // 33
        "prestige", // 34
        "restXPGoal", // 35
        "round", // 36
        "score", // 37
        "skills", // 38
        "suicides", // 39
        "teamkills", // 40
        "ties", // 41
        "timePlayedAllies", // 42
        "timePlayedOpfor", // 43
        "timePlayedOther", // 44
        "timePlayedTotal", // 45
        "timeSinceLastLoot", // 46
        "titleNew", // 47
        "titleUnlocked", // 48
        "totalShots", // 49
        "weaponNew", // 50
        "winLossRatio", // 51
        "winStreak", // 52
        "wins", // 53
      ],
      "propsLayout": [
        { "name": "accuracy", "cat": 0, "uni": 0, "off": 2164, "stat": 2041 },
        { "name": "assists", "cat": 0, "uni": 0, "off": 2092, "stat": 2023 },
        { "name": "attachmentNew", "cat": 7, "uni": 6, "off": 2580 },
        { "name": "awards", "cat": 7, "uni": 0, "off": 8 },
        { "name": "bests", "cat": 7, "uni": 1, "off": 1032 },
        { "name": "camoNew", "cat": 7, "uni": 4, "off": 2324 },
        { "name": "cardIcon", "cat": 4, "uni": 8, "off": 6523 },
        { "name": "cardNameplate", "cat": 4, "uni": 10, "off": 6527 },
        { "name": "cardTitle", "cat": 4, "uni": 9, "off": 6525 },
        { "name": "challengeProgress", "cat": 7, "uni": 11, "off": 4475 },
        { "name": "challengeState", "cat": 7, "uni": 10, "off": 3963 },
        { "name": "challengeTierNew", "cat": 6, "uni": 0, "off": 2984, "iarray": 0 },
        { "name": "currentWinStreak", "cat": 0, "uni": 0, "off": 2144, "stat": 2036 },
        { "name": "customClasses", "cat": 6, "uni": 1, "off": 3003, "iarray": 1 },
        { "name": "deathStreak", "cat": 0, "uni": 0, "off": 2088, "stat": 2022 },
        { "name": "deaths", "cat": 0, "uni": 0, "off": 2084, "stat": 2021 },
        { "name": "experience", "cat": 0, "uni": 0, "off": 2056, "stat": 2014 },
        { "name": "featureNew", "cat": 7, "uni": 8, "off": 2980 },
        { "name": "headshots", "cat": 0, "uni": 0, "off": 2096, "stat": 2024 },
        { "name": "hits", "cat": 0, "uni": 0, "off": 2152, "stat": 2038 },
        { "name": "iconNew", "cat": 7, "uni": 13, "off": 6567 },
        { "name": "iconUnlocked", "cat": 7, "uni": 15, "off": 6823 },
        { "name": "kdRatio", "cat": 0, "uni": 0, "off": 2124, "stat": 2031 },
        { "name": "killStreak", "cat": 0, "uni": 0, "off": 2080, "stat": 2020 },
        { "name": "kills", "cat": 0, "uni": 0, "off": 2076, "stat": 2019 },
        { "name": "killstreakNew", "cat": 7, "uni": 9, "off": 2997 },
        { "name": "killstreakUnlocked", "cat": 7, "uni": 17, "off": 7079 },
        { "name": "killstreaks", "cat": 6, "uni": 2, "off": 6529, "iarray": 2 },
        { "name": "lastPlayedTime", "cat": 0, "uni": 0, "off": 2176, "stat": 2044 },
        { "name": "level", "cat": 0, "uni": 0, "off": 2068, "stat": 2017 },
        { "name": "losses", "cat": 0, "uni": 0, "off": 2132, "stat": 2033 },
        { "name": "misses", "cat": 0, "uni": 0, "off": 2156, "stat": 2039 },
        { "name": "money", "cat": 0, "uni": 0, "off": 2168, "stat": 2042 },
        { "name": "perkNew", "cat": 7, "uni": 7, "off": 2964 },
        { "name": "prestige", "cat": 0, "uni": 0, "off": 2064, "stat": 2016 },
        { "name": "restXPGoal", "cat": 0, "uni": 0, "off": 2060, "stat": 2015 },
        { "name": "round", "cat": 5, "uni": 4, "off": 2180 },
        { "name": "score", "cat": 0, "uni": 0, "off": 2072, "stat": 2018 },
        { "name": "skills", "cat": 7, "uni": 12, "off": 6535 },
        { "name": "suicides", "cat": 0, "uni": 0, "off": 2104, "stat": 2026 },
        { "name": "teamkills", "cat": 0, "uni": 0, "off": 2100, "stat": 2025 },
        { "name": "ties", "cat": 0, "uni": 0, "off": 2136, "stat": 2034 },
        { "name": "timePlayedAllies", "cat": 0, "uni": 0, "off": 2108, "stat": 2027 },
        { "name": "timePlayedOpfor", "cat": 0, "uni": 0, "off": 2112, "stat": 2028 },
        { "name": "timePlayedOther", "cat": 0, "uni": 0, "off": 2116, "stat": 2029 },
        { "name": "timePlayedTotal", "cat": 0, "uni": 0, "off": 2120, "stat": 2030 },
        { "name": "timeSinceLastLoot", "cat": 0, "uni": 0, "off": 2172, "stat": 2043 },
        { "name": "titleNew", "cat": 7, "uni": 14, "off": 6695 },
        { "name": "titleUnlocked", "cat": 7, "uni": 16, "off": 6951 },
        { "name": "totalShots", "cat": 0, "uni": 0, "off": 2160, "stat": 2040 },
        { "name": "weaponNew", "cat": 7, "uni": 2, "off": 2308 },
        { "name": "winLossRatio", "cat": 0, "uni": 0, "off": 2148, "stat": 2037 },
        { "name": "winStreak", "cat": 0, "uni": 0, "off": 2140, "stat": 2035 },
        { "name": "wins", "cat": 0, "uni": 0, "off": 2128, "stat": 2032 },
      ],
    },
    {
      "idx": 1,
      "props": 3,
      "size": 12,
      "names": [
        "attachment", // 0
        "camo", // 1
        "weapon", // 2
      ],
      "propsLayout": [
        { "name": "weapon", "cat": 4, "uni": 1, "off": 0 },
        { "name": "attachment", "cat": 6, "uni": 3, "off": 2 },
        { "name": "camo", "cat": 4, "uni": 4, "off": 6 },
      ],
    },
    {
      "idx": 2,
      "props": 6,
      "size": 64,
      "names": [
        "_deathstreak", // 0
        "inUse", // 1
        "name", // 2
        "perks", // 3
        "specialGrenade", // 4
        "weaponSetups", // 5
      ],
      "propsLayout": [
        { "name": "inUse", "cat": 2, "uni": 0, "off": 0 },
        { "name": "weaponSetups", "cat": 6, "uni": 4, "off": 1 },
        { "name": "perks", "cat": 6, "uni": 5, "off": 25 },
        { "name": "specialGrenade", "cat": 4, "uni": 1, "off": 35 },
        { "name": "name", "cat": 3, "uni": 21, "off": 37 },
        { "name": "_deathstreak", "cat": 4, "uni": 5, "off": 58 },
      ],
    },
    {
      "idx": 3,
      "props": 2,
      "size": 6,
      "names": [
        "award", // 0
        "value", // 1
      ],
      "propsLayout": [
        { "name": "award", "cat": 4, "uni": 7, "off": 0 },
        { "name": "value", "cat": 0, "uni": 0, "off": 2 },
      ],
    },
    {
      "idx": 4,
      "props": 15,
      "size": 128,
      "names": [
        "awardCount", // 0
        "awards", // 1
        "challengeXp", // 2
        "deaths", // 3
        "killStreak", // 4
        "kills", // 5
        "loss", // 6
        "matchXp", // 7
        "miscXp", // 8
        "score", // 9
        "scoreXp", // 10
        "scoreboardType", // 11
        "timePlayed", // 12
        "totalXp", // 13
        "win", // 14
      ],
      "propsLayout": [
        { "name": "kills", "cat": 0, "uni": 0, "off": 0 },
        { "name": "killStreak", "cat": 0, "uni": 0, "off": 4 },
        { "name": "deaths", "cat": 0, "uni": 0, "off": 8 },
        { "name": "score", "cat": 0, "uni": 0, "off": 12 },
        { "name": "timePlayed", "cat": 0, "uni": 0, "off": 16 },
        { "name": "win", "cat": 2, "uni": 0, "bit": 160 },
        { "name": "loss", "cat": 2, "uni": 0, "bit": 161 },
        { "name": "scoreboardType", "cat": 4, "uni": 11, "off": 21 },
        { "name": "totalXp", "cat": 0, "uni": 0, "off": 23 },
        { "name": "scoreXp", "cat": 0, "uni": 0, "off": 27 },
        { "name": "challengeXp", "cat": 0, "uni": 0, "off": 31 },
        { "name": "matchXp", "cat": 0, "uni": 0, "off": 35 },
        { "name": "miscXp", "cat": 0, "uni": 0, "off": 39 },
        { "name": "awardCount", "cat": 1, "uni": 0, "off": 43 },
        { "name": "awards", "cat": 6, "uni": 6, "off": 44 },
      ],
    },
  ];

  // Enums: names[value] = name (σ⁻¹ order).
  var enums = [
    {
      "idx": 0,
      "entries": 28,
      "names": [
        "ac", // 0
        "demolitions", // 1
        "sniper", // 2
        "challenges", // 3
        "hardcore", // 4
        "oldschool", // 5
        "clantag", // 6
        "prestige", // 7
        "cas", // 8
        "playercard", // 9
        "playercard_title", // 10
        "playercard_icon", // 11
        "token_1", // 12
        "token_2", // 13
        "token_3", // 14
        "token_4", // 15
        "token_5", // 16
        "token_6", // 17
        "token_7", // 18
        "token_8", // 19
        "token_9", // 20
        "token_10", // 21
        "token_11", // 22
        "token_12", // 23
        "ghillie_urban", // 24
        "ghillie_arctic", // 25
        "ghillie_desert", // 26
        "ghillie_forest", // 27
      ],
    },
    {
      "idx": 1,
      "entries": 84,
      "names": [
        "none", // 0
        "beretta393", // 1
        "beretta", // 2
        "usp", // 3
        "deserteagle", // 4
        "deserteaglegold", // 5
        "coltanaconda", // 6
        "glock", // 7
        "ak47", // 8
        "mp44", // 9
        "g3", // 10
        "g36c", // 11
        "m16", // 12
        "m4", // 13
        "fn2000", // 14
        "famas", // 15
        "fal", // 16
        "scar", // 17
        "tavor", // 18
        "masada", // 19
        "mp5k", // 20
        "uzi", // 21
        "p90", // 22
        "kriss", // 23
        "ump45", // 24
        "pp2000", // 25
        "tmp", // 26
        "m1014", // 27
        "ranger", // 28
        "striker", // 29
        "aa12", // 30
        "model1887", // 31
        "spas12", // 32
        "rpd", // 33
        "sa80", // 34
        "aug", // 35
        "mg4", // 36
        "m240", // 37
        "barrett", // 38
        "cheytac", // 39
        "m21", // 40
        "wa2000", // 41
        "gl", // 42
        "rpg", // 43
        "c4", // 44
        "c4Death", // 45
        "claymore", // 46
        "javelin", // 47
        "stinger", // 48
        "at4", // 49
        "m79", // 50
        "frag_grenade", // 51
        "frag_scavenger_grenade", // 52
        "flash_grenade", // 53
        "smoke_grenade", // 54
        "concussion_grenade", // 55
        "emp_grenade", // 56
        "riotshield", // 57
        "throwingknife", // 58
        "m40a3", // 59
        "ak47classic", // 60
        "ak74u", // 61
        "peacekeeper", // 62
        "dragunov", // 63
        "onemanarmy", // 64
        "iw3_skorpion", // 65
        "iw3_g36c", // 66
        "iw3_mp44", // 67
        "iw3_mp5", // 68
        "iw3_m21", // 69
        "iw3_m40a3", // 70
        "iw3_ak47", // 71
        "iw3_ak74u", // 72
        "iw3_winchester1200", // 73
        "iw3_remington700", // 74
        "iw3_m14", // 75
        "iw3_dragunov", // 76
        "iw3_barrett", // 77
        "iw3_saw", // 78
        "iw3_m4", // 79
        "iw3_m60e4", // 80
        "iw3_m16", // 81
        "iw3_g3", // 82
        "iw3_colt45", // 83
      ],
    },
    {
      "idx": 2,
      "entries": 16,
      "names": [
        "none", // 0
        "gl", // 1
        "reflex", // 2
        "silencer", // 3
        "acog", // 4
        "grip", // 5
        "akimbo", // 6
        "thermal", // 7
        "shotgun", // 8
        "heartbeat", // 9
        "fmj", // 10
        "xmags", // 11
        "rof", // 12
        "boom", // 13
        "eotech", // 14
        "tactical", // 15
      ],
    },
    {
      "idx": 3,
      "entries": 481,
      "names": [
        "ch_prestige", // 0
        "pr_marksman_m16", // 1
        "pr_expert_m16", // 2
        "pr_marksman_famas", // 3
        "pr_expert_famas", // 4
        "pr_marksman_tavor", // 5
        "pr_expert_tavor", // 6
        "pr_marksman_fal", // 7
        "pr_expert_fal", // 8
        "pr_marksman_ak47", // 9
        "pr_expert_ak47", // 10
        "pr_marksman_m240", // 11
        "pr_expert_m240", // 12
        "pr_marksman_m4", // 13
        "pr_expert_m4", // 14
        "pr_marksman_masada", // 15
        "pr_expert_masada", // 16
        "pr_marksman_scar", // 17
        "pr_expert_scar", // 18
        "pr_marksman_fn2000", // 19
        "pr_expert_fn2000", // 20
        "pr_marksman_cheytac", // 21
        "pr_expert_cheytac", // 22
        "pr_marksman_barrett", // 23
        "pr_expert_barrett", // 24
        "pr_marksman_m21", // 25
        "pr_expert_m21", // 26
        "pr_marksman_kriss", // 27
        "pr_expert_kriss", // 28
        "pr_marksman_ump45", // 29
        "pr_expert_ump45", // 30
        "pr_marksman_uzi", // 31
        "pr_expert_uzi", // 32
        "pr_marksman_p90", // 33
        "pr_expert_p90", // 34
        "pr_marksman_mp5k", // 35
        "pr_expert_mp5k", // 36
        "pr_marksman_rpd", // 37
        "pr_expert_rpd", // 38
        "pr_marksman_sa80", // 39
        "pr_expert_sa80", // 40
        "pr_marksman_aug", // 41
        "pr_expert_aug", // 42
        "pr_marksman_tmp", // 43
        "pr_expert_tmp", // 44
        "pr_marksman_pp2000", // 45
        "pr_expert_pp2000", // 46
        "pr_marksman_glock", // 47
        "pr_expert_glock", // 48
        "pr_marksman_beretta393", // 49
        "pr_expert_beretta393", // 50
        "pr_marksman_striker", // 51
        "pr_expert_striker", // 52
        "pr_marksman_m1014", // 53
        "pr_expert_m1014", // 54
        "pr_marksman_spas12", // 55
        "pr_expert_spas12", // 56
        "pr_marksman_aa12", // 57
        "pr_expert_aa12", // 58
        "pr_marksman_model1887", // 59
        "pr_expert_model1887", // 60
        "pr_marksman_ranger", // 61
        "pr_expert_ranger", // 62
        "pr_marksman_beretta", // 63
        "pr_expert_beretta", // 64
        "pr_marksman_usp", // 65
        "pr_expert_usp", // 66
        "pr_marksman_deserteagle", // 67
        "pr_expert_deserteagle", // 68
        "pr_marksman_coltanaconda", // 69
        "pr_expert_coltanaconda", // 70
        "pr_marksman_wa2000", // 71
        "pr_expert_wa2000", // 72
        "pr_marksman_mg4", // 73
        "pr_expert_mg4", // 74
        "pr_marksman_at4", // 75
        "pr_expert_at4", // 76
        "pr_marksman_rpg", // 77
        "pr_expert_rpg", // 78
        "pr_marksman_javelin", // 79
        "pr_expert_javelin", // 80
        "pr_marksman_m79", // 81
        "pr_expert_m79", // 82
        "pr_marksman_stinger", // 83
        "pr_expert_stinger", // 84
        "ch_marksman_m16", // 85
        "ch_expert_m16", // 86
        "ch_m16_gl", // 87
        "ch_m16_reflex", // 88
        "ch_m16_silencer", // 89
        "ch_m16_acog", // 90
        "ch_m16_fmj", // 91
        "ch_m16_mastery", // 92
        "ch_marksman_famas", // 93
        "ch_expert_famas", // 94
        "ch_famas_gl", // 95
        "ch_famas_reflex", // 96
        "ch_famas_silencer", // 97
        "ch_famas_acog", // 98
        "ch_famas_fmj", // 99
        "ch_famas_mastery", // 100
        "ch_marksman_tavor", // 101
        "ch_expert_tavor", // 102
        "ch_tavor_gl", // 103
        "ch_tavor_reflex", // 104
        "ch_tavor_silencer", // 105
        "ch_tavor_acog", // 106
        "ch_tavor_fmj", // 107
        "ch_tavor_mastery", // 108
        "ch_marksman_fal", // 109
        "ch_expert_fal", // 110
        "ch_fal_gl", // 111
        "ch_fal_reflex", // 112
        "ch_fal_silencer", // 113
        "ch_fal_acog", // 114
        "ch_fal_fmj", // 115
        "ch_fal_mastery", // 116
        "ch_marksman_ak47", // 117
        "ch_expert_ak47", // 118
        "ch_ak47_gl", // 119
        "ch_ak47_reflex", // 120
        "ch_ak47_silencer", // 121
        "ch_ak47_acog", // 122
        "ch_ak47_fmj", // 123
        "ch_ak47_mastery", // 124
        "ch_marksman_m240", // 125
        "ch_expert_m240", // 126
        "ch_m240_reflex", // 127
        "ch_m240_silencer", // 128
        "ch_m240_acog", // 129
        "ch_m240_fmj", // 130
        "ch_m240_mastery", // 131
        "ch_marksman_m4", // 132
        "ch_expert_m4", // 133
        "ch_m4_gl", // 134
        "ch_m4_reflex", // 135
        "ch_m4_silencer", // 136
        "ch_m4_acog", // 137
        "ch_m4_fmj", // 138
        "ch_m4_mastery", // 139
        "ch_marksman_masada", // 140
        "ch_expert_masada", // 141
        "ch_masada_gl", // 142
        "ch_masada_reflex", // 143
        "ch_masada_silencer", // 144
        "ch_masada_acog", // 145
        "ch_masada_fmj", // 146
        "ch_masada_mastery", // 147
        "ch_marksman_scar", // 148
        "ch_expert_scar", // 149
        "ch_scar_gl", // 150
        "ch_scar_reflex", // 151
        "ch_scar_silencer", // 152
        "ch_scar_acog", // 153
        "ch_scar_fmj", // 154
        "ch_scar_mastery", // 155
        "ch_marksman_fn2000", // 156
        "ch_expert_fn2000", // 157
        "ch_fn2000_gl", // 158
        "ch_fn2000_reflex", // 159
        "ch_fn2000_silencer", // 160
        "ch_fn2000_acog", // 161
        "ch_fn2000_fmj", // 162
        "ch_fn2000_mastery", // 163
        "ch_marksman_cheytac", // 164
        "ch_expert_cheytac", // 165
        "ch_cheytac_silencer", // 166
        "ch_cheytac_acog", // 167
        "ch_cheytac_fmj", // 168
        "ch_cheytac_mastery", // 169
        "ch_marksman_barrett", // 170
        "ch_expert_barrett", // 171
        "ch_barrett_silencer", // 172
        "ch_barrett_acog", // 173
        "ch_barrett_fmj", // 174
        "ch_barrett_mastery", // 175
        "ch_marksman_m21", // 176
        "ch_expert_m21", // 177
        "ch_m21_silencer", // 178
        "ch_m21_acog", // 179
        "ch_m21_fmj", // 180
        "ch_m21_mastery", // 181
        "ch_marksman_kriss", // 182
        "ch_expert_kriss", // 183
        "ch_kriss_rof", // 184
        "ch_kriss_reflex", // 185
        "ch_kriss_acog", // 186
        "ch_kriss_fmj", // 187
        "ch_kriss_mastery", // 188
        "ch_marksman_ump45", // 189
        "ch_expert_ump45", // 190
        "ch_ump45_rof", // 191
        "ch_ump45_reflex", // 192
        "ch_ump45_acog", // 193
        "ch_ump45_fmj", // 194
        "ch_ump45_mastery", // 195
        "ch_marksman_uzi", // 196
        "ch_expert_uzi", // 197
        "ch_uzi_rof", // 198
        "ch_uzi_reflex", // 199
        "ch_uzi_acog", // 200
        "ch_uzi_fmj", // 201
        "ch_uzi_mastery", // 202
        "ch_marksman_p90", // 203
        "ch_expert_p90", // 204
        "ch_p90_rof", // 205
        "ch_p90_reflex", // 206
        "ch_p90_acog", // 207
        "ch_p90_fmj", // 208
        "ch_p90_mastery", // 209
        "ch_marksman_mp5k", // 210
        "ch_expert_mp5k", // 211
        "ch_mp5k_rof", // 212
        "ch_mp5k_reflex", // 213
        "ch_mp5k_acog", // 214
        "ch_mp5k_fmj", // 215
        "ch_mp5k_mastery", // 216
        "ch_marksman_rpd", // 217
        "ch_expert_rpd", // 218
        "ch_rpd_silencer", // 219
        "ch_rpd_reflex", // 220
        "ch_rpd_acog", // 221
        "ch_rpd_fmj", // 222
        "ch_rpd_mastery", // 223
        "ch_marksman_sa80", // 224
        "ch_expert_sa80", // 225
        "ch_sa80_silencer", // 226
        "ch_sa80_reflex", // 227
        "ch_sa80_acog", // 228
        "ch_sa80_fmj", // 229
        "ch_sa80_mastery", // 230
        "ch_marksman_aug", // 231
        "ch_expert_aug", // 232
        "ch_aug_silencer", // 233
        "ch_aug_reflex", // 234
        "ch_aug_acog", // 235
        "ch_aug_fmj", // 236
        "ch_aug_mastery", // 237
        "ch_marksman_wa2000", // 238
        "ch_expert_wa2000", // 239
        "ch_wa2000_silencer", // 240
        "ch_wa2000_acog", // 241
        "ch_wa2000_fmj", // 242
        "ch_wa2000_mastery", // 243
        "ch_expert_mg4", // 244
        "ch_marksman_mg4", // 245
        "ch_mg4_silencer", // 246
        "ch_mg4_reflex", // 247
        "ch_mg4_acog", // 248
        "ch_mg4_fmj", // 249
        "ch_mg4_mastery", // 250
        "ch_marksman_tmp", // 251
        "ch_expert_tmp", // 252
        "ch_marksman_pp2000", // 253
        "ch_expert_pp2000", // 254
        "ch_marksman_glock", // 255
        "ch_expert_glock", // 256
        "ch_marksman_beretta393", // 257
        "ch_expert_beretta393", // 258
        "ch_marksman_striker", // 259
        "ch_expert_striker", // 260
        "ch_marksman_m1014", // 261
        "ch_expert_m1014", // 262
        "ch_marksman_spas12", // 263
        "ch_expert_spas12", // 264
        "ch_marksman_aa12", // 265
        "ch_expert_aa12", // 266
        "ch_marksman_model1887", // 267
        "ch_expert_model1887", // 268
        "ch_marksman_ranger", // 269
        "ch_expert_ranger", // 270
        "ch_marksman_beretta", // 271
        "ch_expert_beretta", // 272
        "ch_marksman_usp", // 273
        "ch_expert_usp", // 274
        "ch_marksman_deserteagle", // 275
        "ch_expert_deserteagle", // 276
        "ch_marksman_coltanaconda", // 277
        "ch_expert_coltanaconda", // 278
        "ch_marksman_at4", // 279
        "ch_marksman_rpg", // 280
        "ch_marksman_javelin", // 281
        "ch_marksman_m79", // 282
        "ch_marksman_stinger", // 283
        "ch_marathon_pro", // 284
        "ch_bulletaccuracy_pro", // 285
        "ch_deadsilence_pro", // 286
        "ch_scrambler_pro", // 287
        "ch_sleightofhand_pro", // 288
        "ch_bling_pro", // 289
        "ch_stoppingpower_pro", // 290
        "ch_hardline_pro", // 291
        "ch_onemanarmy_pro", // 292
        "ch_coldblooded_pro", // 293
        "ch_laststand_pro", // 294
        "ch_scavenger_pro", // 295
        "ch_extendedmelee_pro", // 296
        "ch_detectexplosives_pro", // 297
        "ch_lightweight_pro", // 298
        "ch_dangerclose_pro", // 299
        "ch_uav", // 300
        "ch_airdrop", // 301
        "ch_counter_uav", // 302
        "ch_sentry", // 303
        "ch_predator_missile", // 304
        "ch_precision_airstrike", // 305
        "ch_harrier_strike", // 306
        "ch_helicopter", // 307
        "ch_airdrop_mega", // 308
        "ch_helicopter_flares", // 309
        "ch_stealth_airstrike", // 310
        "ch_helicopter_minigun", // 311
        "ch_ac130", // 312
        "ch_emp", // 313
        "ch_nuke", // 314
        "ch_uavs", // 315
        "ch_airstrikes", // 316
        "ch_helicopters", // 317
        "ch_airdrops", // 318
        "ch_grenadekill", // 319
        "ch_claymoreshot", // 320
        "ch_jackinthebox", // 321
        "ch_carnie", // 322
        "ch_masterblaster", // 323
        "ch_bullseye", // 324
        "ch_c4shot", // 325
        "ch_didyouseethat", // 326
        "ch_darkbringer", // 327
        "ch_tacticaldeletion", // 328
        "ch_its_personal", // 329
        "ch_heads_up", // 330
        "ch_looknohands", // 331
        "ch_predator", // 332
        "ch_carpetbomber", // 333
        "ch_yourefired", // 334
        "ch_choppervet", // 335
        "ch_jollygreengiant", // 336
        "ch_thespirit", // 337
        "ch_cobracommander", // 338
        "ch_spectre", // 339
        "ch_droppincrates", // 340
        "ch_absentee", // 341
        "ch_dronekiller", // 342
        "ch_finishingtouch", // 343
        "ch_truelies", // 344
        "ch_og", // 345
        "ch_transformer", // 346
        "ch_technokiller", // 347
        "ch_hidef", // 348
        "ch_deathfromabove", // 349
        "ch_theedge", // 350
        "ch_unbelievable", // 351
        "ch_owned", // 352
        "ch_stickman", // 353
        "ch_lastresort", // 354
        "ch_ghillie", // 355
        "ch_hotpotato", // 356
        "ch_carbomb", // 357
        "ch_backstabber", // 358
        "ch_slowbutsure", // 359
        "ch_miserylovescompany", // 360
        "ch_ouch", // 361
        "ch_rival", // 362
        "ch_cruelty", // 363
        "ch_thinkfast", // 364
        "ch_thinkfastconcussion", // 365
        "ch_thinkfastflash", // 366
        "ch_returntosender", // 367
        "ch_blindfire", // 368
        "ch_hardlanding", // 369
        "ch_extremecruelty", // 370
        "ch_tangodown", // 371
        "ch_countermvp", // 372
        "ch_goodbye", // 373
        "ch_basejump", // 374
        "ch_flyswatter", // 375
        "ch_vandalism", // 376
        "ch_crouchshot", // 377
        "ch_proneshot", // 378
        "ch_assists", // 379
        "ch_xrayvision", // 380
        "ch_backdraft", // 381
        "ch_shieldvet", // 382
        "ch_smasher", // 383
        "ch_backsmasher", // 384
        "ch_shield_damage", // 385
        "ch_shield_bullet", // 386
        "ch_shield_explosive", // 387
        "ch_surgical_assault", // 388
        "ch_surgical_smg", // 389
        "ch_surgical_lmg", // 390
        "ch_surgical_sniper", // 391
        "ch_expert_assault", // 392
        "ch_expert_smg", // 393
        "ch_expert_lmg", // 394
        "ch_multirpg", // 395
        "ch_multiclaymore", // 396
        "ch_multifrag", // 397
        "ch_multic4", // 398
        "ch_collateraldamage", // 399
        "ch_flawless", // 400
        "ch_fearless", // 401
        "ch_grouphug", // 402
        "ch_nbk", // 403
        "ch_allpro", // 404
        "ch_airborne", // 405
        "ch_moneyshot", // 406
        "ch_robinhood", // 407
        "ch_bangforbuck", // 408
        "ch_overdraft", // 409
        "ch_identitytheft", // 410
        "ch_atm", // 411
        "ch_timeismoney", // 412
        "ch_iamrich", // 413
        "ch_breakbank", // 414
        "ch_colorofmoney", // 415
        "ch_neverforget", // 416
        "ch_thebrink", // 417
        "ch_fastswap", // 418
        "ch_starplayer", // 419
        "ch_howthe", // 420
        "ch_dominos", // 421
        "ch_masterchef", // 422
        "ch_invincible", // 423
        "ch_survivalist", // 424
        "ch_counterclaymore", // 425
        "ch_counterc4", // 426
        "ch_enemyofthestate", // 427
        "ch_resourceful", // 428
        "ch_survivor", // 429
        "ch_bothbarrels", // 430
        "ch_omnicide", // 431
        "ch_wargasm", // 432
        "ch_thebiggertheyare", // 433
        "ch_thehardertheyfall", // 434
        "ch_crabmeat", // 435
        "ch_wopr", // 436
        "ch_thedenier", // 437
        "ch_carpetbomb", // 438
        "ch_redcarpet", // 439
        "ch_reaper", // 440
        "ch_nosecrets", // 441
        "ch_sunblock", // 442
        "ch_afterburner", // 443
        "ch_airsuperiority", // 444
        "ch_mgmaster", // 445
        "ch_slasher", // 446
        "ch_radiationsickness", // 447
        "ch_infected", // 448
        "ch_plague", // 449
        "ch_renaissance", // 450
        "ch_theloner", // 451
        "ch_6fears7", // 452
        "ch_thenumb", // 453
        "ch_martyr", // 454
        "ch_livingdead", // 455
        "ch_sidekick", // 456
        "ch_clickclickboom", // 457
        "ch_hijacker", // 458
        "ch_no", // 459
        "ch_victor_dm", // 460
        "ch_teamplayer", // 461
        "ch_victor_sd", // 462
        "ch_mvp_tdm", // 463
        "ch_teamplayer_hc", // 464
        "ch_victor_sab", // 465
        "ch_mvp_thc", // 466
        "ch_bombdown", // 467
        "ch_bombdefender", // 468
        "ch_bombplanter", // 469
        "ch_hero", // 470
        "ch_lastmanstanding", // 471
        "ch_saboteur", // 472
        "ch_knifevet", // 473
        "ch_laststandvet", // 474
        "ch_stealth", // 475
        "ch_concussionvet", // 476
        "ch_flashbangvet", // 477
        "ch_avenger", // 478
        "ch_prestige_10", // 479
        "", // 480
      ],
    },
    {
      "idx": 4,
      "entries": 11,
      "names": [
        "none", // 0
        "desert", // 1
        "woodland", // 2
        "digital", // 3
        "red_tiger", // 4
        "blue_tiger", // 5
        "gold", // 6
        "prestige", // 7
        "arctic", // 8
        "red_urban", // 9
        "orange_fall", // 10
      ],
    },
    {
      "idx": 5,
      "entries": 97,
      "names": [
        "specialty_null", // 0
        "specialty_null_gl", // 1
        "specialty_null_grip", // 2
        "specialty_null_shotgun", // 3
        "specialty_null_attachment", // 4
        "specialty_parabolic", // 5
        "specialty_gpsjammer", // 6
        "specialty_holdbreath", // 7
        "specialty_quieter", // 8
        "specialty_longersprint", // 9
        "specialty_detectexplosive", // 10
        "specialty_explosivedamage", // 11
        "specialty_pistoldeath", // 12
        "specialty_grenadepulldeath", // 13
        "specialty_bulletdamage", // 14
        "specialty_bulletpenetration", // 15
        "specialty_bulletaccuracy", // 16
        "specialty_bulletaccuracy2", // 17
        "specialty_rof", // 18
        "specialty_fastreload", // 19
        "specialty_extraammo", // 20
        "specialty_twoprimaries", // 21
        "specialty_armorvest", // 22
        "specialty_fraggrenade", // 23
        "specialty_specialgrenade", // 24
        "specialty_burstfire", // 25
        "specialty_blastshield", // 26
        "specialty_akimbo", // 27
        "specialty_siege", // 28
        "specialty_shield", // 29
        "specialty_falldamage", // 30
        "specialty_fmj", // 31
        "specialty_delaymine", // 32
        "specialty_feigndeath", // 33
        "specialty_jumpdive", // 34
        "specialty_localjammer", // 35
        "specialty_shellshock", // 36
        "specialty_fastmantle", // 37
        "specialty_explosivebullets", // 38
        "specialty_thermal", // 39
        "specialty_lightweight", // 40
        "specialty_finalstand", // 41
        "specialty_blackbox", // 42
        "specialty_steelnerves", // 43
        "specialty_quickdraw", // 44
        "specialty_flashgrenade", // 45
        "specialty_concussiongrenade", // 46
        "specialty_smokegrenade", // 47
        "specialty_empgrenade", // 48
        "specialty_scavenger", // 49
        "specialty_sitrep", // 50
        "specialty_amplify", // 51
        "specialty_extendedmags", // 52
        "specialty_saboteur", // 53
        "specialty_coldblooded", // 54
        "specialty_marathon", // 55
        "specialty_challenger", // 56
        "specialty_rearview", // 57
        "specialty_tacticalinsertion", // 58
        "specialty_endgame", // 59
        "specialty_carepackage", // 60
        "specialty_onemanarmy", // 61
        "specialty_littlebird_support", // 62
        "specialty_extendedmelee", // 63
        "specialty_bling", // 64
        "specialty_heartbreaker", // 65
        "specialty_selectivehearing", // 66
        "specialty_fastsnipe", // 67
        "specialty_improvedholdbreath", // 68
        "specialty_primarydeath", // 69
        "specialty_secondarybling", // 70
        "specialty_spygame", // 71
        "specialty_spygame2", // 72
        "specialty_automantle", // 73
        "specialty_fastsprintrecovery", // 74
        "specialty_c4death", // 75
        "specialty_hardline", // 76
        "specialty_combathigh", // 77
        "specialty_laststandoffhand", // 78
        "specialty_dangerclose", // 79
        "javelin_mp", // 80
        "stinger_mp", // 81
        "c4_mp", // 82
        "claymore_mp", // 83
        "rpg_mp", // 84
        "at4_mp", // 85
        "m79_mp", // 86
        "throwingknife_mp", // 87
        "semtex_mp", // 88
        "frag_grenade_mp", // 89
        "specialty_armorpiercing", // 90
        "specialty_omaquickchange", // 91
        "specialty_fastmeleerecovery", // 92
        "specialty_rollover", // 93
        "specialty_extraspecialduration", // 94
        "specialty_freerunner", // 95
        "specialty_copycat", // 96
      ],
    },
    {
      "idx": 6,
      "entries": 26,
      "names": [
        "none", // 0
        "uav", // 1
        "airstrike", // 2
        "helicopter", // 3
        "ac130", // 4
        "predator_missile", // 5
        "helicopter_minigun", // 6
        "helicopter_mk19", // 7
        "nuke", // 8
        "double_uav", // 9
        "precision_airstrike", // 10
        "counter_uav", // 11
        "sentry", // 12
        "sentry_gl", // 13
        "airdrop", // 14
        "tank", // 15
        "airdrop_sentry_minigun", // 16
        "airdrop_predator_missile", // 17
        "littlebird_support", // 18
        "stealth_airstrike", // 19
        "harrier_airstrike", // 20
        "super_airstrike", // 21
        "helicopter_blackbox", // 22
        "helicopter_flares", // 23
        "emp", // 24
        "airdrop_mega", // 25
      ],
    },
    {
      "idx": 7,
      "entries": 111,
      "names": [
        "none", // 0
        "killstreak", // 1
        "headshots", // 2
        "damagedone", // 3
        "damagetaken", // 4
        "knifekills", // 5
        "assists", // 6
        "pistolkills", // 7
        "grenadekills", // 8
        "multikill", // 9
        "finalkill", // 10
        "deaths", // 11
        "kills", // 12
        "uavs", // 13
        "airstrikes", // 14
        "helicopters", // 15
        "mvp", // 16
        "overkill", // 17
        "suicides", // 18
        "flankkills", // 19
        "flankdeaths", // 20
        "fragkills", // 21
        "c4kills", // 22
        "semtexkills", // 23
        "claymorekills", // 24
        "throwingknifekills", // 25
        "smgkills", // 26
        "arkills", // 27
        "rocketkills", // 28
        "shotgunkills", // 29
        "lmgkills", // 30
        "sniperkills", // 31
        "pistolheadshots", // 32
        "smgheadshots", // 33
        "arheadshots", // 34
        "shotgunheadshots", // 35
        "lmgheadshots", // 36
        "sniperheadshots", // 37
        "punisher", // 38
        "equipmentkills", // 39
        "bulletpenkills", // 40
        "revengekills", // 41
        "avengekills", // 42
        "rescues", // 43
        "longshots", // 44
        "higherrankkills", // 45
        "adskills", // 46
        "hipfirekills", // 47
        "laststandkills", // 48
        "laststanderkills", // 49
        "lowerrankkills", // 50
        "otherweaponkills", // 51
        "shotgundeaths", // 52
        "shortestlife", // 53
        "highlander", // 54
        "kdratio10", // 55
        "noawards", // 56
        "noflankdeaths", // 57
        "deathstreak", // 58
        "mostmultikills", // 59
        "killedotherteam", // 60
        "killedotherteamonelife", // 61
        "distancetraveled", // 62
        "sprinttime", // 63
        "crouchtime", // 64
        "pronetime", // 65
        "comebacks", // 66
        "longestlife", // 67
        "killcamtimewatched", // 68
        "killcamskipped", // 69
        "mostreloads", // 70
        "mostswaps", // 71
        "mostshotsfired", // 72
        "timeinspot", // 73
        "mostcamperkills", // 74
        "greatestavgalt", // 75
        "leastavgalt", // 76
        "killsteals", // 77
        "mostff", // 78
        "killedsameplayer", // 79
        "mostweaponsused", // 80
        "closertoenemies", // 81
        "mostclasseschanged", // 82
        "mosttacprevented", // 83
        "explosionssurvived", // 84
        "shieldblocks", // 85
        "fbhits", // 86
        "stunhits", // 87
        "scopedkills", // 88
        "thermalkills", // 89
        "thumperkills", // 90
        "kdratio", // 91
        "afk", // 92
        "participant", // 93
        "shieldkills", // 94
        "shielddeaths", // 95
        "throwbacks", // 96
        "bombsplanted", // 97
        "bombsdefused", // 98
        "targetsdestroyed", // 99
        "bombcarrierkills", // 100
        "killsasbombcarrier", // 101
        "bombscarried", // 102
        "pointscaptured", // 103
        "hqscaptured", // 104
        "hqsdestroyed", // 105
        "flagscaptured", // 106
        "flagsreturned", // 107
        "flagscarried", // 108
        "flagcarrierkills", // 109
        "killsasflagcarrier", // 110
      ],
    },
    {
      "idx": 8,
      "entries": 353,
      "names": [
        "cardicon_default", // 0
        "cardicon_aug_marksman", // 1
        "cardicon_aug_expert", // 2
        "cardicon_m240_marksman", // 3
        "cardicon_m240_expert", // 4
        "cardicon_sa80_marksman", // 5
        "cardicon_sa80_expert", // 6
        "cardicon_rpd_marksman", // 7
        "cardicon_rpd_expert", // 8
        "cardicon_mg4_marksman", // 9
        "cardicon_mg4_expert", // 10
        "cardicon_ak47_marksman", // 11
        "cardicon_ak47_expert", // 12
        "cardicon_masada_marksman", // 13
        "cardicon_masada_expert", // 14
        "cardicon_m16_marksman", // 15
        "cardicon_m16_expert", // 16
        "cardicon_tavor_marksman", // 17
        "cardicon_tavor_expert", // 18
        "cardicon_fn2000_marksman", // 19
        "cardicon_fn2000_expert", // 20
        "cardicon_m4_marksman", // 21
        "cardicon_m4_expert", // 22
        "cardicon_scar_marksman", // 23
        "cardicon_scar_expert", // 24
        "cardicon_fal_marksman", // 25
        "cardicon_fal_expert", // 26
        "cardicon_famas_marksman", // 27
        "cardicon_famas_expert", // 28
        "cardicon_mp5k_marksman", // 29
        "cardicon_mp5k_expert", // 30
        "cardicon_uzi_marksman", // 31
        "cardicon_uzi_expert", // 32
        "cardicon_kriss_marksman", // 33
        "cardicon_kriss_expert", // 34
        "cardicon_ump45_marksman", // 35
        "cardicon_ump45_expert", // 36
        "cardicon_p90_marksman", // 37
        "cardicon_p90_expert", // 38
        "cardicon_cheytac_marksman", // 39
        "cardicon_cheytac_expert", // 40
        "cardicon_m21_marksman", // 41
        "cardicon_m21_expert", // 42
        "cardicon_barrett_marksman", // 43
        "cardicon_barrett_expert", // 44
        "cardicon_wa2000_marksman", // 45
        "cardicon_wa2000_expert", // 46
        "cardicon_glock_marksman", // 47
        "cardicon_glock_expert", // 48
        "cardicon_tmp_marksman", // 49
        "cardicon_tmp_expert", // 50
        "cardicon_beretta393_marksman", // 51
        "cardicon_beretta393_expert", // 52
        "cardicon_pp2000_marksman", // 53
        "cardicon_pp2000_expert", // 54
        "cardicon_striker_marksman", // 55
        "cardicon_striker_expert", // 56
        "cardicon_aa12_marksman", // 57
        "cardicon_aa12_expert", // 58
        "cardicon_m1014_marksman", // 59
        "cardicon_m1014_expert", // 60
        "cardicon_spas12_marksman", // 61
        "cardicon_spas12_expert", // 62
        "cardicon_model1887_marksman", // 63
        "cardicon_model1887_expert", // 64
        "cardicon_ranger_marksman", // 65
        "cardicon_ranger_expert", // 66
        "cardicon_beretta_marksman", // 67
        "cardicon_beretta_expert", // 68
        "cardicon_usp_marksman", // 69
        "cardicon_usp_expert", // 70
        "cardicon_deserteagle_marksman", // 71
        "cardicon_deserteagle_expert", // 72
        "cardicon_coltanaconda_marksman", // 73
        "cardicon_coltanaconda_expert", // 74
        "cardicon_iwlogo", // 75
        "cardicon_heartbeatsensor", // 76
        "cardicon_minigun", // 77
        "cardicon_harrier", // 78
        "cardicon_pavelow", // 79
        "cardicon_noseart1", // 80
        "cardicon_seasnipers", // 81
        "cardicon_nightvision_1", // 82
        "cardicon_nightvision_2", // 83
        "cardicon_sniperscope", // 84
        "cardicon_compass", // 85
        "cardicon_moon", // 86
        "cardicon_biohazard", // 87
        "cardicon_radiation", // 88
        "cardicon_redhand", // 89
        "cardicon_spetsnaz", // 90
        "cardicon_tf141", // 91
        "cardicon_umbracatervae", // 92
        "cardicon_headshot", // 93
        "cardicon_car", // 94
        "cardicon_gumby", // 95
        "cardicon_doubletap", // 96
        "cardicon_fmj", // 97
        "cardicon_soap", // 98
        "cardicon_humantrophy", // 99
        "cardicon_skull", // 100
        "cardicon_xray", // 101
        "cardicon_skull_black", // 102
        "cardicon_pirate", // 103
        "cardicon_pirateflag", // 104
        "cardicon_treasurechest", // 105
        "cardicon_treasuremap", // 106
        "cardicon_league_grenade", // 107
        "cardicon_ball_soccer_1", // 108
        "cardicon_ball_baseball_1", // 109
        "cardicon_ball_basketball_1", // 110
        "cardicon_ball_football_1", // 111
        "cardicon_rhino", // 112
        "cardicon_lion", // 113
        "cardicon_bear", // 114
        "cardicon_tiger", // 115
        "cardicon_hyena", // 116
        "cardicon_kinggorilla", // 117
        "cardicon_thecow", // 118
        "cardicon_birdbrain", // 119
        "cardicon_claw", // 120
        "cardicon_stop", // 121
        "cardicon_burgertown", // 122
        "cardicon_bulb", // 123
        "cardicon_patch", // 124
        "cardicon_tire", // 125
        "cardicon_boot", // 126
        "cardicon_brassknuckle", // 127
        "cardicon_8ball", // 128
        "cardicon_assad", // 129
        "cardicon_makarov", // 130
        "cardicon_sheppard", // 131
        "cardicon_comic_shepherd", // 132
        "cardicon_grigsby", // 133
        "cardicon_taskforcearmy01", // 134
        "cardicon_ghillie", // 135
        "cardicon_price_ww2", // 136
        "cardicon_pricewoodland", // 137
        "cardicon_pricearctic", // 138
        "cardicon_comic_price", // 139
        "cardicon_toon_price_1", // 140
        "cardicon_brad", // 141
        "cardicon_tsuenami", // 142
        "cardicon_brock", // 143
        "cardicon_macgregor", // 144
        "cardicon_porterjustice", // 145
        "cardicon_grunt", // 146
        "cardicon_grunt_2", // 147
        "cardicon_readhead", // 148
        "cardicon_pacifier_blue", // 149
        "cardicon_pacifier_pink", // 150
        "cardicon_pushingupdaisies", // 151
        "cardicon_girlskull", // 152
        "cardicon_blue", // 153
        "cardicon_badgirl", // 154
        "cardicon_goodgirl", // 155
        "cardicon_abduction", // 156
        "cardicon_illuminati", // 157
        "cardicon_cod4", // 158
        "cardicon_iw", // 159
        "cardicon_prestige1", // 160
        "cardicon_prestige2", // 161
        "cardicon_prestige3", // 162
        "cardicon_prestige4", // 163
        "cardicon_prestige5", // 164
        "cardicon_prestige6", // 165
        "cardicon_prestige7", // 166
        "cardicon_prestige8", // 167
        "cardicon_prestige9", // 168
        "cardicon_prestige10", // 169
        "cardicon_mw2_prestige1", // 170
        "cardicon_mw2_prestige2", // 171
        "cardicon_mw2_prestige3", // 172
        "cardicon_mw2_prestige4", // 173
        "cardicon_mw2_prestige5", // 174
        "cardicon_mw2_prestige6", // 175
        "cardicon_mw2_prestige7", // 176
        "cardicon_mw2_prestige8", // 177
        "cardicon_mw2_prestige9", // 178
        "cardicon_mw2_prestige10", // 179
        "cardicon_prestige10_02", // 180
        "cardicon_honeybadger01", // 181
        "cardicon_kitten", // 182
        "cardicon_nates", // 183
        "cardicon_tsunami", // 184
        "cardicon_warpig", // 185
        "cardicon_8bit_price", // 186
        "cardicon_ball_volleyball_1", // 187
        "cardicon_helmet_baseball_1", // 188
        "cardicon_helmet_football_1", // 189
        "cardicon_hockey_1", // 190
        "cardicon_hockey_2", // 191
        "cardicon_tennisracket", // 192
        "cardicon_ghost_bust", // 193
        "cardicon_koiker_hound", // 194
        "cardicon_sugarglider", // 195
        "cardicon_gears", // 196
        "cardicon_brassknuckles", // 197
        "cardicon_devilfinger", // 198
        "cardicon_gold", // 199
        "cardicon_korean", // 200
        "cardicon_loadedfinger", // 201
        "cardicon_ac130", // 202
        "cardicon_uav", // 203
        "cardicon_carepackage", // 204
        "cardicon_counteruav", // 205
        "cardicon_sentrygun", // 206
        "cardicon_predatormissile", // 207
        "cardicon_harrierstrike", // 208
        "cardicon_attackchopper", // 209
        "cardicon_emergencyair", // 210
        "cardicon_pavelowkillstreak", // 211
        "cardicon_stealthkillstreak", // 212
        "cardicon_choppergunner", // 213
        "cardicon_empkillstreak", // 214
        "cardicon_tacticalnuke", // 215
        "cardicon_precair", // 216
        "cardicon_marathon", // 217
        "cardicon_sleightofhand", // 218
        "cardicon_scavenger", // 219
        "cardicon_dangerclose", // 220
        "cardicon_bling", // 221
        "cardicon_stoppingpower", // 222
        "cardicon_lightweight", // 223
        "cardicon_hardline", // 224
        "cardicon_coldblooded", // 225
        "cardicon_oma", // 226
        "cardicon_steadyaim", // 227
        "cardicon_scrambler", // 228
        "cardicon_sitrep", // 229
        "cardicon_laststand", // 230
        "cardicon_ninja", // 231
        "cardicon_frag", // 232
        "cardicon_semtex", // 233
        "cardicon_throwingknife", // 234
        "cardicon_tacticalinsertion", // 235
        "cardicon_blastshield", // 236
        "cardicon_c4", // 237
        "cardicon_claymore", // 238
        "cardicon_pvt1", // 239
        "cardicon_pfc1", // 240
        "cardicon_spc1", // 241
        "cardicon_cpl1", // 242
        "cardicon_sgt1", // 243
        "cardicon_ssgt1", // 244
        "cardicon_sfc1", // 245
        "cardicon_msgt1", // 246
        "cardicon_1stsgt1", // 247
        "cardicon_sgtmaj1", // 248
        "cardicon_cmdsgtmaj1", // 249
        "cardicon_2ndlt1", // 250
        "cardicon_1stlt1", // 251
        "cardicon_capt1", // 252
        "cardicon_maj1", // 253
        "cardicon_ltcol1", // 254
        "cardicon_col1", // 255
        "cardicon_bgen1", // 256
        "cardicon_majgen1", // 257
        "cardicon_ltgen1", // 258
        "cardicon_gen1", // 259
        "cardicon_comm1", // 260
        "cardicon_martyrdom", // 261
        "cardicon_painkiller", // 262
        "cardicon_finalstand", // 263
        "cardicon_copycat", // 264
        "cardicon_impale", // 265
        "cardicon_stab", // 266
        "cardicon_riotdeath", // 267
        "cardicon_b2", // 268
        "cardicon_bulletcase", // 269
        "cardicon_league_1911", // 270
        "cardicon_league_magnum", // 271
        "cardicon_opfor", // 272
        "cardicon_rangers", // 273
        "cardicon_seals", // 274
        "cardicon_usmc", // 275
        "cardicon_sas", // 276
        "cardicon_skullaward", // 277
        "cardicon_skullnbones", // 278
        "cardicon_chicken", // 279
        "cardicon_gametype", // 280
        "cardicon_tictac", // 281
        "cardicon_jets", // 282
        "cardicon_joystick", // 283
        "cardicon_knife", // 284
        "cardicon_thebomb", // 285
        "cardicon_juggernaut_2", // 286
        "cardicon_juggernaut_1", // 287
        "cardicon_ac130_angelflare", // 288
        "cardicon_bullets_50cal", // 289
        "cardicon_weed", // 290
        "cardicon_riot_shield", // 291
        "cardicon_ghost_skull", // 292
        "cardicon_gasmask", // 293
        "cardicon_iss", // 294
        "cardicon_knife_logo", // 295
        "cardicon_shotgun_shells", // 296
        "cardicon_rtrolling", // 297
        "cardicon_burn", // 298
        "cardicon_burningrunner", // 299
        "cardicon_capsule", // 300
        "cardicon_coffee", // 301
        "cardicon_commando", // 302
        "cardicon_cooking", // 303
        "cardicon_devil", // 304
        "cardicon_flashbang", // 305
        "cardicon_ghostoon", // 306
        "cardicon_grinch", // 307
        "cardicon_gunstar", // 308
        "cardicon_horseshoe", // 309
        "cardicon_hound", // 310
        "cardicon_icecream", // 311
        "cardicon_kitty", // 312
        "cardicon_mushroom", // 313
        "cardicon_nunchucks", // 314
        "cardicon_rampage", // 315
        "cardicon_rank_supcomm", // 316
        "cardicon_reaped", // 317
        "cardicon_smilebomb", // 318
        "cardicon_spade", // 319
        "cardicon_toxic", // 320
        "cardicon_unicorn", // 321
        "cardicon_xrayhand", // 322
        "cardicon_sniper", // 323
        "cardicon_chicken_buff_icon", // 324
        "cardicon_dive", // 325
        "cardicon_eaglegraffiti", // 326
        "cardicon_ghost2018", // 327
        "cardicon_ghostdog", // 328
        "cardicon_ghostdoge", // 329
        "cardicon_graffitibear", // 330
        "cardicon_graffitygorilla", // 331
        "cardicon_headicon_micro_boss", // 332
        "cardicon_helicopter", // 333
        "cardicon_hud_star69icon", // 334
        "cardicon_iw5_bearninja", // 335
        "cardicon_doomguyface", // 336
        "cardicon_iw5_cards", // 337
        "cardicon_iw5_cat", // 338
        "cardicon_iw5_cooking", // 339
        "cardicon_iw5_death_bell", // 340
        "cardicon_iw5_elite_01", // 341
        "cardicon_iw5_elite_03", // 342
        "cardicon_iw5_elite_13", // 343
        "cardicon_iw5_elite_14", // 344
        "cardicon_iw5_elite_15", // 345
        "cardicon_iw5_flashbang", // 346
        "cardicon_iw5_frank", // 347
        "cardicon_iw5_gunstar", // 348
        "cardicon_iw5_helmet", // 349
        "cardicon_iw5_horseshoe", // 350
        "cardicon_iw5_medkit", // 351
        "cardicon_iw5_skullguns", // 352
      ],
    },
    {
      "idx": 9,
      "entries": 693,
      "names": [
        "cardtitle_default", // 0
        "cardtitle_theextreme", // 1
        "cardtitle_earlydetection", // 2
        "cardtitle_trackstar", // 3
        "cardtitle_freerunner", // 4
        "cardtitle_decathlete", // 5
        "cardtitle_2fast", // 6
        "cardtitle_hairtrigger", // 7
        "cardtitle_oneinchpunch", // 8
        "cardtitle_reloaded", // 9
        "cardtitle_bandolier", // 10
        "cardtitle_vulture", // 11
        "cardtitle_fullforce", // 12
        "cardtitle_sonicboom", // 13
        "cardtitle_dangerclose", // 14
        "cardtitle_doubledown", // 15
        "cardtitle_blingbling", // 16
        "cardtitle_armedanddangerous", // 17
        "cardtitle_highcaliber", // 18
        "cardtitle_kfactor", // 19
        "cardtitle_bitethebullet", // 20
        "cardtitle_speeddemon", // 21
        "cardtitle_readyfire", // 22
        "cardtitle_pathfinder", // 23
        "cardtitle_deadline", // 24
        "cardtitle_closesupport", // 25
        "cardtitle_invisible", // 26
        "cardtitle_uavjammer", // 27
        "cardtitle_doubleagent", // 28
        "cardtitle_fullarsenal", // 29
        "cardtitle_quickchange", // 30
        "cardtitle_armyof1", // 31
        "cardtitle_impaler", // 32
        "cardtitle_ninja", // 33
        "cardtitle_excalibur", // 34
        "cardtitle_sureshot", // 35
        "cardtitle_ironlungs", // 36
        "cardtitle_steelnerves", // 37
        "cardtitle_hardtokill", // 38
        "cardtitle_deadmansswitch", // 39
        "cardtitle_dyingbreath", // 40
        "cardtitle_disruptor", // 41
        "cardtitle_heartbreaker", // 42
        "cardtitle_counterintel", // 43
        "cardtitle_xrayvision", // 44
        "cardtitle_amplifier", // 45
        "cardtitle_eod", // 46
        "cardtitle_silentstrike", // 47
        "cardtitle_spygame", // 48
        "cardtitle_artofstealth", // 49
        "cardtitle_aug_sharpshooter", // 50
        "cardtitle_aug_marksman", // 51
        "cardtitle_aug_veteran", // 52
        "cardtitle_aug_expert", // 53
        "cardtitle_aug_master", // 54
        "cardtitle_m240_sharpshooter", // 55
        "cardtitle_m240_marksman", // 56
        "cardtitle_m240_veteran", // 57
        "cardtitle_m240_expert", // 58
        "cardtitle_m240_master", // 59
        "cardtitle_sa80_sharpshooter", // 60
        "cardtitle_sa80_marksman", // 61
        "cardtitle_sa80_veteran", // 62
        "cardtitle_sa80_expert", // 63
        "cardtitle_sa80_master", // 64
        "cardtitle_rpd_sharpshooter", // 65
        "cardtitle_rpd_marksman", // 66
        "cardtitle_rpd_veteran", // 67
        "cardtitle_rpd_expert", // 68
        "cardtitle_rpd_master", // 69
        "cardtitle_mg4_sharpshooter", // 70
        "cardtitle_mg4_marksman", // 71
        "cardtitle_mg4_veteran", // 72
        "cardtitle_mg4_expert", // 73
        "cardtitle_mg4_master", // 74
        "cardtitle_ak47_sharpshooter", // 75
        "cardtitle_ak47_marksman", // 76
        "cardtitle_ak47_veteran", // 77
        "cardtitle_ak47_expert", // 78
        "cardtitle_ak47_master", // 79
        "cardtitle_masada_sharpshooter", // 80
        "cardtitle_masada_marksman", // 81
        "cardtitle_masada_veteran", // 82
        "cardtitle_masada_expert", // 83
        "cardtitle_masada_master", // 84
        "cardtitle_m16_sharpshooter", // 85
        "cardtitle_m16_marksman", // 86
        "cardtitle_m16_veteran", // 87
        "cardtitle_m16_expert", // 88
        "cardtitle_m16_master", // 89
        "cardtitle_tavor_sharpshooter", // 90
        "cardtitle_tavor_marksman", // 91
        "cardtitle_tavor_veteran", // 92
        "cardtitle_tavor_expert", // 93
        "cardtitle_tavor_master", // 94
        "cardtitle_fn2000_sharpshooter", // 95
        "cardtitle_fn2000_marksman", // 96
        "cardtitle_fn2000_veteran", // 97
        "cardtitle_fn2000_expert", // 98
        "cardtitle_fn2000_master", // 99
        "cardtitle_m4_sharpshooter", // 100
        "cardtitle_m4_marksman", // 101
        "cardtitle_m4_veteran", // 102
        "cardtitle_m4_expert", // 103
        "cardtitle_m4_master", // 104
        "cardtitle_scar_sharpshooter", // 105
        "cardtitle_scar_marksman", // 106
        "cardtitle_scar_veteran", // 107
        "cardtitle_scar_expert", // 108
        "cardtitle_scar_master", // 109
        "cardtitle_fal_sharpshooter", // 110
        "cardtitle_fal_marksman", // 111
        "cardtitle_fal_veteran", // 112
        "cardtitle_fal_expert", // 113
        "cardtitle_fal_master", // 114
        "cardtitle_famas_sharpshooter", // 115
        "cardtitle_famas_marksman", // 116
        "cardtitle_famas_veteran", // 117
        "cardtitle_famas_expert", // 118
        "cardtitle_famas_master", // 119
        "cardtitle_mp5k_sharpshooter", // 120
        "cardtitle_mp5k_marksman", // 121
        "cardtitle_mp5k_veteran", // 122
        "cardtitle_mp5k_expert", // 123
        "cardtitle_mp5k_master", // 124
        "cardtitle_uzi_sharpshooter", // 125
        "cardtitle_uzi_marksman", // 126
        "cardtitle_uzi_veteran", // 127
        "cardtitle_uzi_expert", // 128
        "cardtitle_uzi_master", // 129
        "cardtitle_kriss_sharpshooter", // 130
        "cardtitle_kriss_marksman", // 131
        "cardtitle_kriss_veteran", // 132
        "cardtitle_kriss_expert", // 133
        "cardtitle_kriss_master", // 134
        "cardtitle_ump45_sharpshooter", // 135
        "cardtitle_ump45_marksman", // 136
        "cardtitle_ump45_veteran", // 137
        "cardtitle_ump45_expert", // 138
        "cardtitle_ump45_master", // 139
        "cardtitle_p90_sharpshooter", // 140
        "cardtitle_p90_marksman", // 141
        "cardtitle_p90_veteran", // 142
        "cardtitle_p90_expert", // 143
        "cardtitle_p90_master", // 144
        "cardtitle_cheytac_sharpshooter", // 145
        "cardtitle_cheytac_marksman", // 146
        "cardtitle_cheytac_veteran", // 147
        "cardtitle_cheytac_expert", // 148
        "cardtitle_cheytac_master", // 149
        "cardtitle_m21_sharpshooter", // 150
        "cardtitle_m21_marksman", // 151
        "cardtitle_m21_veteran", // 152
        "cardtitle_m21_expert", // 153
        "cardtitle_m21_master", // 154
        "cardtitle_barrett_sharpshooter", // 155
        "cardtitle_barrett_marksman", // 156
        "cardtitle_barrett_veteran", // 157
        "cardtitle_barrett_expert", // 158
        "cardtitle_barrett_master", // 159
        "cardtitle_wa2000_sharpshooter", // 160
        "cardtitle_wa2000_marksman", // 161
        "cardtitle_wa2000_veteran", // 162
        "cardtitle_wa2000_expert", // 163
        "cardtitle_wa2000_master", // 164
        "cardtitle_glock_marksman", // 165
        "cardtitle_glock_veteran", // 166
        "cardtitle_glock_expert", // 167
        "cardtitle_glock_master", // 168
        "cardtitle_tmp_marksman", // 169
        "cardtitle_tmp_veteran", // 170
        "cardtitle_tmp_expert", // 171
        "cardtitle_tmp_master", // 172
        "cardtitle_beretta393_marksman", // 173
        "cardtitle_beretta393_veteran", // 174
        "cardtitle_beretta393_expert", // 175
        "cardtitle_beretta393_master", // 176
        "cardtitle_pp2000_marksman", // 177
        "cardtitle_pp2000_veteran", // 178
        "cardtitle_pp2000_expert", // 179
        "cardtitle_pp2000_master", // 180
        "cardtitle_striker_marksman", // 181
        "cardtitle_striker_veteran", // 182
        "cardtitle_striker_expert", // 183
        "cardtitle_striker_master", // 184
        "cardtitle_aa12_marksman", // 185
        "cardtitle_aa12_veteran", // 186
        "cardtitle_aa12_expert", // 187
        "cardtitle_aa12_master", // 188
        "cardtitle_m1014_marksman", // 189
        "cardtitle_m1014_veteran", // 190
        "cardtitle_m1014_expert", // 191
        "cardtitle_m1014_master", // 192
        "cardtitle_spas12_marksman", // 193
        "cardtitle_spas12_veteran", // 194
        "cardtitle_spas12_expert", // 195
        "cardtitle_spas12_master", // 196
        "cardtitle_model1887_marksman", // 197
        "cardtitle_model1887_veteran", // 198
        "cardtitle_model1887_expert", // 199
        "cardtitle_model1887_master", // 200
        "cardtitle_ranger_marksman", // 201
        "cardtitle_ranger_veteran", // 202
        "cardtitle_ranger_expert", // 203
        "cardtitle_ranger_master", // 204
        "cardtitle_beretta_marksman", // 205
        "cardtitle_beretta_veteran", // 206
        "cardtitle_beretta_expert", // 207
        "cardtitle_beretta_master", // 208
        "cardtitle_usp_marksman", // 209
        "cardtitle_usp_veteran", // 210
        "cardtitle_usp_expert", // 211
        "cardtitle_usp_master", // 212
        "cardtitle_deserteagle_marksman", // 213
        "cardtitle_deserteagle_veteran", // 214
        "cardtitle_deserteagle_expert", // 215
        "cardtitle_deserteagle_master", // 216
        "cardtitle_coltanaconda_marksman", // 217
        "cardtitle_coltanaconda_veteran", // 218
        "cardtitle_coltanaconda_expert", // 219
        "cardtitle_coltanaconda_master", // 220
        "cardtitle_shotdown", // 221
        "cardtitle_dishtherock", // 222
        "cardtitle_flyswatter", // 223
        "cardtitle_lonewolf", // 224
        "cardtitle_getreal", // 225
        "cardtitle_overwatch", // 226
        "cardtitle_tangodown", // 227
        "cardtitle_teamplayer", // 228
        "cardtitle_destroyer", // 229
        "cardtitle_its_sabotage", // 230
        "cardtitle_dzclear", // 231
        "cardtitle_fireforget", // 232
        "cardtitle_flag_united_states", // 233
        "cardtitle_patriot", // 234
        "cardtitle_flag_uk", // 235
        "cardtitle_fng", // 236
        "cardtitle_flag_canada", // 237
        "cardtitle_greatwhite", // 238
        "cardtitle_flag_australia", // 239
        "cardtitle_continental", // 240
        "cardtitle_flag_swiss", // 241
        "cardtitle_neutral", // 242
        "cardtitle_flag_mexico", // 243
        "cardtitle_flag_spain", // 244
        "cardtitle_conquerer", // 245
        "cardtitle_flag_austria", // 246
        "cardtitle_terminator", // 247
        "cardtitle_flag_japan", // 248
        "cardtitle_risingsun", // 249
        "cardtitle_flag_brazil", // 250
        "cardtitle_redeemer", // 251
        "cardtitle_flag_russia", // 252
        "cardtitle_flag_france", // 253
        "cardtitle_flag_germany", // 254
        "cardtitle_flag_italy", // 255
        "cardtitle_flag_norway", // 256
        "cardtitle_flag_greece", // 257
        "cardtitle_flag_sweden", // 258
        "cardtitle_flag_ireland", // 259
        "cardtitle_flag_belgium", // 260
        "cardtitle_flag_finland", // 261
        "cardtitle_flag_luxemburg", // 262
        "cardtitle_flag_czech", // 263
        "cardtitle_flag_netherlands", // 264
        "cardtitle_flag_newzealand", // 265
        "cardtitle_flag_philippines", // 266
        "cardtitle_flag_poland", // 267
        "cardtitle_flag_portugal", // 268
        "cardtitle_flag_denmark", // 269
        "cardtitle_flag_saudiarabia", // 270
        "cardtitle_flag_singapore", // 271
        "cardtitle_flag_southafrica", // 272
        "cardtitle_flag_southkorea", // 273
        "cardtitle_flag_hongkong", // 274
        "cardtitle_flag_india", // 275
        "cardtitle_flag_taiwan", // 276
        "cardtitle_flag_united_arab_emirates", // 277
        "cardtitle_flag_elsalvador", // 278
        "cardtitle_flag_china", // 279
        "cardtitle_flag_iran", // 280
        "cardtitle_pyro", // 281
        "cardtitle_fired", // 282
        "cardtitle_hotshot", // 283
        "cardtitle_deathfromabove", // 284
        "cardtitle_steelreign", // 285
        "cardtitle_feared", // 286
        "cardtitle_preemptive", // 287
        "cardtitle_timeontarget", // 288
        "cardtitle_publicenemy", // 289
        "cardtitle_bombshell", // 290
        "cardtitle_thabomb", // 291
        "cardtitle_brokenarrow", // 292
        "cardtitle_explosiveordinance", // 293
        "cardtitle_madbomber", // 294
        "cardtitle_givinstatic", // 295
        "cardtitle_jumpjet", // 296
        "cardtitle_droppincrates", // 297
        "cardtitle_submittoauthority", // 298
        "cardtitle_harcoreonly", // 299
        "cardtitle_lowprofile", // 300
        "cardtitle_sigint", // 301
        "cardtitle_intergalactic", // 302
        "cardtitle_nohands", // 303
        "cardtitle_bowdown", // 304
        "cardtitle_drifter", // 305
        "cardtitle_bob", // 306
        "cardtitle_ghostrider", // 307
        "cardtitle_survivor", // 308
        "cardtitle_accidentprone", // 309
        "cardtitle_squawkbox", // 310
        "cardtitle_cr1zby", // 311
        "cardtitle_companioncrate", // 312
        "cardtitle_straightup", // 313
        "cardtitle_pushindaisy", // 314
        "cardtitle_voyeur", // 315
        "cardtitle_sprayandpray", // 316
        "cardtitle_jointops", // 317
        "cardtitle_avenger", // 318
        "cardtitle_sharepackage", // 319
        "cardtitle_blackout", // 320
        "cardtitle_jollygreen", // 321
        "cardtitle_spirit", // 322
        "cardtitle_grimreaper", // 323
        "cardtitle_cobracommander", // 324
        "cardtitle_spectre", // 325
        "cardtitle_rainoffire", // 326
        "cardtitle_chickmagnet", // 327
        "cardtitle_starfishprime", // 328
        "cardtitle_endofline", // 329
        "cardtitle_wopr", // 330
        "cardtitle_watchman", // 331
        "cardtitle_omnipotent", // 332
        "cardtitle_planewhisperer", // 333
        "cardtitle_rollingthunder", // 334
        "cardtitle_fullthrottle", // 335
        "cardtitle_airwolf", // 336
        "cardtitle_gambler", // 337
        "cardtitle_santaclaus", // 338
        "cardtitle_pineappleexpress", // 339
        "cardtitle_catchshrapnel", // 340
        "cardtitle_mastermind", // 341
        "cardtitle_jackinthebox", // 342
        "cardtitle_copperfield", // 343
        "cardtitle_takeastab", // 344
        "cardtitle_masterblaster", // 345
        "cardtitle_juggernaut", // 346
        "cardtitle_bullseye", // 347
        "cardtitle_stuckonyou", // 348
        "cardtitle_plasticman", // 349
        "cardtitle_c4andafter", // 350
        "cardtitle_silentknight", // 351
        "cardtitle_darkbringer", // 352
        "cardtitle_tacticaldeletion", // 353
        "cardtitle_itspersonal", // 354
        "cardtitle_fragout", // 355
        "cardtitle_cloakanddagger", // 356
        "cardtitle_mylilpwny", // 357
        "cardtitle_gettothechoppa", // 358
        "cardtitle_booyah", // 359
        "cardtitle_streaker", // 360
        "cardtitle_1bullet2kills", // 361
        "cardtitle_dictator", // 362
        "cardtitle_surgical", // 363
        "cardtitle_crackinskulls", // 364
        "cardtitle_popoff", // 365
        "cardtitle_boomheadshot", // 366
        "cardtitle_faceoff", // 367
        "cardtitle_headrush", // 368
        "cardtitle_mach5", // 369
        "cardtitle_notintheface", // 370
        "cardtitle_perfectionist", // 371
        "cardtitle_badaboom", // 372
        "cardtitle_genocidal", // 373
        "cardtitle_partinggift", // 374
        "cardtitle_ambush", // 375
        "cardtitle_pinpuller", // 376
        "cardtitle_boomboompow", // 377
        "cardtitle_anarchist", // 378
        "cardtitle_highlander", // 379
        "cardtitle_enemybenefits", // 380
        "cardtitle_nbk", // 381
        "cardtitle_allpro", // 382
        "cardtitle_hardtarget", // 383
        "cardtitle_dronekiller", // 384
        "cardtitle_truelies", // 385
        "cardtitle_transformer", // 386
        "cardtitle_angelofdeath", // 387
        "cardtitle_hidef", // 388
        "cardtitle_unbelievable", // 389
        "cardtitle_stickman", // 390
        "cardtitle_lastresort", // 391
        "cardtitle_philanthropist", // 392
        "cardtitle_absenteekiller", // 393
        "cardtitle_finishingtouch", // 394
        "cardtitle_og", // 395
        "cardtitle_technokiller", // 396
        "cardtitle_owned", // 397
        "cardtitle_tagyoureit", // 398
        "cardtitle_boilermaker", // 399
        "cardtitle_backstabber", // 400
        "cardtitle_stungun", // 401
        "cardtitle_heart", // 402
        "cardtitle_noobtuber", // 403
        "cardtitle_rival", // 404
        "cardtitle_omfg", // 405
        "cardtitle_thinkfast", // 406
        "cardtitle_concussive", // 407
        "cardtitle_lightsout", // 408
        "cardtitle_backfire", // 409
        "cardtitle_blindfire", // 410
        "cardtitle_duckhunter", // 411
        "cardtitle_omnicide", // 412
        "cardtitle_devastator", // 413
        "cardtitle_mvpassassin", // 414
        "cardtitle_timeismoney", // 415
        "cardtitle_imrich", // 416
        "cardtitle_moneyshot", // 417
        "cardtitle_makeitrain", // 418
        "cardtitle_clayback", // 419
        "cardtitle_robinhood", // 420
        "cardtitle_madman", // 421
        "cardtitle_idthief", // 422
        "cardtitle_newjack", // 423
        "cardtitle_bloodmoney", // 424
        "cardtitle_flatliner", // 425
        "cardtitle_evildead", // 426
        "cardtitle_quickdraw", // 427
        "cardtitle_hiredgun", // 428
        "cardtitle_mastatdon", // 429
        "cardtitle_howthe", // 430
        "cardtitle_dominofx", // 431
        "cardtitle_halfbaked", // 432
        "cardtitle_bam", // 433
        "cardtitle_invincible", // 434
        "cardtitle_livelong", // 435
        "cardtitle_claypigeon", // 436
        "cardtitle_reversaloffortune", // 437
        "cardtitle_iceman", // 438
        "cardtitle_enemyofthestate", // 439
        "cardtitle_friendswith", // 440
        "cardtitle_legend", // 441
        "cardtitle_wargasm", // 442
        "cardtitle_biggertheyare", // 443
        "cardtitle_harderthey", // 444
        "cardtitle_epic", // 445
        "cardtitle_denier", // 446
        "cardtitle_carpetbomber", // 447
        "cardtitle_bombsaway", // 448
        "cardtitle_bigbrother", // 449
        "cardtitle_uavrays", // 450
        "cardtitle_afterburner", // 451
        "cardtitle_topgun", // 452
        "cardtitle_gat", // 453
        "cardtitle_theripper", // 454
        "cardtitle_allyourbase", // 455
        "cardtitle_globalthermo", // 456
        "cardtitle_sbd", // 457
        "cardtitle_toxicavenger", // 458
        "cardtitle_infected", // 459
        "cardtitle_plague", // 460
        "cardtitle_klepto", // 461
        "cardtitle_behindenemy", // 462
        "cardtitle_6fears7", // 463
        "cardtitle_comfortablynumb", // 464
        "cardtitle_martyr", // 465
        "cardtitle_livingdead", // 466
        "cardtitle_sidekick", // 467
        "cardtitle_clickclickboom", // 468
        "cardtitle_hijacker", // 469
        "cardtitle_bountyhunter", // 470
        "cardtitle_no", // 471
        "cardtitle_sentrymaster", // 472
        "cardtitle_predatormaster", // 473
        "cardtitle_airstrikemaster", // 474
        "cardtitle_harriermaster", // 475
        "cardtitle_helimaster", // 476
        "cardtitle_pavelowmaster", // 477
        "cardtitle_stealthmaster", // 478
        "cardtitle_choppermaster", // 479
        "cardtitle_ac130master", // 480
        "cardtitle_blademaster", // 481
        "cardtitle_laststandmaster", // 482
        "cardtitle_silencermaster", // 483
        "cardtitle_flashmaster", // 484
        "cardtitle_stunmaster", // 485
        "cardtitle_sentryveteran", // 486
        "cardtitle_predatorveteran", // 487
        "cardtitle_airstrikeveteran", // 488
        "cardtitle_harrierveteran", // 489
        "cardtitle_heliveteran", // 490
        "cardtitle_pavelowveteran", // 491
        "cardtitle_stealthveteran", // 492
        "cardtitle_chopperveteran", // 493
        "cardtitle_ac130veteran", // 494
        "cardtitle_bladeveteran", // 495
        "cardtitle_laststandveteran", // 496
        "cardtitle_silencerveteran", // 497
        "cardtitle_flashveteran", // 498
        "cardtitle_stunveteran", // 499
        "cardtitle_headsup", // 500
        "cardtitle_predator", // 501
        "cardtitle_automator", // 502
        "cardtitle_shotover", // 503
        "cardtitle_stringfellow", // 504
        "cardtitle_doctor", // 505
        "cardtitle_coldsteel", // 506
        "cardtitle_inciser", // 507
        "cardtitle_phoenixrising", // 508
        "cardtitle_suppressor", // 509
        "cardtitle_shockandawe", // 510
        "cardtitle_flasher", // 511
        "cardtitle_handsfree", // 512
        "cardtitle_clusterbomb", // 513
        "cardtitle_rejected", // 514
        "cardtitle_skycaptain", // 515
        "cardtitle_cobrakai", // 516
        "cardtitle_godhand", // 517
        "cardtitle_unseen", // 518
        "cardtitle_at4_marksman", // 519
        "cardtitle_javelin_marksman", // 520
        "cardtitle_m79_marksman", // 521
        "cardtitle_rpg_marksman", // 522
        "cardtitle_stinger_marksman", // 523
        "cardtitle_at4_expert", // 524
        "cardtitle_javelin_expert", // 525
        "cardtitle_m79_expert", // 526
        "cardtitle_rpg_expert", // 527
        "cardtitle_stinger_expert", // 528
        "cardtitle_at4_veteran", // 529
        "cardtitle_javelin_veteran", // 530
        "cardtitle_m79_veteran", // 531
        "cardtitle_rpg_veteran", // 532
        "cardtitle_stinger_veteran", // 533
        "cardtitle_at4_master", // 534
        "cardtitle_javelin_master", // 535
        "cardtitle_m79_master", // 536
        "cardtitle_rpg_master", // 537
        "cardtitle_stinger_master", // 538
        "cardtitle_ssdd", // 539
        "cardtitle_prestige1", // 540
        "cardtitle_prestige2", // 541
        "cardtitle_prestige3", // 542
        "cardtitle_prestige4", // 543
        "cardtitle_prestige5", // 544
        "cardtitle_prestige6", // 545
        "cardtitle_prestige7", // 546
        "cardtitle_prestige8", // 547
        "cardtitle_prestige9", // 548
        "cardtitle_prestige10", // 549
        "cardtitle_20", // 550
        "cardtitle_30", // 551
        "cardtitle_40", // 552
        "cardtitle_50", // 553
        "cardtitle_60", // 554
        "cardtitle_70", // 555
        "cardtitle_20a", // 556
        "cardtitle_30a", // 557
        "cardtitle_40a", // 558
        "cardtitle_50a", // 559
        "cardtitle_60a", // 560
        "cardtitle_70a", // 561
        "cardtitle_grassyknoll", // 562
        "cardtitle_ghilliemist", // 563
        "cardtitle_rezero", // 564
        "cardtitle_blunttrauma", // 565
        "cardtitle_smashhit", // 566
        "cardtitle_backsmasher", // 567
        "cardtitle_protectserve", // 568
        "cardtitle_bulletproof", // 569
        "cardtitle_unbreakable", // 570
        "cardtitle_evilchicken", // 571
        "cardtitle_nolaststand", // 572
        "cardtitle_abstract3_a", // 573
        "cardtitle_abstract3_b", // 574
        "cardtitle_glass_hispeed_a", // 575
        "cardtitle_glass_hispeed_b", // 576
        "cardtitle_glass_hispeed_c", // 577
        "cardtitle_joint_a", // 578
        "cardtitle_joint_b", // 579
        "cardtitle_flames_1_a", // 580
        "cardtitle_flames_1_b", // 581
        "cardtitle_jason_nvg_a", // 582
        "cardtitle_jason_nvg_b", // 583
        "cardtitle_horsemen_death", // 584
        "cardtitle_horsemen_famine", // 585
        "cardtitle_horsemen_war", // 586
        "cardtitle_pinkscar_a", // 587
        "cardtitle_pinkscar_b", // 588
        "cardtitle_pinkscar_c", // 589
        "cardtitle_pinkscar_d", // 590
        "cardtitle_wolf_a", // 591
        "cardtitle_wolf_b", // 592
        "cardtitle_sunbather_a", // 593
        "cardtitle_sunbather_b", // 594
        "cardtitle_sunbather_c", // 595
        "cardtitle_sword_2", // 596
        "cardtitle_sword_3", // 597
        "cardtitle_graff_a", // 598
        "cardtitle_graff_b", // 599
        "cardtitle_graffiti_01_a", // 600
        "cardtitle_graffiti_01_b", // 601
        "cardtitle_graffiti_01_c", // 602
        "cardtitle_bills_a", // 603
        "cardtitle_bills_b", // 604
        "cardtitle_bills_c", // 605
        "cardtitle_eyes_a", // 606
        "cardtitle_eyes_b", // 607
        "cardtitle_eyes_c", // 608
        "cardtitle_machinegunner_a", // 609
        "cardtitle_machinegunner_b", // 610
        "cardtitle_machinegunner_c", // 611
        "cardtitle_gungirl_a", // 612
        "cardtitle_gungirl_b", // 613
        "cardtitle_burgertown_a", // 614
        "cardtitle_burgertown_b", // 615
        "cardtitle_burgertown_c", // 616
        "cardtitle_burgertown_d", // 617
        "cardtitle_naval_a", // 618
        "cardtitle_naval_b", // 619
        "cardtitle_blackhawk_a", // 620
        "cardtitle_blackhawk_b", // 621
        "cardtitle_blackhawk_c", // 622
        "cardtitle_feathers_a", // 623
        "cardtitle_feathers_b", // 624
        "cardtitle_migs_a", // 625
        "cardtitle_migs_b", // 626
        "cardtitle_minigun_a", // 627
        "cardtitle_minigun_b", // 628
        "cardtitle_minigun_c", // 629
        "cardtitle_minigun_d", // 630
        "cardtitle_rainbows_a", // 631
        "cardtitle_rainbows_bb", // 632
        "cardtitle_redrocket_a", // 633
        "cardtitle_redrocket_b", // 634
        "cardtitle_redrocket_c", // 635
        "cardtitle_tbaga", // 636
        "cardtitle_tbag_b", // 637
        "cardtitle_uav_a", // 638
        "cardtitle_uav_b", // 639
        "cardtitle_bandaidnew_a", // 640
        "cardtitle_bandaidnew_b", // 641
        "cardtitle_bandaidnew_c", // 642
        "cardtitle_bloodcells_a", // 643
        "cardtitle_bloodcells_b", // 644
        "cardtitle_diver_a", // 645
        "cardtitle_diver_b", // 646
        "cardtitle_girl_a", // 647
        "cardtitle_girl_b", // 648
        "cardtitle_huntknife_a", // 649
        "cardtitle_huntknife_b", // 650
        "cardtitle_huntknife_c", // 651
        "cardtitle_pistols_a", // 652
        "cardtitle_pistols_b", // 653
        "cardtitle_smoke_grenade_a", // 654
        "cardtitle_smoke_grenade_b", // 655
        "cardtitle_smoke_grenade_c", // 656
        "cardtitle_specops_a", // 657
        "cardtitle_specops_b", // 658
        "cardtitle_specops_c", // 659
        "cardtitle_boombox_a", // 660
        "cardtitle_boombox_b", // 661
        "cardtitle_boombox_c", // 662
        "cardtitle_bloodlake_a", // 663
        "cardtitle_bloodlake_b", // 664
        "cardtitle_bloodlake_c", // 665
        "cardtitle_skullking_a", // 666
        "cardtitle_skullking_b", // 667
        "cardtitle_skullking_c", // 668
        "cardtitle_comic_a", // 669
        "cardtitle_comic_b", // 670
        "cardtitle_comic_c", // 671
        "cardtitle_assault_silence_a", // 672
        "cardtitle_assault_silence_b", // 673
        "cardtitle_assault_silence_c", // 674
        "cardtitle_delta_a", // 675
        "cardtitle_delta_b", // 676
        "cardtitle_lasers_a", // 677
        "cardtitle_lasers_b", // 678
        "cardtitle_makarov", // 679
        "cardtitle_mw_bros", // 680
        "cardtitle_toonprice_a", // 681
        "cardtitle_toonprice_b", // 682
        "cardtitle_flag_pride_a", // 683
        "cardtitle_flag_transgender_a", // 684
        "cardtitle_flag_asexual_a", // 685
        "cardtitle_flag_nonbinary_a", // 686
        "cardtitle_flag_bisexual_a", // 687
        "cardtitle_flag_pride_b", // 688
        "cardtitle_flag_transgender_b", // 689
        "cardtitle_flag_asexual_b", // 690
        "cardtitle_flag_nonbinary_b", // 691
        "cardtitle_flag_bisexual_b", // 692
      ],
    },
    {
      "idx": 10,
      "entries": 2,
      "names": [
        "cardnameplate_default", // 0
        "cardnameplate_test", // 1
      ],
    },
    {
      "idx": 11,
      "entries": 4,
      "names": [
        "none", // 0
        "neutral", // 1
        "allies", // 2
        "axis", // 3
      ],
    },
    {
      "idx": 12,
      "entries": 9,
      "names": [
        "dm", // 0
        "tdm", // 1
        "dsd", // 2
        "sab", // 3
        "dom", // 4
        "koth", // 5
        "oneflag", // 6
        "arena", // 7
        "ctf", // 8
      ],
    },
  ];

  // Indexed-array descriptors (7 × 16 B @ 0xCFC7)
  var indexedArrays = [
    { "union": 0, "arraySize": 100, "elemCat": 2, "elemUnion": 0, "elemSize": 1 },
    { "union": 1, "arraySize": 15, "elemCat": 5, "elemUnion": 2, "elemSize": 64 },
    { "union": 2, "arraySize": 3, "elemCat": 4, "elemUnion": 6, "elemSize": 2 },
    { "union": 3, "arraySize": 2, "elemCat": 4, "elemUnion": 2, "elemSize": 2 },
    { "union": 4, "arraySize": 2, "elemCat": 5, "elemUnion": 1, "elemSize": 12 },
    { "union": 5, "arraySize": 5, "elemCat": 4, "elemUnion": 5, "elemSize": 2 },
    { "union": 6, "arraySize": 5, "elemCat": 5, "elemUnion": 3, "elemSize": 6 },
  ];

  // Enum-array descriptors (18 × 16 B @ 0xD027)
  var enumedArrays = [
    { "union": 0, "enumIdx": 7, "cat": 0, "size": 4 },
    { "union": 1, "enumIdx": 7, "cat": 0, "size": 4 },
    { "union": 2, "enumIdx": 1, "cat": 2, "size": 1 },
    { "union": 3, "enumIdx": 4, "cat": 2, "size": 1 },
    { "union": 4, "enumIdx": 1, "cat": 7, "size": 2 },
    { "union": 5, "enumIdx": 2, "cat": 2, "size": 1 },
    { "union": 6, "enumIdx": 1, "cat": 7, "size": 3 },
    { "union": 7, "enumIdx": 5, "cat": 2, "size": 1 },
    { "union": 8, "enumIdx": 0, "cat": 2, "size": 1 },
    { "union": 9, "enumIdx": 6, "cat": 2, "size": 1 },
    { "union": 10, "enumIdx": 3, "cat": 1, "size": 1 },
    { "union": 11, "enumIdx": 3, "cat": 0, "size": 4 },
    { "union": 12, "enumIdx": 12, "cat": 9, "size": 2 },
    { "union": 13, "enumIdx": 8, "cat": 2, "size": 1 },
    { "union": 14, "enumIdx": 9, "cat": 2, "size": 1 },
    { "union": 15, "enumIdx": 8, "cat": 2, "size": 1 },
    { "union": 16, "enumIdx": 9, "cat": 2, "size": 1 },
    { "union": 17, "enumIdx": 6, "cat": 2, "size": 1 },
  ];

  return {
    version: 161,
    source: "mp/playerdata.def (IW4x patch ff: zone/iw4x/x86/patch/iw4x_code_post_gfx_mp.ff)",
    fields: fields,
    structs: structs,
    enums: enums,
    indexedArrays: indexedArrays,
    enumedArrays: enumedArrays,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = globalThis.IW4X_DEFMETA_DATA;