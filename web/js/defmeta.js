/* IW4X mp/playerdata.def — schema API (v161).
 *
 * Data tables (fields/structs/enums/arrays) live in defmeta-data.js;
 * this module assembles the API on top of them: the grp marker for the
 * named int-stats group, lookup maps (byStat/byName) and enumName().
 * Provenance and σ⁻¹ notes — in the defmeta-data.js header.
 */
"use strict";
globalThis.IW4X_DEFMETA = (function () {
  var DATA = (typeof module !== "undefined" && module.exports)
    ? require("./defmeta-data.js")
    : globalThis.IW4X_DEFMETA_DATA;
  var fields = DATA.fields;
  var structs = DATA.structs;
  var enums = DATA.enums;

  // The named int stats (stat 2014…2044 → offsets 2056…2179, 31 × i32)
  // form a single group — the «Main stats» block in the editor; the field
  // dictionary shows them as one array-style row (grp marker).
  for (var gi = 0; gi < fields.length; gi++) {
    if (fields[gi].stat != null) fields[gi].grp = "intStats";
  }

  var byStatMap = {};
  var byNameMap = {};
  for (var i = 0; i < fields.length; i++) {
    var f = fields[i];
    if (f.stat != null) byStatMap[f.stat] = f;
    byNameMap[f.name] = f;
  }

  // Enum value name; undefined when the value is out of table.
  function enumName(enumIdx, value) {
    var en = enums[enumIdx];
    if (!en || value < 0 || value >= en.names.length) return undefined;
    return en.names[value];
  }

  return {
    version: DATA.version,
    source: DATA.source,
    fields: fields,
    structs: structs,
    enums: enums,
    indexedArrays: DATA.indexedArrays,
    enumedArrays: DATA.enumedArrays,
    enumName: enumName,
    byStat: function (stat) { return byStatMap[stat] || null; },
    byName: function (name) { return byNameMap[name] || null; }
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = globalThis.IW4X_DEFMETA;