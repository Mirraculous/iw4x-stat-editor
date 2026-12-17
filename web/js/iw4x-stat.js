// IW4x profile (.stat) codec — reverse-engineered from iw4x.exe; the primary implementation.
//
// File layout (8208 bytes):  [0:16] header digest (encrypted)  +  [16:8208] payload (encrypted).
// Cipher: two-layer XXTEA variant (8 rounds each, delta 0x9E3779B9). The mod forces
// constant key material, so decoding needs no per-user secret.
//
// Depends on IW4X_HASH (./iw4x-hash.js) for the custom integrity hash.
"use strict";
globalThis.IW4X_STAT = (function () {
  var IW4X_HASH = (typeof module !== "undefined" && module.exports)
    ? require("./iw4x-hash.js")
    : globalThis.IW4X_HASH;

  // ---- constants ---------------------------------------------------------
  var DELTA = 0x9E3779B9 >>> 0;
  var STATS_ID = 0x0110000100001337n;      // forced SteamID (BigInt: 64-bit)
  var STATS_HASH = 0xFC30D07E;             // forced filename hash (seed)
  var KF = [0x93A48AB4, 0x0122C9DF, 0xAB76D29F, 0x20087DBE];       // whole-file key
  var K_CONST = [0x1083AA92, 0x2901FF99, 0x20AFBB11, 0xB29B337F];  // header XOR key

  var HEADER_WORDS = 4, PAYLOAD_WORDS = 2048;
  var TOTAL_WORDS = HEADER_WORDS + PAYLOAD_WORDS;
  var HEADER_SIZE = HEADER_WORDS * 4;      // 16
  var PAYLOAD_SIZE = PAYLOAD_WORDS * 4;    // 8192
  var FILE_SIZE = HEADER_SIZE + PAYLOAD_SIZE; // 8208
  var ROUNDS = 8;

  var BINARY_COUNT = 2000, DATA_COUNT = 1547, DATA_OFF = 4 + BINARY_COUNT; // 2004
  var STAT_EXPERIENCE = 2014, STAT_PRESTIGE = 2016;

  // ---- CRC32 (IEEE / zlib polynomial) ------------------------------------
  // The payload's leading u32 is CRC32 over payload[4:] (the 8188 bytes of
  // binary+data stats). Verified byte-exact against real profiles.
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = (CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8)) >>> 0;
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  // CRC32 over everything after the 4-byte checksum word.
  function computeChecksum(payload) {
    return crc32(payload.subarray(4));
  }

  // ---- TEA passes ---------------------------------------------------------
  // One decryption (SUB) pass. `>>>` (logical) shifts keep words unsigned.
  function passSub(v, key, s) {
    var n = v.length;
    var e = (s >>> 2) & 3;
    var y = v[0];
    for (var q = n - 1; q > 0; q--) {
      var z = v[q - 1];
      var idx = (q & 3) ^ e;
      var p1 = ((y << 2) ^ (z >>> 5));
      var p2 = ((y >>> 3) ^ (z << 4));
      var b = ((z ^ key[idx]) + (s ^ y)) >>> 0;
      v[q] = (v[q] - ((((p1 + p2) >>> 0) ^ b))) >>> 0;
      y = v[q];
    }
    var z2 = v[n - 1];
    var p1t = ((y << 2) ^ (z2 >>> 5));
    var p2t = ((y >>> 3) ^ (z2 << 4));
    var bt = ((z2 ^ key[e]) + (s ^ y)) >>> 0;
    v[0] = (v[0] - ((((p1t + p2t) >>> 0) ^ bt))) >>> 0;
    return v;
  }

  // One encryption (ADD) pass. Tail uses key[((n-1)&3)^e] (asymmetric vs SUB).
  function passAdd(v, key, s) {
    var n = v.length;
    var e = (s >>> 2) & 3;
    var y = v[n - 1];
    for (var p = 0; p < n - 1; p++) {
      var z = v[p + 1];
      var idx = (p & 3) ^ e;
      var p1 = ((z << 2) ^ (y >>> 5));
      var p2 = ((z >>> 3) ^ (y << 4));
      var b = ((y ^ key[idx]) + (s ^ z)) >>> 0;
      v[p] = (v[p] + ((((p1 + p2) >>> 0) ^ b))) >>> 0;
      y = v[p];
    }
    var z0 = v[0];
    var idxT = ((n - 1) & 3) ^ e;
    var p1t = ((z0 << 2) ^ (y >>> 5));
    var p2t = ((z0 >>> 3) ^ (y << 4));
    var bt = ((y ^ key[idxT]) + (s ^ z0)) >>> 0;
    v[n - 1] = (v[n - 1] + ((((p1t + p2t) >>> 0) ^ bt))) >>> 0;
    return v;
  }

  function teaDecrypt(words, key, rounds) {
    rounds = rounds || ROUNDS;
    var v = words.slice();
    var s = (DELTA * rounds) >>> 0;
    for (var i = 0; i < rounds; i++) {
      v = passSub(v, key, s);
      s = (s - DELTA) >>> 0;
    }
    return v;
  }

  function teaEncrypt(words, key, rounds) {
    rounds = rounds || ROUNDS;
    var v = words.slice();
    var s = 0;
    for (var i = 0; i < rounds; i++) {
      s = (s + DELTA) >>> 0;
      v = passAdd(v, key, s);
    }
    return v;
  }

  // Header digest <-> payload key (XOR involution). Only low 64 bits mix with SteamID.
  function mixHeader(h, steamid) {
    steamid = steamid || STATS_ID;
    var m = [
      (h[0] ^ K_CONST[0]) >>> 0, (h[1] ^ K_CONST[1]) >>> 0,
      (h[2] ^ K_CONST[2]) >>> 0, (h[3] ^ K_CONST[3]) >>> 0,
    ];
    var lo = (BigInt(m[0] >>> 0) | (BigInt(m[1] >>> 0) << 32n)) ^ steamid;
    m[0] = Number(lo & 0xFFFFFFFFn) >>> 0;
    m[1] = Number((lo >> 32n) & 0xFFFFFFFFn) >>> 0;
    return m;
  }

  // ---- bytes <-> u32 words (little-endian) --------------------------------
  function bytesToWords(u8) {
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var w = new Uint32Array(u8.byteLength >>> 2);
    for (var i = 0; i < w.length; i++) w[i] = dv.getUint32(i * 4, true);
    return w;
  }
  function wordsToBytes(words) {
    var u8 = new Uint8Array(words.length * 4);
    var dv = new DataView(u8.buffer);
    for (var i = 0; i < words.length; i++) dv.setUint32(i * 4, words[i] >>> 0, true);
    return u8;
  }

  // ---- file-level decode / encode ----------------------------------------
  function decode(data, steamid) {
    if (data.length !== FILE_SIZE)
      throw new Error("expected " + FILE_SIZE + " bytes, got " + data.length);
    var all = bytesToWords(data);                 // Uint32Array(2052)
    var dec = teaDecrypt(Array.from(all), KF);    // plain JS array
    var h = dec.slice(0, HEADER_WORDS);
    var pMid = dec.slice(HEADER_WORDS);
    var m = mixHeader(h, steamid);
    var pPlain = teaDecrypt(pMid, m);
    var payload = wordsToBytes(pPlain);
    // integrity: digest must equal custom_hash(payload, seed)
    var digest = IW4X_HASH.customHash(STATS_HASH, payload);
    var headerBytes = wordsToBytes(h);
    var matches = true;
    for (var i = 0; i < 16; i++) if (digest[i] !== headerBytes[i]) { matches = false; break; }
    return { headerWords: h, headerBytes: headerBytes, payload: payload, digestMatches: matches };
  }

  function encode(payload, digest, steamid) {
    if (payload.length !== PAYLOAD_SIZE) throw new Error("payload must be " + PAYLOAD_SIZE + " bytes");
    if (digest.length !== HEADER_SIZE) throw new Error("digest must be " + HEADER_SIZE + " bytes");
    var h = Array.from(bytesToWords(digest));
    var m = mixHeader(h, steamid);
    var pPlain = Array.from(bytesToWords(payload));
    var pMid = teaEncrypt(pPlain, m);
    var words = h.concat(pMid);
    var filew = teaEncrypt(words, KF);
    return wordsToBytes(filew);
  }

  // ---- payload structure (lossless) --------------------------------------
  function parsePayload(payload) {
    if (payload.length !== PAYLOAD_SIZE) throw new Error("payload must be " + PAYLOAD_SIZE + " bytes");
    var dv = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
    var checksum = dv.getUint32(0, true);
    var version = dv.getInt32(4, true);
    var byteStats = [];
    for (var i = 0; i < BINARY_COUNT; i++) byteStats.push(payload[4 + i]);
    var intStats = [];
    for (var j = 0; j < DATA_COUNT; j++) intStats.push(dv.getInt32(DATA_OFF + 4 * j, true));
    var iExp = STAT_EXPERIENCE - 2000, iPrest = STAT_PRESTIGE - 2000;
    return {
      checksum: checksum,
      version: version,
      body: payload.subarray(8),
      byteStats: byteStats,
      intStats: intStats,
      experience: intStats.length > iExp ? intStats[iExp] : null,
      prestige: intStats.length > iPrest ? intStats[iPrest] : null,
    };
  }

  // ---- byte-level SD view ---------------------------------------------------
  // Structured-data offsets (relative to payload[4:], i.e. the 8188-byte SD
  // buffer) mapped onto the parsePayload model: offset < 2000 lives in
  // byteStats, offset >= 2000 inside the int32 array (little-endian bytes).
  // The struct/list editor uses these accessors so arbitrary — even
  // unaligned or bit-level — fields can be edited losslessly.
  var SD_SIZE = BINARY_COUNT + DATA_COUNT * 4; // 8188

  function sdCheck(off) {
    if (!(off >= 0 && off < SD_SIZE)) throw new Error("SD offset out of range: " + off);
  }
  function sdGetU8(ps, off) {
    sdCheck(off);
    if (off < BINARY_COUNT) return ps.byteStats[off] & 0xff;
    var k = off - BINARY_COUNT;
    return (ps.intStats[k >> 2] >>> ((k & 3) * 8)) & 0xff;
  }
  function sdSetU8(ps, off, v) {
    sdCheck(off);
    v = v & 0xff;
    if (off < BINARY_COUNT) { ps.byteStats[off] = v; return; }
    var k = off - BINARY_COUNT, b = (k & 3) * 8;
    var w = ps.intStats[k >> 2] >>> 0;
    w = (w & ~(0xff << b)) | (v << b);
    ps.intStats[k >> 2] = w | 0;
  }
  function sdGetU16(ps, off) {
    return sdGetU8(ps, off) | (sdGetU8(ps, off + 1) << 8);
  }
  function sdSetU16(ps, off, v) {
    sdSetU8(ps, off, v & 0xff);
    sdSetU8(ps, off + 1, (v >>> 8) & 0xff);
  }
  function sdGetI32(ps, off) {
    return (sdGetU8(ps, off) | (sdGetU8(ps, off + 1) << 8) |
      (sdGetU8(ps, off + 2) << 16) | (sdGetU8(ps, off + 3) << 24)) | 0;
  }
  function sdSetI32(ps, off, v) {
    v = v | 0;
    for (var i = 0; i < 4; i++) sdSetU8(ps, off + i, (v >>> (i * 8)) & 0xff);
  }
  // Bit index is relative to `off` (0..7 within that byte).
  function sdGetBit(ps, off, bit) {
    return (sdGetU8(ps, off + (bit >> 3)) >>> (bit & 7)) & 1;
  }
  function sdSetBit(ps, off, bit, v) {
    var b = off + (bit >> 3);
    var cur = sdGetU8(ps, b);
    if (v) cur |= 1 << (bit & 7); else cur &= ~(1 << (bit & 7));
    sdSetU8(ps, b, cur);
  }

  function rebuildPayload(ps) {
    if (ps.byteStats.length !== BINARY_COUNT) throw new Error("byteStats must have 2000 entries");
    if (ps.intStats.length !== DATA_COUNT) throw new Error("intStats must have 1547 entries");
    var out = new Uint8Array(PAYLOAD_SIZE);
    var dv = new DataView(out.buffer);
    // binary[0:4] carries the version word, so it is written via byteStats.
    for (var i = 0; i < BINARY_COUNT; i++) out[4 + i] = ps.byteStats[i] & 0xff;
    for (var j = 0; j < DATA_COUNT; j++) dv.setInt32(DATA_OFF + 4 * j, ps.intStats[j] | 0, true);
    // The leading u32 is always recomputed as CRC32(payload[4:]).
    dv.setUint32(0, computeChecksum(out), true);
    return out;
  }

  return {
    DELTA: DELTA, STATS_ID: STATS_ID, STATS_HASH: STATS_HASH,
    KF: KF, K_CONST: K_CONST,
    HEADER_SIZE: HEADER_SIZE, PAYLOAD_SIZE: PAYLOAD_SIZE, FILE_SIZE: FILE_SIZE,
    BINARY_COUNT: BINARY_COUNT, DATA_COUNT: DATA_COUNT,
    teaDecrypt: teaDecrypt, teaEncrypt: teaEncrypt, mixHeader: mixHeader,
    decode: decode, encode: encode,
    parsePayload: parsePayload, rebuildPayload: rebuildPayload,
    SD_SIZE: SD_SIZE,
    sdGetU8: sdGetU8, sdSetU8: sdSetU8,
    sdGetU16: sdGetU16, sdSetU16: sdSetU16,
    sdGetI32: sdGetI32, sdSetI32: sdSetI32,
    sdGetBit: sdGetBit, sdSetBit: sdSetBit,
    bytesToWords: bytesToWords, wordsToBytes: wordsToBytes,
    crc32: crc32, computeChecksum: computeChecksum,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = globalThis.IW4X_STAT;
