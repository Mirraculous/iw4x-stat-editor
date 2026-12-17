/* IW4X .stat editor — client-side UI logic.
 * Depends on globalThis.IW4X_STAT, globalThis.IW4X_HASH, globalThis.IW4X_DEFMETA,
 * globalThis.IW4X_CHTARGETS and globalThis.IW4X_CHGROUPS (loaded via <script>). */
"use strict";

(function () {
  var S = globalThis.IW4X_STAT;
  var H = globalThis.IW4X_HASH;
  var DM = globalThis.IW4X_DEFMETA || null; // mp/playerdata.def field schema (v161)

  var DM_STAT = {};
  if (DM) {
    for (var fi = 0; fi < DM.fields.length; fi++) {
      var fd = DM.fields[fi];
      if (fd.stat != null) DM_STAT[fd.stat] = fd;
    }
  }

  var app = {
    fileName: "iw4x.stat",
    originalBytes: null,
    dec: null,
    ps: null,
    origInt: null,
    origBin: null,
    origPs: null,     // { byteStats, intStats } snapshot wrapper for «changed» marks
    intCells: [],     // [{el, idx, inputs:[...]}]
    awCells: [],      // awards rows: [{el, nmEl, input, idx, off, named, orig}]
    bsCells: [],      // bests rows (same shape)
    changedCount: 0,
    activeTab: "main",
  };

  // ---- DOM refs ----------------------------------------------------------
  var $ = function (id) { return document.getElementById(id); };
  var drop = $("drop"), fileInput = $("file"), content = $("content");

  // ---- localization ----------------------------------------------------------
  var I18N = globalThis.IW4X_I18N || null;
  function T(key, params) { return I18N ? I18N.t(key, params) : key; }
  // Localized { text, note } for defmeta strings (description/note).
  function dmT(kind, key) {
    if (I18N) return I18N.dmText(kind, key);
    return { text: "", note: "" };
  }
  // Challenge group display name in the current language (names live in i18n.js).
  function gname(id) { return I18N ? I18N.grp(id) : id; }
  // defmeta category name in the current language (fallback without i18n).
  function chCat(c) {
    return I18N ? I18N.cat(c) : ("cat" + c);
  }

  // ---- helpers -----------------------------------------------------------
  function hex(n, w) { return (n >>> 0).toString(16).padStart(w, "0"); }

  // ---- file loading ------------------------------------------------------
  function loadBytes(bytes, name) {
    if (bytes.length !== S.FILE_SIZE) {
      alert(T("alertFileSize", { size: S.FILE_SIZE, got: bytes.length }));
      return;
    }
    app.fileName = name || "iw4x.stat";
    app.originalBytes = bytes;
    try {
      app.dec = S.decode(bytes);
    } catch (e) {
      alert(T("alertDecrypt", { msg: e.message }));
      return;
    }
    app.ps = S.parsePayload(app.dec.payload);
    app.origInt = app.ps.intStats.slice();
    app.origBin = app.ps.byteStats.slice();
    app.origPs = { byteStats: app.origBin, intStats: app.origInt };
    app.changedCount = 0;

    drop.classList.add("hidden");
    content.classList.remove("hidden");
    // reset lazy blocks (data changed)
    dictRendered = false;
    structsRendered = false;
    additionalRendered = false;
    $("dictPane").innerHTML = "";
    $("structsPane").innerHTML = "";
    $("roundPane").innerHTML = "";
    $("additionalPane").innerHTML = "";
    renderSummary();
    renderIntGrid();
    renderAccoladeGrids();
    renderStructs();
    if (app.activeTab === "additional") renderAdditional();
    updateStatus();
    if (app.activeTab === "dict") renderDict();
  }

  function handleFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      loadBytes(new Uint8Array(reader.result), file.name);
    };
    reader.onerror = function () { alert(T("alertRead")); };
    reader.readAsArrayBuffer(file);
  }

  // ---- summary -----------------------------------------------------------
  function renderSummary() {
    var ps = app.ps, dec = app.dec;
    var stored = ps.checksum >>> 0;
    var computed = S.computeChecksum(dec.payload) >>> 0;
    var crcOk = stored === computed;
    var sum = $("summary");
    sum.innerHTML = "";
    function card(label, valueHtml, small) {
      var d = document.createElement("div");
      d.className = "card";
      d.innerHTML = '<div class="label">' + label + '</div>' +
        '<div class="value' + (small ? " small" : "") + '">' + valueHtml + "</div>";
      sum.appendChild(d);
    }
    card(T("sumVersion"), String(ps.version), true);
    card(T("sumChecksum"), "0x" + hex(stored, 8) +
      ' <span class="pill ' + (crcOk ? "ok" : "bad") + '">' + (crcOk ? T("pillOk") : T("pillBad")) + "</span>", true);
    card(T("sumDigest"), '<span class="pill ' + (dec.digestMatches ? "ok" : "bad") + '">' +
      (dec.digestMatches ? T("pillDigestOk") : T("pillDigestBad")) + "</span>", true);
    card(T("sumSize"), T("sizeBytes", { n: S.FILE_SIZE }), true);
  }

  // ---- int stats grid ----------------------------------------------------
  // Only stats with known names from the def schema (2014…2044) are shown;
  // unsigned words are hidden (they are not named fields of the root list).
  // Viewing is always int32 (the 2×u16 mode was removed).
  function renderIntGrid() {
    var grid = $("intGrid");
    grid.innerHTML = "";
    app.intCells = [];
    var frag = document.createDocumentFragment();
    var stats = app.ps.intStats;
    var named = 0;
    for (var i = 0; i < stats.length; i++) {
      var idx = 2000 + i;
      if (!DM_STAT[idx]) continue;
      named++;
      var v = stats[i];
      var cell = document.createElement("div");
      cell.className = "stat-cell";
      cell.dataset.idx = idx;
      var lab = document.createElement("span");
      lab.className = "idx";
      lab.textContent = idx;
      cell.appendChild(lab);
      var fd = DM_STAT[idx];
      if (fd) {
        var nm = document.createElement("span");
        nm.className = "fname";
        nm.textContent = fd.name;
        cell.appendChild(nm);
        var fdx = dmT("fields", fd.name);
        cell.title = T("intCellTitle", {
          name: fd.name, desc: fdx.text, size: fd.size, off: fd.off, idx: idx,
        });
      }
      var rec = { el: cell, idx: idx, inputs: [] };
      var inp = document.createElement("input");
      inp.type = "number";
      inp.value = v;
      inp.dataset.idx = idx;
      inp.dataset.part = "i32";
      cell.appendChild(inp);
      rec.inputs.push(inp);
      frag.appendChild(cell);
      app.intCells.push(rec);
    }
    grid.appendChild(frag);
    $("intCount").textContent = "(" + named + ")";
  }

  function syncIntCell(idx, value) {
    for (var i = 0; i < app.intCells.length; i++) {
      var c = app.intCells[i];
      if (c.idx !== idx) continue;
      if (c.inputs[0].value !== String(value)) c.inputs[0].value = value;
      break;
    }
  }

  function markChanged(idx) {
    var i = idx - 2000;
    var cell = null;
    for (var k = 0; k < app.intCells.length; k++) if (app.intCells[k].idx === idx) { cell = app.intCells[k].el; break; }
    if (!cell) return;
    var changed = app.ps.intStats[i] !== app.origInt[i];
    cell.classList.toggle("changed", changed);
  }

  // ---- accolade arrays: awards / bests ------------------------------------
  // i32[256] each, keyed by the «accolades» enum (#7, 111 names / 256 cells).
  // awards @ SD 8…1031 (entirely in the byte area), bests @ 1032…2055
  // (crosses the 2000 boundary: cells 242…255 live in int stats 2000…2013).
  // Rows: every named accolade plus any non-zero unnamed cell. Default view
  // shows all rows (zeros included); the checkbox hides the zero ones; the
  // search box narrows by name or index (or value). Edits go through the
  // byte SD view (sdSetI32), so the 2000-boundary crossing is handled
  // transparently.
  var ACC_OFF = { awards: 8, bests: 1032 };
  var ACC_TOTAL = 256;
  var ACC_ENUM = 7;

  function accPre(kind) { return kind === "awards" ? "aw" : "bs"; }
  function accCells(kind) { return kind === "awards" ? app.awCells : app.bsCells; }
  function accNames() { return DM && DM.enums[ACC_ENUM] ? DM.enums[ACC_ENUM].names : []; }

  function renderAccoladeGrids() {
    renderAccGrid("awards");
    renderAccGrid("bests");
  }

  function renderAccGrid(kind) {
    var pre = accPre(kind);
    var grid = $(pre + "Grid");
    grid.innerHTML = "";
    var cells = accCells(kind);
    cells.length = 0;
    var frag = document.createDocumentFragment();
    var names = accNames();
    for (var i = 0; i < ACC_TOTAL; i++) {
      var off = ACC_OFF[kind] + 4 * i;
      var v = S.sdGetI32(app.ps, off);
      var named = i < names.length;
      if (!named && v === 0) continue; // unnamed empty tail cells — skip
      var cell = document.createElement("div");
      cell.className = "stat-cell";
      var lab = document.createElement("span");
      lab.className = "idx";
      lab.textContent = "#" + i;
      var nm = document.createElement("span");
      nm.className = "fname";
      nm.textContent = named ? names[i] : T("accUnnamed");
      var inp = document.createElement("input");
      inp.type = "number";
      inp.value = v;
      inp.dataset.idx = i;
      if (kind === "awards") inp.min = "0"; // counters cannot be negative
      if (kind === "bests") inp.readOnly = true; // Bests lives on the read-only tab
      cell.appendChild(lab);
      cell.appendChild(nm);
      cell.appendChild(inp);
      cell.title = T("accCellTitle", { name: named ? names[i] : "#" + i, idx: i, off: off });
      var rec = { el: cell, nmEl: nm, input: inp, idx: i, off: off, named: named, orig: v };
      cells.push(rec);
      frag.appendChild(cell);
    }
    grid.appendChild(frag);
    applyAccFilter(kind);
  }

  function applyAccFilter(kind) {
    var pre = accPre(kind);
    var q = $(pre + "Search").value.trim().toLowerCase();
    var hide = $(pre + "Hide").checked;
    var cells = accCells(kind);
    var names = accNames();
    var shown = 0;
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var vis;
      if (q) {
        vis = String(c.idx).indexOf(q) >= 0 ||
          (c.named && names[c.idx].toLowerCase().indexOf(q) >= 0) ||
          String(S.sdGetI32(app.ps, c.off)).indexOf(q) >= 0;
      } else {
        // default: every row (zeros included); the checkbox hides the zero ones
        vis = !hide || S.sdGetI32(app.ps, c.off) !== 0;
      }
      c.el.style.display = vis ? "" : "none";
      if (vis) shown++;
    }
    $(pre + "Shown").textContent = T("shownCount", { n: shown });
  }

  // Row tooltips/labels are localized; re-apply them on language switch
  // (the row content itself — enum names — is language-neutral). The shown
  // counters are refreshed by re-running the filters (UI state is static
  // markup, so search/checkbox/open states survive).
  function refreshAccLabels() {
    var kinds = ["awards", "bests"];
    for (var k = 0; k < kinds.length; k++) {
      var cells = accCells(kinds[k]);
      var names = accNames();
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        c.el.title = T("accCellTitle", { name: c.named ? names[c.idx] : "#" + c.idx, idx: c.idx, off: c.off });
        if (!c.named) c.nmEl.textContent = T("accUnnamed");
      }
      applyAccFilter(kinds[k]);
    }
  }

  function wireAccGrid(kind) {
    var pre = accPre(kind);
    var minV = kind === "awards" ? 0 : -2147483648;
    $(pre + "Grid").addEventListener("input", function (e) {
      var t = e.target;
      if (t.tagName !== "INPUT") return;
      if (t.readOnly || t.disabled) return; // read-only grids (Bests) never edit
      var parsed = parseInt(t.value, 10);
      if (isNaN(parsed)) return; // mid-typing garbage — keep the stored value
      var nv = Math.max(minV, Math.min(2147483647, parsed));
      if (nv !== parsed) t.value = nv; // reflect clamping (e.g. awards ≥ 0)
      var idx = Number(t.dataset.idx);
      var cells = accCells(kind);
      for (var i = 0; i < cells.length; i++) {
        if (cells[i].idx !== idx) continue;
        var c = cells[i];
        S.sdSetI32(app.ps, c.off, nv);
        c.el.classList.toggle("changed", nv !== c.orig);
        break;
      }
      updateStatus();
    });
    $(pre + "Search").addEventListener("input", function () { applyAccFilter(kind); });
    $(pre + "Hide").addEventListener("change", function () { applyAccFilter(kind); });
  }

  // ---- field dictionary (mp/playerdata.def v161) -------------------------
  var dictRendered = false;
  function renderDict() {
    if (dictRendered) return;
    var host = $("dictPane");
    if (!host) return;
    if (!DM) {
      host.innerHTML = '<p class="note">' + T("noMeta") + "</p>";
      dictRendered = true;
      return;
    }
    var h = [];
    h.push('<p class="note">' + T("dictIntro") + "</p>");
    dictFieldsTable(h);
    dictStructs(h);
    dictEnums(h);
    dictIArrays(h);
    dictEArrays(h);
    dictNotes(h);
    host.innerHTML = h.join("");
    dictRendered = true;
  }

  // Dict section builders — each appends its HTML to the chunks array h.
  function dictFieldsTable(h) {
    h.push('<table class="dict-table"><thead><tr>' +
      "<th>" + T("dictThOff") + "</th><th>" + T("dictThField") +
      "</th><th>" + T("dictThType") + "</th><th>" + T("dictThSize") + "</th>" +
      "<th>" + T("dictThDesc") + "</th></tr></thead><tbody>");
    for (var i = 0; i < DM.fields.length; i++) {
      var f = DM.fields[i];
      if (f.grp === "intStats") {
        // The named int stats are one group in the editor («Main stats»
        // block) — fold the whole run into a single array-style row.
        var gFirst = i;
        while (i + 1 < DM.fields.length && DM.fields[i + 1].grp === "intStats") i++;
        var gLast = DM.fields[i];
        var gNames = [];
        for (var g = gFirst; g <= i; g++) gNames.push(DM.fields[g].name);
        h.push("<tr>" +
          "<td class='mono'>" + DM.fields[gFirst].off + "</td>" +
          "<td class='mono fname-cell'>mainStats</td>" +
          "<td>" + T("typeArrayInt32") + "</td>" +
          "<td class='mono'>" + (gLast.off + gLast.size - DM.fields[gFirst].off) + " " + T("bytesUnit") + "</td>" +
          "<td>" + T("dictIntStatsDesc", { n: gNames.length, names: gNames.join(", ") }) + "</td>" +
          "</tr>");
        continue;
      }
      var cat = chCat(f.cat);
      var fdx = dmT("fields", f.name);
      h.push("<tr>" +
        "<td class='mono'>" + f.off + "</td>" +
        "<td class='mono fname-cell'>" + f.name + "</td>" +
        "<td>" + cat + "</td>" +
        "<td class='mono'>" + f.size + " " + T("bytesUnit") + "</td>" +
        "<td>" + fdx.text + (fdx.note ? ' <span class="dim">(' + fdx.note + ")</span>" : "") + "</td>" +
        "</tr>");
    }
    h.push("</tbody></table>");
    h.push('<p class="note">' + T("dictNoteArrays") + "</p>");
  }

  function dictStructs(h) {
    h.push('<div class="dict-section"><h3>' + T("dictSecStructs", { n: DM.structs.length }) + "</h3>");
    h.push('<table class="dict-table"><thead><tr><th>№</th><th>' +
      T("dictThProps") + "</th>" +
      "<th>" + T("dictThSize") + "</th><th>" + T("dictThPurpose") + "</th><th>" +
      T("dictThProperties") + "</th></tr></thead><tbody>");
    for (var s = 0; s < DM.structs.length; s++) {
      var st = DM.structs[s];
      var stdx = dmT("structs", st.idx);
      var stNames = st.names ?
        (st.names.length > 16 ? st.names.slice(0, 16).join(", ") + " " + T("moreNames", { n: st.names.length - 16 }) : st.names.join(", ")) : "—";
      h.push("<tr><td class='mono'>" + st.idx + "</td>" +
        "<td class='mono'>" + st.props + "</td>" +
        "<td class='mono'>" + st.size + " " + T("bytesUnit") + "</td>" +
        "<td>" + stdx.text + (stdx.note ? ' <span class="dim">(' + stdx.note + ")</span>" : "") + "</td>" +
        "<td class='mono dim'>" + stNames + "</td></tr>");
    }
    h.push("</tbody></table></div>");
  }

  function dictEnums(h) {
    h.push('<div class="dict-section"><h3>' + T("dictSecEnums", { n: DM.enums.length }) + "</h3>");
    h.push('<p class="note">' + T("dictEnumNote") + "</p>");
    h.push('<table class="dict-table"><thead><tr><th>№</th><th>' +
      T("dictThEntries") + "</th>" +
      "<th>" + T("dictThValue") + "</th><th>" + T("dictThNamesStart") +
      "</th></tr></thead><tbody>");
    for (var e = 0; e < DM.enums.length; e++) {
      var en = DM.enums[e];
      var endx = dmT("enums", en.idx);
      var enNames = en.names ?
        (en.names.length > 12 ? en.names.slice(0, 12).join(", ") + " " + T("moreNamesTotal", { n: en.names.length - 12 }) : en.names.join(", ")) : "—";
      h.push("<tr><td class='mono'>" + en.idx + "</td>" +
        "<td class='mono'>" + en.entries + "</td>" +
        "<td>" + (endx.text || "—") + (endx.note ? ' <span class="dim">(' + endx.note + ")</span>" : "") + "</td>" +
        "<td class='mono dim'>" + enNames + "</td></tr>");
    }
    h.push("</tbody></table></div>");
  }

  function dictIArrays(h) {
    h.push('<div class="dict-section"><h3>' + T("dictSecIArrays", { n: DM.indexedArrays.length }) + "</h3>");
    h.push('<table class="dict-table"><thead><tr><th>№</th><th>' +
      T("dictThSize") + "</th>" +
      "<th>" + T("dictThElem") + "</th><th>" + T("dictThElemSize") + "</th><th>" +
      T("dictThUse") + "</th></tr></thead><tbody>");
    for (var ia = 0; ia < DM.indexedArrays.length; ia++) {
      var d = DM.indexedArrays[ia];
      var didx = dmT("iarrays", d.union);
      h.push("<tr><td class='mono'>" + d.union + "</td>" +
        "<td class='mono'>" + d.arraySize + "</td>" +
        "<td>" + chCat(d.elemCat) + (d.elemCat === 5 ? " №" + d.elemUnion : d.elemCat === 4 ? " " + T("enumQuoted", { name: (DM.enums[d.elemUnion] ? dmT("enums", d.elemUnion).text : d.elemUnion) }) : "") + "</td>" +
        "<td class='mono'>" + d.elemSize + " " + T("bytesUnit") + "</td>" +
        "<td>" + didx.text + "</td></tr>");
    }
    h.push("</tbody></table></div>");
  }

  function dictEArrays(h) {
    h.push('<div class="dict-section"><h3>' + T("dictSecEArrays", { n: DM.enumedArrays.length }) + "</h3>");
    h.push('<table class="dict-table"><thead><tr><th>№</th><th>' +
      T("dictThEnum") + "</th>" +
      "<th>" + T("dictThElemType") + "</th><th>" + T("dictThElemSize") + "</th><th>" +
      T("dictThUse") + "</th></tr></thead><tbody>");
    for (var ea2 = 0; ea2 < DM.enumedArrays.length; ea2++) {
      var r = DM.enumedArrays[ea2];
      var rdx = dmT("ears", r.union);
      var enm = DM.enums[r.enumIdx] ? dmT("enums", r.enumIdx).text : ("enum " + r.enumIdx);
      h.push("<tr><td class='mono'>" + r.union + "</td>" +
        "<td>" + enm + "</td>" +
        "<td>" + chCat(r.cat) + "</td>" +
        "<td class='mono'>" + r.size + " " + T("bytesUnit") + "</td>" +
        "<td>" + rdx.text + (rdx.note ? ' <span class="dim">(' + rdx.note + ")</span>" : "") + "</td></tr>");
    }
    h.push("</tbody></table></div>");
  }

  // Technical notes from the editor group headers (kept here so the
  // editing panes stay light); each note is prefixed with its block title.
  function dictNotes(h) {
    h.push('<div class="dict-section"><h3>' + T("dictSecNotes") + "</h3>");
    var notePairs = [
      ["secRound", "secRoundNote"],
      ["secAwards", "secAwardsNote"],
      ["secClasses", "secClassesNote"],
      ["secCh", "secChNote"],
      ["secCards", "secCardsNote"],
      ["secKs", "secKsNote"],
      ["secSkills", "secSkillsNote"],
      ["secUnlocks", "secUnlocksNote"],
      ["secNewFlags", "secNewNote"],
    ];
    for (var ni = 0; ni < notePairs.length; ni++) {
      h.push('<p class="note"><b>' + T(notePairs[ni][0]) + ":</b> " + T(notePairs[ni][1]) + "</p>");
    }
    h.push("</div>");
  }

  // ---- structs and lists (editor for fields with offset >= 2180) -------------
  // Works through the byte SD-view (S.sdGet*/S.sdSet*), so arbitrary and
  // unaligned fields (u8/u16/i32/bits/strings) are edited losslessly.
  var structsRendered = false;

  function sEl(tag, cls) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    return d;
  }

  function syncIntRange(off, len) {
    if (off < 2000) return;
    var first = 2000 + ((off - 2000) >> 2);
    var last = 2000 + ((off + len - 2000 - 1) >> 2);
    for (var idx = first; idx <= last; idx++) {
      syncIntCell(idx, app.ps.intStats[idx - 2000]);
      markChanged(idx);
    }
  }

  function structEdit(off, len, fn) {
    fn();
    syncIntRange(off, len);
    updateStatus();
  }

  function readSdString(off, len) {
    var s = "";
    for (var i = 0; i < len; i++) {
      var c = S.sdGetU8(app.ps, off + i);
      if (!c) break;
      s += String.fromCharCode(c);
    }
    return s;
  }

  function writeSdString(off, len, str) {
    for (var i = 0; i < len; i++) {
      var c = i < str.length ? str.charCodeAt(i) : 0;
      S.sdSetU8(app.ps, off + i, (c >= 32 && c < 127) ? c : 0);
    }
  }

  // --- elementary controls ---------------------------------------------------
  // roCtx: while true the elementary controls render non-editable (the
  // Additional Stats tab is viewing-only). Handlers self-guard on the
  // control's own readOnly/disabled state, so a stale context cannot leak.
  var roCtx = false;

  function numInput(host, label, off, len, kind, min, max, hint) {
    var cell = sEl("div", "scell");
    var lab = sEl("label");
    lab.textContent = label;
    cell.appendChild(lab);
    var inp = document.createElement("input");
    inp.type = "number";
    if (min != null) inp.min = min;
    if (max != null) inp.max = max;
    if (roCtx) inp.readOnly = true;
    function get() {
      if (kind === "u8") return S.sdGetU8(app.ps, off);
      if (kind === "u16") return S.sdGetU16(app.ps, off);
      return S.sdGetI32(app.ps, off);
    }
    function refresh() { inp.value = get(); }
    refresh();
    inp.addEventListener("change", function () {
      if (inp.readOnly) return;
      var v = parseInt(inp.value, 10);
      if (isNaN(v)) v = 0;
      if (min != null) v = Math.max(min, v);
      if (max != null) v = Math.min(max, v);
      inp.value = v;
      structEdit(off, len, function () {
        if (kind === "u8") S.sdSetU8(app.ps, off, v);
        else if (kind === "u16") S.sdSetU16(app.ps, off, v);
        else S.sdSetI32(app.ps, off, v);
      });
    });
    cell.appendChild(inp);
    if (hint) {
      var h = sEl("span", "hint");
      h.textContent = hint;
      cell.appendChild(h);
    }
    host.appendChild(cell);
    return { refresh: refresh };
  }

  function checkInput(host, label, off, bit) {
    var cell = sEl("div", "scell scell-check");
    var lab = document.createElement("label");
    var inp = document.createElement("input");
    inp.type = "checkbox";
    inp.disabled = roCtx;
    inp.checked = S.sdGetBit(app.ps, off, bit) === 1;
    inp.addEventListener("change", function () {
      structEdit(off, 1, function () { S.sdSetBit(app.ps, off, bit, inp.checked ? 1 : 0); });
    });
    lab.appendChild(inp);
    lab.appendChild(document.createTextNode(" " + label));
    cell.appendChild(lab);
    host.appendChild(cell);
  }

  function textInput(host, label, off, len, maxLen, hint) {
    var cell = sEl("div", "scell scell-wide");
    var lab = sEl("label");
    lab.textContent = label;
    cell.appendChild(lab);
    var inp = document.createElement("input");
    inp.type = "text";
    inp.maxLength = maxLen;
    if (roCtx) inp.readOnly = true;
    inp.value = readSdString(off, len);
    inp.addEventListener("change", function () {
      if (inp.readOnly) return;
      structEdit(off, len, function () { writeSdString(off, len, inp.value); });
      // show the value actually stored (non-ASCII characters are dropped)
      var stored = readSdString(off, len);
      if (stored !== inp.value) inp.value = stored;
    });
    cell.appendChild(inp);
    if (hint) {
      var h = sEl("span", "hint");
      h.textContent = hint;
      cell.appendChild(h);
    }
    host.appendChild(cell);
  }

  // enum dropdown — used for every enum field, large enums included (up to
  // 693 entries): options are «i — name»; out-of-range values get a
  // temporary «no name» option so the stored index stays visible.
  function enumSelect(host, label, enumIdx, off, width, hint) {
    var cell = sEl("div", "scell");
    var lab = sEl("label");
    lab.textContent = label;
    cell.appendChild(lab);
    var sel = document.createElement("select");
    sel.disabled = roCtx;
    var names = DM.enums[enumIdx].names;
    for (var i = 0; i < names.length; i++) {
      var o = document.createElement("option");
      o.value = String(i);
      o.textContent = i + " — " + names[i];
      sel.appendChild(o);
    }
    cell.appendChild(sel);
    if (hint) {
      var h = sEl("span", "hint");
      h.textContent = hint;
      cell.appendChild(h);
    }
    function refresh() {
      var v = width === 1 ? S.sdGetU8(app.ps, off) : S.sdGetU16(app.ps, off);
      if (v >= names.length) {
        var t = sel.querySelector("option[data-tmp]");
        if (!t) {
          t = document.createElement("option");
          t.setAttribute("data-tmp", "1");
          sel.appendChild(t);
        }
        t.value = String(v);
        t.textContent = T("noName", { v: v });
      }
      sel.value = String(v);
    }
    refresh();
    sel.addEventListener("change", function () {
      var v = parseInt(sel.value, 10);
      if (isNaN(v)) return;
      if (width === 1) structEdit(off, 1, function () { S.sdSetU8(app.ps, off, v); });
      else structEdit(off, 2, function () { S.sdSetU16(app.ps, off, v); });
    });
    host.appendChild(cell);
    return { refresh: refresh };
  }

  // --- composite blocks --------------------------------------------------------
  // collapsible section (<details>): title in <summary>, content is appended
  // to box. open — whether the block starts expanded.
  function sSection(title, sub, open) {
    var box = sEl("details", "ssection");
    if (open) box.open = true;
    var sum = sEl("summary");
    var h = sEl("h3");
    h.textContent = title;
    sum.appendChild(h);
    box.appendChild(sum);
    if (sub) {
      var p = sEl("p", "note");
      p.textContent = sub;
      box.appendChild(p);
    }
    return box;
  }

  function sGrid(parent) {
    var g = sEl("div", "sgrid");
    parent.appendChild(g);
    return g;
  }

  function renderRoundStruct(host) {
    var box = sSection(T("secRound"), null, true);
    var g = sGrid(box);
    var o = 2180;
    numInput(g, T("lblKills"), o + 0, 4, "i32", 0, null);
    numInput(g, T("lblKillStreak"), o + 4, 4, "i32", 0, null);
    numInput(g, T("lblDeaths"), o + 8, 4, "i32", 0, null);
    numInput(g, T("lblScore"), o + 12, 4, "i32", 0, null);
    numInput(g, T("lblTimePlayed"), o + 16, 4, "i32", 0, null);
    numInput(g, T("lblTotalXp"), o + 23, 4, "i32", 0, null, T("hintTotalXpOff"));
    numInput(g, T("lblScoreXp"), o + 27, 4, "i32", 0, null);
    numInput(g, T("lblChallengeXp"), o + 31, 4, "i32", 0, null);
    numInput(g, T("lblMatchXp"), o + 35, 4, "i32", 0, null);
    numInput(g, T("lblMiscXp"), o + 39, 4, "i32", 0, null);
    checkInput(g, T("lblWin"), o + 20, 0);
    checkInput(g, T("lblLoss"), o + 20, 1);
    enumSelect(g, T("lblScoreboardType"), 11, o + 21, 1);
    numInput(g, T("lblAwardCount"), o + 43, 1, "u8", 0, 255, T("hintAwardCount"));
    // awards: 5 × D3 (6 B): award u16 + value u16 + extra u16
    var awBox = sSection(T("secAwards"));
    var awGrid = sGrid(awBox);
    for (var k = 0; k < 5; k++) {
      var ea = o + 44 + 6 * k;
      enumSelect(awGrid, T("lblAwardN", { n: k }), 7, ea, 2);
      numInput(awGrid, "value " + k, ea + 2, 2, "u16", 0, 65535);
      numInput(awGrid, T("lblExtraN", { n: k }), ea + 4, 2, "u16", 0, 65535);
    }
    host.appendChild(box);
    host.appendChild(awBox);
  }

  function renderClasses(host) {
    var box = sSection(T("secClasses"));
    for (var c = 0; c < 15; c++) renderClassOne(box, c);
    host.appendChild(box);
  }

  function renderClassOne(box, c) {
    var o = 3003 + 64 * c;
    var det = sEl("details", "sclass");
    var sum = sEl("summary");
    var t1 = sEl("span", "sclass-t");
    var t2 = sEl("span", "sclass-s");
    sum.appendChild(t1);
    sum.appendChild(t2);
    det.appendChild(sum);
    function refreshCls() {
      t1.textContent = T("clsTitle", { n: c });
      var nm = readSdString(o + 37, 21);
      var inUse = S.sdGetBit(app.ps, o, 0) === 1;
      t2.textContent = (nm ? nm : "—") + (inUse ? " " + T("inUseMark") : "");
    }
    refreshCls();
    var g = sGrid(det);
    checkInput(g, "inUse", o + 0, 0);
    textInput(g, T("lblClassName"), o + 37, 21, 21, T("hintClassName"));
    for (var s = 0; s < 2; s++) {
      var b = o + 1 + 12 * s;
      enumSelect(g, T("lblWeaponN", { n: s }), 1, b + 0, 2);
      enumSelect(g, T("lblAttachmentN", { n: s }) + ".0", 2, b + 2, 2);
      enumSelect(g, T("lblAttachmentN", { n: s }) + ".1", 2, b + 4, 2);
      enumSelect(g, T("lblCamoN", { n: s }), 4, b + 6, 2);
    }
    for (var p = 0; p < 5; p++) {
      enumSelect(g, T("lblPerkN", { n: p }), 5, o + 25 + 2 * p, 2);
    }
    enumSelect(g, T("lblSpecialGrenade"), 1, o + 35, 2);
    enumSelect(g, "_deathstreak", 5, o + 58, 2);
    // header refreshes when the name / inUse is edited
    det.querySelector("input[type=checkbox]").addEventListener("change", refreshCls);
    det.querySelector(".scell-wide input[type=text]").addEventListener("change", refreshCls);
    box.appendChild(det);
  }

  // MW2 challenges: each has a set of tiers with progress thresholds.
  // challengeState[i] = tier state: 0 — not started, 1 — in progress (0 tiers),
  // N≥2 — N−1 tiers completed (max = tier count + 1; that is what
  // QuickPatch::UnlockStats in IW4x writes). challengeProgress[i] = accumulated
  // counter. Slot i name comes from the «challenges» enum (σ⁻¹ order:
  // names[i]); verified on data (slot 0 ch_prestige = prestige, slot 93
  // ch_marksman_famas = 8 tiers).

  // ---- Challenge groups — MW2 challenge menu structure (nested) ----
  // Group taxonomy (parents/flat groups, weapon classification) lives in
  // js/chgroups.js; tier thresholds — in js/chtargets.js. The group tree:
  // parent → category → weapon subcategory → challenge rows. Group display
  // names live in i18n.js (CH_GROUPS); here only ids.
  var CG = globalThis.IW4X_CHGROUPS;
  var CT = globalThis.IW4X_CHTARGETS || null; // tier thresholds (js/chtargets.js)

  // Recursive node recompute: row/child-node visibility, the
  // "done/total" counter in the header (t2), hiding empty nodes.
  function recChNode(n) {
    var shown = 0, done = 0;
    // "gdone" — all challenges of the node (recursively) are completed:
    // the category/subcategory header is painted green.
    var allDone = n.rows.length > 0;
    for (var k = 0; k < n.rows.length; k++) {
      if (n.rows[k].row.style.display !== "none") shown++;
      if (n.rows[k].row.classList.contains("done")) done++;
      else allDone = false;
    }
    for (var j = 0; j < n.kids.length; j++) {
      shown += recChNode(n.kids[j]);
      done += n.kids[j].done;
      if (!n.kids[j].gdone) allDone = false;
    }
    n.done = done;
    n.gdone = allDone;
    n.det.classList.toggle("gdone", allDone);
    n.det.style.display = shown ? "" : "none";
    // Header: t1 — group name (localized), t2 — "done/total"
    // (the number of shown rows after filters — in the toolbar counter).
    n.t2.textContent = done + "/" + n.total;
    return shown;
  }

  // Total rows of a node and all descendants (for the "done/total" header).
  function calcChTotal(n) {
    var t = n.rows.length;
    for (var k = 0; k < n.kids.length; k++) t += calcChTotal(n.kids[k]);
    n.total = t;
    return t;
  }

  // One collapsible group node: { det, t2, body, rows, kids, total }. The
  // parent node is passed directly (DOM elements as object keys collapse
  // into a single string key — hence not a Map keyed by elements).
  // t1 — localized group name, t2 — the "done/total" counter.
  function mkChNode(clsName, t1, parentNode, treeRoot, bodyCls) {
    var det = sEl("details", clsName);
    var sum = sEl("summary");
    var t1e = sEl("span", "sclass-t");
    t1e.textContent = t1;
    var t2e = sEl("span", "sclass-s");
    sum.appendChild(t1e);
    sum.appendChild(t2e);
    det.appendChild(sum);
    var body = sEl("div", bodyCls || "chlist");
    det.appendChild(body);
    (parentNode ? parentNode.body : treeRoot).appendChild(det);
    var node = { det: det, t2: t2e, body: body, rows: [], kids: [], total: 0 };
    if (parentNode) parentNode.kids.push(node);
    return node;
  }

  // Toolbar: search, "hide not started", expand/collapse all, shown counter.
  // The class names are a contract with reRenderForLang (the filter state is
  // restored by them after a language switch).
  function chBuildToolbar() {
    var tools = sEl("div", "stools chtools");
    var search = document.createElement("input");
    search.type = "text";
    search.className = "chsearch";
    search.placeholder = T("chSearchPh");
    var hideLab = sEl("label", "challab");
    var hideInp = document.createElement("input");
    hideInp.type = "checkbox";
    hideLab.appendChild(hideInp);
    hideLab.appendChild(document.createTextNode(T("chHide")));
    var expandBtn = document.createElement("button");
    expandBtn.type = "button";
    expandBtn.className = "chexpand";
    expandBtn.textContent = T("chExpand");
    var countEl = sEl("span", "hint chcount");
    tools.appendChild(search);
    tools.appendChild(hideLab);
    tools.appendChild(expandBtn);
    tools.appendChild(countEl);
    return {
      bar: tools, search: search, hideInp: hideInp,
      expandBtn: expandBtn, countEl: countEl,
    };
  }

  // Expand/collapse all <details> of the tree; the button label follows.
  function toggleChExpand(tree, expandBtn) {
    var dets = tree.querySelectorAll("details");
    var anyClosed = false;
    for (var k = 0; k < dets.length; k++) if (!dets[k].open) anyClosed = true;
    for (var k2 = 0; k2 < dets.length; k2++) dets[k2].open = anyClosed;
    expandBtn.textContent = anyClosed ? T("chCollapse") : T("chExpand");
  }

  // One challenge row: name, slot №, state input (u8 @ 3963+i), tier pair,
  // progress label + input (i32 @ 4475+4i), goal label. Returns the row,
  // the change record and the widgets wireChRow() needs.
  function chBuildRow(i, nm) {
    var stOff = 3963 + i;
    var prOff = 4475 + 4 * i;
    var row = sEl("div", "chrow");

    var nameEl = sEl("span", "chname mono");
    nameEl.textContent = nm;
    nameEl.title = T("chNameTitle", { n: i });

    var slotEl = sEl("span", "chslot mono");
    slotEl.textContent = "#" + i;
    slotEl.title = T("chSlotTitle");

    var stInp = document.createElement("input");
    stInp.type = "number";
    stInp.min = 0; stInp.max = 255;
    stInp.className = "chst";
    stInp.title = T("chStateTitle");

    var prLab = sEl("span", "chprlab");
    prLab.textContent = T("chProgress");
    var prInp = document.createElement("input");
    prInp.type = "number";
    prInp.className = "chpr";
    prInp.title = T("chProgTitle");

    // Tier thresholds for the slot (js/chtargets.js). The name is checked
    // against names[i] so that if the enum order changes, thresholds are
    // not applied to the wrong slots.
    var ths = (CT && CT.names[i] === nm) ? (CT.tiers[i] || []) : [];
    var tierMax = ths.length;
    // "current / max" pair right of the state field: gray at state 0
    // (challenge not started), green at state > max (completed),
    // otherwise blue (in progress).
    var tierLab = sEl("span", "chhint chtier");
    tierLab.title = tierMax ? T("chTierTitle") : T("chTierTitleUnknown");
    var goalLab = sEl("span", "chhint chgoal");
    goalLab.title = T("chGoalTitle");

    stInp.value = S.sdGetU8(app.ps, stOff);
    prInp.value = S.sdGetI32(app.ps, prOff);

    row.appendChild(nameEl);
    row.appendChild(slotEl);
    row.appendChild(stInp);
    row.appendChild(tierLab);
    row.appendChild(prLab);
    row.appendChild(prInp);
    row.appendChild(goalLab);

    var rec = {
      row: row, name: nm.toLowerCase(), stOff: stOff, prOff: prOff,
      origSt: S.sdGetU8(app.ps, stOff), origPr: S.sdGetI32(app.ps, prOff),
    };
    return {
      row: row, rec: rec, stInp: stInp, prInp: prInp,
      tierLab: tierLab, goalLab: goalLab, ths: ths, tierMax: tierMax,
    };
  }

  // Row visuals for a state value:
  // "current / max" pair right of the state field + color status — state 0:
  // gray (challenge not started), state > max: green (completed), otherwise
  // blue (in progress); "/ X" right of the progress — threshold of the
  // current tier (N−1 completed → ths[N−1]), after all tiers — the last one.
  function chRefreshState(rec, tierLab, goalLab, ths, tierMax, st) {
    tierLab.textContent = tierMax ? (st + " / " + tierMax) : String(st);
    tierLab.classList.remove("chtier0", "chtierprog", "chtierdone");
    tierLab.classList.add(st === 0 ? "chtier0" :
      (tierMax && st > tierMax) ? "chtierdone" : "chtierprog");
    rec.row.classList.toggle("idle", st === 0);
    rec.row.classList.toggle("done", tierMax > 0 && st > tierMax);
    if (!tierMax) {
      goalLab.textContent = "";
      return;
    }
    var dn = Math.min(Math.max(0, st - 1), tierMax);
    goalLab.textContent = "/ " + ths[Math.min(dn, tierMax - 1)];
  }

  // State/progress change handlers for one row; onEdit — re-run the tree
  // filter (applyChFilter).
  function wireChRow(b, onEdit) {
    var rec = b.rec;
    function refreshChanged() {
      rec.row.classList.toggle("changed",
        S.sdGetU8(app.ps, rec.stOff) !== rec.origSt ||
        S.sdGetI32(app.ps, rec.prOff) !== rec.origPr);
    }
    b.stInp.addEventListener("change", function () {
      var v = parseInt(b.stInp.value, 10);
      if (isNaN(v)) v = 0;
      v = Math.max(0, Math.min(255, v));
      b.stInp.value = v;
      structEdit(rec.stOff, 1, function () { S.sdSetU8(app.ps, rec.stOff, v); });
      chRefreshState(rec, b.tierLab, b.goalLab, b.ths, b.tierMax, v);
      refreshChanged();
      onEdit();
    });
    b.prInp.addEventListener("change", function () {
      var v = parseInt(b.prInp.value, 10);
      if (isNaN(v)) v = 0;
      b.prInp.value = v;
      structEdit(rec.prOff, 4, function () { S.sdSetI32(app.ps, rec.prOff, v); });
      refreshChanged();
      onEdit();
    });
    var st0 = parseInt(b.stInp.value, 10) || 0;
    chRefreshState(rec, b.tierLab, b.goalLab, b.ths, b.tierMax, st0);
  }

  function renderChallenges(host) {
    var box = sSection(T("secCh"));
    var names = DM.enums[3].names;

    var tb = chBuildToolbar();
    var tree = sEl("div", "chtree");
    box.appendChild(tb.bar);
    box.appendChild(tree);
    tb.expandBtn.addEventListener("click", function () {
      toggleChExpand(tree, tb.expandBtn);
    });

    // Tree skeleton: parents → categories, flat groups on top level.
    var built = CG.buildGroups(names);
    var cls = built.cls;
    var wkey = built.wkey;

    var topNodes = [];
    var catNodes = {};
    for (var p = 0; p < CG.parents.length; p++) {
      var pd = CG.parents[p];
      var pnode = mkChNode("sclass chgroup chparent", gname(pd.id), null, tree, "chparentbody");
      topNodes.push(pnode);
      for (var c = 0; c < pd.cats.length; c++) {
        var gid = pd.cats[c];
        catNodes[gid] = mkChNode("sclass chgroup", gname(gid), pnode, tree);
      }
    }
    var flatNodes = {};
    for (var f = 0; f < CG.flat.length; f++) {
      var fid = CG.flat[f];
      flatNodes[fid] = mkChNode("sclass chgroup", gname(fid), null, tree);
      topNodes.push(flatNodes[fid]);
    }

    var rows = [];
    var wpnNodes = {}; // gid + "/" + weapon key → weapon subcategory node
    for (var i = 0; i < names.length; i++) {
      var nm = names[i];
      if (!nm) continue; // slot 480 — empty name (reserved)
      var b = chBuildRow(i, nm);
      var target;
      if (wkey[i]) {
        var kk = cls[i] + "/" + wkey[i];
        target = wpnNodes[kk];
        if (!target) {
          target = mkChNode("sclass chgroup chweapon",
            CG.weaponName[wkey[i]] || wkey[i], catNodes[cls[i]], tree);
          wpnNodes[kk] = target;
        }
      } else {
        target = catNodes[cls[i]] || flatNodes[cls[i]];
      }
      target.body.appendChild(b.row);
      target.rows.push(b.rec);
      rows.push(b.rec);
      wireChRow(b, applyChFilter);
    }
    for (var tn = 0; tn < topNodes.length; tn++) calcChTotal(topNodes[tn]);

    // Search / "hide not started": row visibility + per-node counters.
    function applyChFilter() {
      var q = tb.search.value.trim().toLowerCase();
      var hide = tb.hideInp.checked;
      var shown = 0;
      for (var k = 0; k < rows.length; k++) {
        var r = rows[k];
        var vis = true;
        if (q) vis = r.name.indexOf(q) >= 0;
        if (vis && hide) {
          var st = S.sdGetU8(app.ps, r.stOff);
          var pr = S.sdGetI32(app.ps, r.prOff);
          vis = (st !== 0 || pr !== 0);
        }
        r.row.style.display = vis ? "" : "none";
        if (vis) shown++;
      }
      for (var n = 0; n < topNodes.length; n++) recChNode(topNodes[n]);
      tb.countEl.textContent = T("chShownOf", { shown: shown, total: rows.length });
    }
    tb.search.addEventListener("input", applyChFilter);
    tb.hideInp.addEventListener("change", applyChFilter);
    applyChFilter();

    host.appendChild(box);
  }

  function renderCards(host) {
    var box = sSection(T("secCards"));
    var g = sGrid(box);
    enumSelect(g, T("lblCardIcon"), 8, 6523, 2);
    enumSelect(g, T("lblCardTitle"), 9, 6525, 2);
    enumSelect(g, T("lblCardNameplate"), 10, 6527, 2);
    host.appendChild(box);
  }

  function renderKillstreaks(host) {
    var box = sSection(T("secKs"));
    var g = sGrid(box);
    for (var k = 0; k < 3; k++) {
      enumSelect(g, T("lblKillstreakN", { n: k }), 6, 6529 + 2 * k, 2);
    }
    host.appendChild(box);
  }

  // Skills — a separate block on the read-only Additional Stats tab:
  // u16[16] with the "gametypes" enum; zeros in every available profile,
  // semantics unclear — likely unused in-game.
  function renderSkills(host) {
    var box = sSection(T("secSkills"));
    var g = sGrid(box);
    for (var s = 0; s < 16; s++) {
      enumSelect(g, T("lblSkillN", { n: s }), 12, 6535 + 2 * s, 2);
    }
    host.appendChild(box);
  }

  // Bitmask fieldset: `bits` checkboxes (bit labels from the enum when
  // enumIdx is given, otherwise "bit N"), "mark all"/"clear" buttons.
  // Writes go through the byte SD view; only the significant bytes are
  // touched (the allocation reserve is left as is).
  function bitFieldBlock(parent, title, off, bits, enumIdx, note) {
    var fs = sEl("fieldset", "sfield");
    var leg = document.createElement("legend");
    leg.textContent = title;
    fs.appendChild(leg);
    if (note) {
      var p = sEl("p", "note");
      p.textContent = note;
      fs.appendChild(p);
    }
    var tools = sEl("div", "stools");
    var grid = sEl("div", "bitgrid");
    fs.appendChild(tools);
    fs.appendChild(grid);
    var names = enumIdx != null ? DM.enums[enumIdx].names : null;
    var boxes = [];
    var byteLen = Math.ceil(bits / 8);
    for (var b = 0; b < bits; b++) {
      var lab = document.createElement("label");
      lab.className = "bit";
      var inp = document.createElement("input");
      inp.type = "checkbox";
      inp.disabled = roCtx;
      inp.checked = S.sdGetBit(app.ps, off, b) === 1;
      lab.appendChild(inp);
      var t = document.createElement("span");
      t.textContent = names ? (b + ". " + (names[b] != null ? names[b] : "#" + b)) : T("bitN", { n: b });
      lab.appendChild(t);
      grid.appendChild(lab);
      boxes.push(inp);
      (function (bb, ii) {
        ii.addEventListener("change", function () {
          structEdit(off, byteLen, function () { S.sdSetBit(app.ps, off, bb, ii.checked ? 1 : 0); });
        });
      })(b, inp);
    }
    function setAll(v) {
      structEdit(off, byteLen, function () {
        for (var b2 = 0; b2 < bits; b2++) S.sdSetBit(app.ps, off, b2, v);
      });
      for (var i = 0; i < boxes.length; i++) boxes[i].checked = !!v;
    }
    var bAll = document.createElement("button");
    bAll.type = "button"; bAll.className = "btn mini"; bAll.textContent = T("markAll");
    bAll.addEventListener("click", function () { setAll(1); });
    var bNone = document.createElement("button");
    bNone.type = "button"; bNone.className = "btn mini"; bNone.textContent = T("clearAll");
    bNone.addEventListener("click", function () { setAll(0); });
    if (!roCtx) {
      tools.appendChild(bAll);
      tools.appendChild(bNone);
    }
    parent.appendChild(fs);
  }

  // Read-only hex dump of raw bytes — for fields with unknown semantics.
  function rawHexBlock(parent, title, off, len, note) {
    var fs = sEl("fieldset", "sfield");
    var leg = document.createElement("legend");
    leg.textContent = title;
    fs.appendChild(leg);
    if (note) {
      var p = sEl("p", "note");
      p.textContent = note;
      fs.appendChild(p);
    }
    var grid = sEl("div", "hexgrid");
    fs.appendChild(grid);
    for (var i = 0; i < len; i++) {
      var cell = sEl("div", "hex-cell");
      var lab = sEl("span", "idx");
      lab.textContent = off + i;
      var val = sEl("span", "hexval");
      val.textContent = hex(S.sdGetU8(app.ps, off + i), 2);
      cell.appendChild(lab);
      cell.appendChild(val);
      grid.appendChild(cell);
    }
    parent.appendChild(fs);
  }

  function renderIconsTitles(host) {
    var box = sSection(T("secUnlocks"));
    bitFieldBlock(box, T("lblIconUnlocked"), 6823, 354, 8, T("noteIconUnlocked"));
    bitFieldBlock(box, T("lblTitleUnlocked"), 6951, 693, 9);
    bitFieldBlock(box, T("lblKsUnlocked"), 7079, 26, 6);
    host.appendChild(box);
  }

  // ---- additional stats pane -------------------------------------------------
  // Technical / undocumented data: the round summary, the last-match «new»
  // flags, the unused skills and the raw anomalous fields. Rendered lazily
  // on the first switch to the tab (same pattern as the dictionary pane).
  var additionalRendered = false;
  function renderAdditional() {
    if (additionalRendered) return;
    roCtx = true; // the whole Additional Stats tab is viewing-only
    var roundHost = $("roundPane");
    var host = $("additionalPane");
    roundHost.innerHTML = "";
    host.innerHTML = "";
    if (!DM) { roCtx = false; return; }
    renderRoundStruct(roundHost);
    renderNewFlags(host);
    renderSkills(host); // after the «new» flags: start offset 6535 > 2308
    additionalRendered = true;
    roCtx = false;
  }

  // Last-match «new» flags: BOOL masks the game sets for content unlocked
  // during the last match. Offsets/bits — mp/playerdata.def v161 (see
  // docs/format.md §8.2). camoNew/attachmentNew are shown read-only:
  // anomalous descriptors, semantics unknown.
  function renderNewFlags(host) {
    var box = sSection(T("secNewFlags"));
    bitFieldBlock(box, T("lblWpnNew"), 2308, 84, 1);
    bitFieldBlock(box, T("lblPerkNew"), 2964, 97, 5);
    bitFieldBlock(box, T("lblFeatNew"), 2980, 28, 0);
    bitFieldBlock(box, T("lblChTierNew"), 2984, 100, null, T("noteChTierNew"));
    bitFieldBlock(box, T("lblKsNew"), 2997, 26, 6);
    bitFieldBlock(box, T("lblIconNew"), 6567, 354, 8);
    bitFieldBlock(box, T("lblTitleNew"), 6695, 693, 9);
    rawHexBlock(box, T("lblCamoNew"), 2324, 256, T("noteCamoNew"));
    rawHexBlock(box, T("lblAttachNew"), 2580, 384, T("noteAttachNew"));
    host.appendChild(box);
  }

  function renderStructs() {
    if (structsRendered) return;
    var host = $("structsPane");
    if (!host) return;
    host.innerHTML = "";
    if (!DM) {
      host.innerHTML = '<p class="note">' + T("noMeta") + "</p>";
      structsRendered = true;
      return;
    }
    // Main pane: the five gameplay blocks. The round summary lives on the
    // Additional Stats pane (see renderAdditional).
    renderClasses(host);
    renderChallenges(host);
    renderCards(host);
    renderKillstreaks(host);
    renderIconsTitles(host);
    structsRendered = true;
  }

  // ---- status ------------------------------------------------------------
  function countChanges() {
    var n = 0;
    for (var i = 0; i < app.ps.intStats.length; i++) if (app.ps.intStats[i] !== app.origInt[i]) n++;
    for (var j = 0; j < app.ps.byteStats.length; j++) if (app.ps.byteStats[j] !== app.origBin[j]) n++;
    return n;
  }
  function updateStatus() {
    var n = countChanges();
    app.changedCount = n;
    var st = $("status");
    if (n === 0) { st.textContent = T("statusNone"); st.className = "status"; }
    else { st.textContent = T("statusChanged", { n: n }); st.className = "status ok"; }
  }

  // ---- build + save ------------------------------------------------------
  function buildFile() {
    var payload = S.rebuildPayload(app.ps);          // recomputes CRC32
    var digest = H.customHash(S.STATS_HASH, payload);
    return S.encode(payload, digest);
  }

  function save() {
    var bytes;
    try {
      bytes = buildFile();
    } catch (e) {
      alert(T("alertEncrypt", { msg: e.message }));
      return;
    }
    // verify: re-decode and confirm integrity
    var chk = S.decode(bytes);
    var payload = S.rebuildPayload(app.ps);
    var okDigest = chk.digestMatches;
    var okCrc = S.computeChecksum(chk.payload) === S.parsePayload(chk.payload).checksum;
    if (!okDigest || !okCrc) {
      if (!confirm(T("confirmIntegrity", { digest: okDigest, crc: okCrc }))) return;
    }
    var blob = new Blob([bytes], { type: "application/octet-stream" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = app.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    var st = $("status");
    st.textContent = T("statusDownloaded", { n: bytes.length });
    st.className = "status ok";
  }

  function reset() {
    if (!app.originalBytes) return;
    loadBytes(app.originalBytes.slice(), app.fileName);
  }

  // ---- language switch ---------------------------------------------------------
  // The static markup is re-rendered by the i18n module itself; here — the
  // dynamic panes are re-rendered (data does not change, only labels do).
  // UI state (open <details>, search filters) is preserved.
  function reRenderForLang() {
    if (!app.ps) return; // no file loaded — static markup already updated
    // remember UI state before the re-render (all collapsible panes)
    var panesSel = "#structsPane details, #roundPane details, #additionalPane details";
    var openStates = [];
    var dets = document.querySelectorAll(panesSel);
    for (var i = 0; i < dets.length; i++) openStates.push(dets[i].open);
    var chSearchEl = document.querySelector("#structsPane .chsearch");
    var chSearchVal = chSearchEl ? chSearchEl.value : "";
    var chHideEl = document.querySelector("#structsPane .challab input");
    var chHideVal = chHideEl ? chHideEl.checked : false;

    dictRendered = false;
    structsRendered = false;
    additionalRendered = false;
    $("dictPane").innerHTML = "";
    $("structsPane").innerHTML = "";
    $("roundPane").innerHTML = "";
    $("additionalPane").innerHTML = "";
    renderSummary();
    renderIntGrid();
    renderStructs();
    renderAdditional();
    refreshAccLabels();
    if (app.activeTab === "dict") renderDict();
    updateStatus();

    // restore block expansion and filters
    var dets2 = document.querySelectorAll(panesSel);
    for (var j = 0; j < dets2.length; j++) {
      if (openStates[j] !== undefined) dets2[j].open = openStates[j];
    }
    var chSearch2 = document.querySelector("#structsPane .chsearch");
    if (chSearch2 && chSearchVal) {
      chSearch2.value = chSearchVal;
      chSearch2.dispatchEvent(new Event("input"));
    }
    var chHide2 = document.querySelector("#structsPane .challab input");
    if (chHide2 && chHideVal) {
      chHide2.checked = true;
      chHide2.dispatchEvent(new Event("change"));
    }
    // "expand/collapse all" button label — per the challenge tree state
    var expBtn = document.querySelector("#structsPane .chexpand");
    var chTree = document.querySelector("#structsPane .chtree");
    if (expBtn && chTree) {
      var chDets = chTree.querySelectorAll("details");
      var anyClosed = false;
      for (var q = 0; q < chDets.length; q++) if (!chDets[q].open) anyClosed = true;
      expBtn.textContent = anyClosed ? T("chExpand") : T("chCollapse");
    }
  }

  // ---- wiring ------------------------------------------------------------
  function wire() {
    drop.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function (e) {
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
    });
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("hover"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("hover"); });
    });
    drop.addEventListener("drop", function (e) {
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    // accolade grids (awards / bests)
    wireAccGrid("awards");
    wireAccGrid("bests");

    // delegated input for the named-stats grid (always int32)
    $("intGrid").addEventListener("input", function (e) {
      var t = e.target;
      if (t.tagName !== "INPUT") return;
      var idx = Number(t.dataset.idx);
      var nv = parseInt(t.value, 10);
      if (isNaN(nv)) nv = 0;
      app.ps.intStats[idx - 2000] = nv;
      markChanged(idx);
      updateStatus();
    });

    // tabs
    var tabs = $("tabs");
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var tab = b.dataset.tab;
      app.activeTab = tab;
      Array.prototype.forEach.call(tabs.children, function (x) { x.classList.toggle("active", x === b); });
      Array.prototype.forEach.call(document.querySelectorAll(".tabpane"), function (p) {
        p.classList.toggle("active", p.dataset.pane === tab);
      });
      if (tab === "dict") renderDict();
      if (tab === "additional") renderAdditional();
    });

    $("saveBtn").addEventListener("click", save);
    $("resetBtn").addEventListener("click", reset);

    // language change — re-render the dynamic panes
    if (I18N) I18N.onChange(reRenderForLang);
  }

  document.addEventListener("DOMContentLoaded", wire);
})();
