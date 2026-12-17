/* IW4x challenge menu taxonomy — group structure and weapon classification.
 *
 * Companion data to chtargets.js (tier thresholds); rendered by app.js.
 *
 * Source: game files. code_post_gfx_mp.ff contains 13 category «triplets»
 * (CHALLENGE_PERKS → ChallengeTable_Perk.csv, EQUIPMENT, BASIC → BootCamp,
 * OPERATIONS, KILLSTREAK, PRECISION, FINAL_KILLCAM, HUMILIATION, REVENGE,
 * ELITE, INTIMIDATION → Killer, PRESTIGE, SECRET) and 43 challenge csv
 * tables (42 weapons + shield). Display names verified against
 * localized_code_post_gfx_mp.ff; category order — as in the MW2 menu
 * (wiki: Challenges page). IMPORTANT: slot order in the array does not
 * follow the category order (e.g. slot 350 ch_theedge — a hidden challenge
 * inside the "Finishing Moves" block), so classification is by name, not by
 * range. Group display names live in i18n.js (CH_GROUPS); here only ids.
 *
 * Nesting: parent nodes "Primary Weapons" (AR/SMG/LMG/sniper/shield) and
 * "Secondary Weapons" (machine pistols/shotguns/handguns/launchers); inside
 * weapon categories — subcategories per specific weapon (M16A4, FAMAS, …).
 * pr_marksman_<w>/pr_expert_<w> challenges are the same weapon challenges
 * on the prestige branch, so they belong to their weapon's subcategory,
 * not to "Prestige".
 *
 * API:
 *   IW4X_CHGROUPS.parents    — top-level weapon parents ({ id, cats })
 *   IW4X_CHGROUPS.flat       — flat group ids, order as in the MW2 menu
 *   IW4X_CHGROUPS.weaponName — internal weapon key → in-game display name
 *   IW4X_CHGROUPS.buildGroups(names)
 *     — classify the challenge enum names into menu groups; returns
 *       { cls: [groupId|null], wkey: [weaponKey|null] } per slot.
 */
"use strict";

globalThis.IW4X_CHGROUPS = (function () {
  // Top-level weapon parents: category ids per parent (MW2 menu order).
  var PARENTS = [
    { id: "primary", cats: ["ar", "smg", "lmg", "sniper", "shield"] },
    { id: "secondary", cats: ["mpistol", "shotgun", "handgun", "launcher"] }
  ];

  // Flat groups (no per-weapon subcategories), order — as in the MW2 menu
  var FLAT = [
    "perks", "equip", "basic", "ops", "ks", "prec", "fin",
    "hum", "pay", "elite", "int", "prestige", "hidden"
  ];

  // Weapon → category. Determined by the attachment-challenge set: AR —
  // gl/reflex/silencer/acog/fmj/mastery; SMG — rof/reflex/acog/fmj/mastery;
  // LMG — the same but without gl; snipers — without gl and reflex;
  // pistols/machine pistols/shotguns — marksman/expert only; launchers —
  // marksman only.
  var WEAPON_TYPE = {
    m16: "ar", famas: "ar", tavor: "ar", fal: "ar", ak47: "ar",
    m4: "ar", masada: "ar", scar: "ar", fn2000: "ar",
    kriss: "smg", ump45: "smg", uzi: "smg", p90: "smg", mp5k: "smg",
    m240: "lmg", rpd: "lmg", sa80: "lmg", aug: "lmg", mg4: "lmg",
    cheytac: "sniper", barrett: "sniper", m21: "sniper", wa2000: "sniper",
    tmp: "mpistol", pp2000: "mpistol", glock: "mpistol", beretta393: "mpistol",
    striker: "shotgun", m1014: "shotgun", spas12: "shotgun",
    aa12: "shotgun", model1887: "shotgun", ranger: "shotgun",
    beretta: "handgun", usp: "handgun", deserteagle: "handgun", coltanaconda: "handgun",
    at4: "launcher", rpg: "launcher", javelin: "launcher", m79: "launcher", stinger: "launcher"
  };

  // Internal name → in-game display name (WEAPON_* keys in
  // localized_code_post_gfx_mp.ff): m16 = M16A4, m4 = M4A1, beretta = M9,
  // beretta393 = M93 Raffica, glock = G18, m79 = Thumper, coltanaconda =
  // .44 Magnum, barrett = Barrett .50cal, m21 = M21 EBR, rpg = RPG-7 etc.
  var WEAPON_NAME = {
    m16: "M16A4", famas: "FAMAS", tavor: "TAR-21", fal: "FAL", ak47: "AK-47",
    m4: "M4A1", masada: "ACR", scar: "SCAR-H", fn2000: "F2000",
    kriss: "Vector", ump45: "UMP45", uzi: "Mini-Uzi", p90: "P90", mp5k: "MP5K",
    m240: "M240", rpd: "RPD", sa80: "L86 LSW", aug: "AUG HBAR", mg4: "MG4",
    cheytac: "Intervention", barrett: "Barrett .50cal", m21: "M21 EBR", wa2000: "WA2000",
    tmp: "TMP", pp2000: "PP2000", glock: "G18", beretta393: "M93 Raffica",
    striker: "Striker", m1014: "M1014", spas12: "SPAS-12",
    aa12: "AA-12", model1887: "Model 1887", ranger: "Ranger",
    beretta: "M9", usp: "USP .45", deserteagle: "Desert Eagle", coltanaconda: ".44 Magnum",
    at4: "AT4", rpg: "RPG-7", javelin: "Javelin", m79: "Thumper", stinger: "Stinger"
  };

  // Special challenges → category. Names verified against
  // localized_code_post_gfx_mp.ff:
  // ch_masterblaster = «Solid Steel» (Blast Shield), ch_bullseye = «Plastered»
  // (Semtex), ch_wopr = «Ultimate Sacrifice» (Intimidation), ch_plague =
  // «STD», ch_no = «Martyrdoh!», ch_avenger = «...With A Vengeance»,
  // ch_theedge = «The Edge», ch_neverforget = «Never Forget» (all — Hidden);
  // ch_bothbarrels = «Both Barrels» (Ranger challenge — assigned to "Elite");
  // ch_hero — by position in the "Operations" cluster.
  var SPECIAL_GROUPS = {
    shield: ["ch_shieldvet", "ch_smasher", "ch_backsmasher", "ch_shield_damage",
      "ch_shield_bullet", "ch_shield_explosive"],
    equip: ["ch_grenadekill", "ch_claymoreshot", "ch_jackinthebox", "ch_carnie",
      "ch_masterblaster", "ch_bullseye", "ch_c4shot", "ch_didyouseethat",
      "ch_darkbringer", "ch_tacticaldeletion", "ch_its_personal"],
    basic: ["ch_ghillie", "ch_goodbye", "ch_basejump", "ch_flyswatter",
      "ch_vandalism", "ch_crouchshot", "ch_proneshot", "ch_assists",
      "ch_xrayvision", "ch_backdraft"],
    ops: ["ch_victor_dm", "ch_teamplayer", "ch_victor_sd", "ch_mvp_tdm",
      "ch_teamplayer_hc", "ch_victor_sab", "ch_mvp_thc", "ch_bombdown",
      "ch_bombdefender", "ch_bombplanter", "ch_hero", "ch_lastmanstanding",
      "ch_saboteur"],
    ks: ["ch_uav", "ch_airdrop", "ch_counter_uav", "ch_sentry",
      "ch_predator_missile", "ch_precision_airstrike", "ch_harrier_strike",
      "ch_helicopter", "ch_airdrop_mega", "ch_helicopter_flares",
      "ch_stealth_airstrike", "ch_helicopter_minigun", "ch_ac130", "ch_emp",
      "ch_nuke", "ch_uavs", "ch_airstrikes", "ch_helicopters", "ch_airdrops"],
    prec: ["ch_surgical_assault", "ch_surgical_smg", "ch_surgical_lmg",
      "ch_surgical_sniper", "ch_expert_assault", "ch_expert_smg",
      "ch_expert_lmg", "ch_multirpg", "ch_multiclaymore", "ch_multifrag",
      "ch_multic4", "ch_collateraldamage", "ch_flawless", "ch_fearless",
      "ch_grouphug", "ch_nbk", "ch_allpro", "ch_airborne"],
    fin: ["ch_droppincrates", "ch_absentee", "ch_dronekiller",
      "ch_finishingtouch", "ch_truelies", "ch_og", "ch_transformer",
      "ch_technokiller", "ch_hidef", "ch_deathfromabove", "ch_unbelievable",
      "ch_owned", "ch_stickman", "ch_lastresort"],
    hum: ["ch_hotpotato", "ch_carbomb", "ch_backstabber", "ch_slowbutsure",
      "ch_miserylovescompany", "ch_ouch", "ch_rival", "ch_cruelty",
      "ch_thinkfast", "ch_thinkfastconcussion", "ch_thinkfastflash",
      "ch_returntosender", "ch_blindfire", "ch_hardlanding",
      "ch_extremecruelty", "ch_tangodown", "ch_countermvp"],
    pay: ["ch_moneyshot", "ch_robinhood", "ch_bangforbuck", "ch_overdraft",
      "ch_identitytheft", "ch_atm", "ch_timeismoney", "ch_iamrich",
      "ch_breakbank", "ch_colorofmoney"],
    elite: ["ch_thebrink", "ch_fastswap", "ch_starplayer", "ch_howthe",
      "ch_dominos", "ch_masterchef", "ch_invincible", "ch_survivalist",
      "ch_counterclaymore", "ch_counterc4", "ch_enemyofthestate",
      "ch_resourceful", "ch_survivor", "ch_bothbarrels"],
    int: ["ch_omnicide", "ch_wargasm", "ch_thebiggertheyare",
      "ch_thehardertheyfall", "ch_crabmeat", "ch_wopr", "ch_thedenier",
      "ch_carpetbomb", "ch_redcarpet", "ch_reaper", "ch_nosecrets",
      "ch_sunblock", "ch_afterburner", "ch_airsuperiority", "ch_mgmaster",
      "ch_slasher"],
    prestige: ["ch_prestige", "ch_heads_up", "ch_looknohands", "ch_predator",
      "ch_carpetbomber", "ch_yourefired", "ch_choppervet",
      "ch_jollygreengiant", "ch_thespirit", "ch_cobracommander", "ch_spectre",
      "ch_knifevet", "ch_laststandvet", "ch_stealth", "ch_concussionvet",
      "ch_flashbangvet", "ch_prestige_10"],
    hidden: ["ch_theedge", "ch_neverforget",
      "ch_radiationsickness", "ch_infected", "ch_plague", "ch_renaissance",
      "ch_theloner", "ch_6fears7", "ch_thenumb", "ch_martyr",
      "ch_livingdead", "ch_sidekick", "ch_clickclickboom", "ch_hijacker",
      "ch_no", "ch_avenger"]
  };

  // Challenge name → weapon key: the "ch_"/"pr_" prefix and an optional
  // "marksman_"/"expert_" are stripped, then either the whole name remains
  // (pr_marksman_m16 → m16) or the part before the first "_" (ch_m16_gl → m16).
  function weaponKey(nm) {
    var rest = nm.slice(3);
    if (rest.indexOf("marksman_") === 0) return rest.slice(9);
    if (rest.indexOf("expert_") === 0) return rest.slice(7);
    var u = rest.indexOf("_");
    return u > 0 ? rest.slice(0, u) : rest;
  }

  // Slot → category. Slot 0 (ch_prestige) → "Prestige"; pr_marksman_<w>/
  // pr_expert_<w> (weapon challenges on the prestige branch) → category +
  // weapon subcategory w; weapon ch_* → category + subcategory; *_pro →
  // "Perks"; special challenges — per SPECIAL_GROUPS; unrecognized →
  // "Hidden / Other". Returns { cls: [gid], wkey: [weapon key|null] }.
  function buildGroups(names) {
    var byName = {};
    for (var g in SPECIAL_GROUPS) {
      if (!SPECIAL_GROUPS.hasOwnProperty(g)) continue;
      var arr = SPECIAL_GROUPS[g];
      for (var k = 0; k < arr.length; k++) byName[arr[k]] = g;
    }
    var cls = [], wkey = [];
    for (var i = 0; i < names.length; i++) {
      var nm = names[i];
      if (!nm) { cls.push(null); wkey.push(null); continue; } // slot 480 — reserved
      var gid = null, wk = null;
      if (i === 0) {
        gid = "prestige";
      } else if (byName[nm]) {
        gid = byName[nm];
      } else if (nm.indexOf("pr_") === 0) {
        var wp = weaponKey(nm);
        if (WEAPON_TYPE.hasOwnProperty(wp)) { gid = WEAPON_TYPE[wp]; wk = wp; }
        else gid = "prestige";
      } else if (/_pro$/.test(nm)) {
        gid = "perks";
      } else {
        var w = weaponKey(nm);
        if (WEAPON_TYPE.hasOwnProperty(w)) { gid = WEAPON_TYPE[w]; wk = w; }
      }
      if (!gid) gid = "hidden";
      cls.push(gid);
      wkey.push(wk);
    }
    return { cls: cls, wkey: wkey };
  }

  return {
    parents: PARENTS,
    flat: FLAT,
    weaponName: WEAPON_NAME,
    buildGroups: buildGroups,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = globalThis.IW4X_CHGROUPS;