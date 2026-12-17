// IW4x custom-hash - REFERENCE / SOURCE OF TRUTH (raw algorithm).
//
// The per-block transform below was extracted verbatim from iw4x.exe
// (function body 0x14007D2D0..0x14007D823): PROG is the exact instruction
// sequence as tuples, and the interpreter below runs it over a 32-bit
// register file + word memory that mirrors the native stack frame. Every
// digest this module produces matches the real game's profile headers.
//
// This file is NOT loaded by the app (index.html does not include it).
// Its roles:
//   - frozen reference: tests/verify.js cross-checks the readable port
//     iw4x-hash.js against it (block transforms, digests, framing);
//   - audit trail: PROG entries can be diffed 1:1 against the disassembly.
// Do not edit: any change must be re-verified against the native binary.
//
// Operand encoding (PROG entries are [op, ...operands]):
//   number         -> register index 0..15
//   ["i", imm]     -> immediate
//   ["m", base, d] -> memory [base + d]  (base = register index; 4 = rsp)
//   rol/ror take the rotate count as the third element directly (immediate).
//
// The readable, commented port lives in iw4x-hash.js (loaded by the app).

"use strict";

  var IV = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  var PROG = [["mov",5,["m",4,32]],["mov",1,10],["not",1],["mov",0,11],["and",0,10],["and",1,3],["or",1,0],["mov",0,10],["add",1,["m",4,0]],["add",1,7],["rol",1,3],["and",0,1],["mov",2,1],["not",2],["and",2,11],["or",2,0],["add",2,["m",4,4]],["add",2,3],["rol",2,7],["mov",8,2],["mov",0,2],["and",0,1],["not",8],["and",8,10],["or",8,0],["mov",0,2],["add",8,["m",4,8]],["add",8,11],["rol",8,11],["and",0,8],["mov",9,8],["not",9],["and",9,1],["or",9,0],["mov",0,8],["add",9,["m",4,12]],["add",9,10],["ror",9,13],["and",0,9],["mov",10,9],["not",10],["and",10,2],["or",10,0],["mov",0,9],["add",10,["m",4,16]],["add",10,1],["rol",10,3],["and",0,10],["mov",1,10],["not",1],["and",1,8],["or",1,0],["add",1,["m",4,20]],["add",1,2],["rol",1,7],["mov",2,1],["mov",0,1],["and",0,10],["not",2],["and",2,9],["or",2,0],["mov",0,1],["add",2,["m",4,24]],["add",2,8],["rol",2,11],["and",0,2],["mov",8,2],["not",8],["and",8,10],["or",8,0],["mov",0,2],["add",8,["m",4,28]],["add",8,9],["ror",8,13],["and",0,8],["mov",9,8],["not",9],["and",9,1],["or",9,0],["add",9,5],["add",9,10],["mov",13,["m",4,36]],["mov",0,8],["mov",14,["m",4,40]],["mov",7,["m",4,48]],["mov",15,["m",4,52]],["mov",6,["m",4,56]],["mov",12,["m",4,60]],["rol",9,3],["and",0,9],["mov",10,9],["not",10],["and",10,2],["or",10,0],["add",10,13],["add",10,1],["rol",10,7],["mov",1,10],["mov",0,10],["and",0,9],["not",1],["and",1,8],["or",1,0],["mov",0,10],["add",1,14],["add",1,2],["rol",1,11],["and",0,1],["mov",3,1],["not",3],["and",3,9],["or",3,0],["mov",0,1],["add",3,["m",4,44]],["add",3,8],["ror",3,13],["and",0,3],["mov",2,3],["not",2],["and",2,10],["or",2,0],["mov",0,3],["add",2,7],["add",2,9],["rol",2,3],["and",0,2],["mov",9,2],["not",9],["and",9,1],["or",9,0],["lea",8,["m",2,1518500249]],["add",9,15],["add",9,10],["rol",9,7],["mov",10,9],["mov",0,9],["and",0,2],["not",10],["and",10,3],["or",10,0],["mov",0,9],["add",10,6],["add",10,1],["rol",10,11],["and",0,10],["mov",11,10],["not",11],["mov",1,10],["and",11,2],["or",11,0],["mov",0,10],["add",11,12],["add",11,3],["ror",11,13],["or",1,11],["and",0,11],["and",1,9],["mov",2,11],["or",1,0],["add",1,["m",4,0]],["add",8,1],["rol",8,3],["or",2,8],["mov",1,11],["and",1,8],["mov",0,2],["and",0,10],["or",0,1],["add",0,["i",1518500249]],["add",0,["m",4,16]],["add",9,0],["rol",9,5],["and",2,9],["or",2,1],["add",2,["i",1518500249]],["add",2,5],["add",10,2],["rol",10,9],["mov",1,10],["mov",0,10],["or",1,8],["and",0,8],["and",1,9],["or",1,0],["mov",0,10],["add",1,["i",1518500249]],["add",1,7],["add",11,1],["mov",1,10],["rol",11,13],["or",1,11],["and",0,11],["and",1,9],["mov",2,11],["or",1,0],["add",1,["i",1518500249]],["add",1,["m",4,4]],["add",8,1],["mov",1,11],["rol",8,3],["and",1,8],["or",2,8],["mov",0,2],["and",0,10],["or",0,1],["add",0,["i",1518500249]],["add",0,["m",4,20]],["add",9,0],["rol",9,5],["and",2,9],["or",2,1],["add",2,["i",1518500249]],["add",2,13],["add",10,2],["rol",10,9],["mov",1,10],["mov",0,10],["or",1,8],["and",0,8],["and",1,9],["or",1,0],["mov",0,10],["add",1,["i",1518500249]],["add",1,15],["add",11,1],["mov",1,10],["rol",11,13],["or",1,11],["and",0,11],["and",1,9],["mov",2,11],["or",1,0],["add",1,["i",1518500249]],["add",1,["m",4,8]],["add",8,1],["mov",1,11],["rol",8,3],["or",2,8],["and",1,8],["mov",0,2],["and",0,10],["or",0,1],["add",0,["i",1518500249]],["add",0,["m",4,24]],["lea",3,["m",11,1518500249]],["add",9,0],["lea",11,["m",8,1518500249]],["rol",9,5],["and",2,9],["or",2,1],["add",2,["i",1518500249]],["add",2,14],["add",10,2],["rol",10,9],["mov",1,10],["mov",0,10],["and",0,8],["or",1,8],["and",1,9],["lea",8,["m",9,1518500249]],["or",1,0],["mov",0,10],["add",1,6],["add",3,1],["mov",1,10],["rol",3,13],["and",0,3],["or",1,3],["and",1,9],["mov",2,3],["or",1,0],["lea",9,["m",10,1518500249]],["add",1,["m",4,12]],["add",11,1],["mov",1,3],["rol",11,3],["or",2,11],["and",1,11],["mov",0,2],["and",0,10],["or",0,1],["add",0,["m",4,28]],["add",8,0],["rol",8,5],["and",2,8],["or",2,1],["add",2,["m",4,44]],["add",9,2],["lea",2,["m",11,1859775393]],["rol",9,9],["mov",10,9],["mov",0,9],["and",0,11],["or",10,11],["and",10,8],["or",10,0],["mov",0,8],["xor",0,9],["add",10,["i",1518500249]],["add",10,12],["add",10,3],["rol",10,13],["xor",0,10],["add",0,["m",4,0]],["add",2,0],["mov",0,9],["xor",0,10],["rol",2,3],["xor",0,2],["add",0,["i",1859775393]],["add",0,5],["add",8,0],["rol",8,9],["mov",0,8],["mov",1,8],["xor",0,10],["xor",0,2],["add",0,["i",1859775393]],["add",0,["m",4,16]],["add",9,0],["rol",9,11],["xor",1,9],["mov",0,1],["xor",0,2],["add",0,["i",1859775393]],["lea",11,["m",2,1859775393]],["add",0,7],["lea",2,["m",8,1859775393]],["add",10,0],["lea",8,["m",9,1859775393]],["rol",10,15],["mov",0,9],["xor",0,10],["xor",1,10],["add",1,["m",4,8]],["add",11,1],["rol",11,3],["lea",9,["m",10,1859775393]],["xor",0,11],["add",0,14],["add",2,0],["rol",2,9],["mov",0,2],["mov",1,2],["xor",0,10],["lea",10,["m",11,1859775393]],["xor",0,11],["add",0,["m",4,24]],["add",8,0],["rol",8,11],["xor",1,8],["mov",0,1],["xor",0,11],["lea",11,["m",2,1859775393]],["add",0,6],["lea",3,["m",8,1859775393]],["add",9,0],["mov",0,8],["rol",9,15],["xor",0,9],["xor",1,9],["add",1,["m",4,4]],["add",10,1],["rol",10,3],["xor",0,10],["add",0,13],["add",11,0],["rol",11,9],["lea",2,["m",10,1859775393]],["mov",0,11],["mov",1,11],["xor",0,9],["xor",0,10],["add",0,["m",4,20]],["add",3,0],["rol",3,11],["xor",1,3],["mov",8,3],["mov",0,1],["xor",0,10],["mov",10,["m",4,128]],["add",0,["i",1859775393]],["add",0,15],["add",9,0],["rol",9,15],["xor",8,9],["xor",1,9],["add",1,["m",4,12]],["add",2,1],["lea",1,["m",3,1859775393]],["rol",2,3],["xor",8,2],["add",8,["i",1859775393]],["add",8,["m",4,44]],["add",8,11],["rol",8,9],["mov",0,8],["xor",0,9],["xor",0,2],["add",0,["m",4,28]],["add",1,0],["mov",0,["m",4,144]],["rol",1,11],["add",0,2],["mov",["m",10,0],0],["add",["m",10,8],1],["add",12,["i",1859775393]],["mov",3,["m",4,136]],["mov",0,8],["xor",0,1],["xor",0,2],["add",0,12],["add",0,9],["rol",0,15],["add",["m",10,4],0],["add",["m",10,12],8],["add",4,["i",64]]];

  // Memory layout (word indices into a Uint32Array):
  //   rsp base 0x20000 -> words 0x8000.. ; message M[0..15] at 0x8000+i
  //   [rsp+0x80]=0x8020 output pointer ; [rsp+0x90]=0x8024 saved A
  //   state/output buffer at 0x10000 -> words 0x4000..0x4003
  var RSP = 0x20000, STATE = 0x10000;
  var MW = RSP >>> 2;      // message word base (0x8000)
  var SW = STATE >>> 2;    // state word base   (0x4000)

  function rol(x, n) { n &= 31; return n ? ((x << n) | (x >>> (32 - n))) : x; }
  function ror(x, n) { n &= 31; return n ? ((x >>> n) | (x << (32 - n))) : x; }

  function transformBlock(block, stateIn) {
    var v = new Uint32Array(16);
    var mem = new Uint32Array(0x9000);
    // load message words
    for (var i = 0; i < 16; i++) {
      mem[MW + i] = (block[i*4]) | (block[i*4+1] << 8) | (block[i*4+2] << 16) | (block[i*4+3] << 24);
    }
    // init output/state buffer with incoming state
    mem[SW] = stateIn[0]; mem[SW+1] = stateIn[1]; mem[SW+2] = stateIn[2]; mem[SW+3] = stateIn[3];
    // prologue-equivalent register setup
    v[7] = stateIn[0];   // edi = A
    v[10] = stateIn[1];  // r10d = B
    v[11] = stateIn[2];  // r11d = C
    v[3] = stateIn[3];   // ebx = D
    v[4] = RSP;          // rsp
    mem[(RSP + 0x90) >>> 2] = stateIn[0];       // saved A
    mem[(RSP + 0x88) >>> 2] = 0;                 // saved rbx slot
    mem[(RSP + 0x80) >>> 2] = STATE;             // output pointer (low word)

    function get(o) {
      if (typeof o === "number") return v[o];
      if (o[0] === "i") return o[1] >>> 0;
      // memory
      var addr = (o[1] >= 0 ? v[o[1]] : 0) + o[2];
      return mem[addr >>> 2];
    }
    function set(o, val) {
      if (typeof o === "number") { v[o] = val >>> 0; return; }
      var addr = (o[1] >= 0 ? v[o[1]] : 0) + o[2];
      mem[addr >>> 2] = val >>> 0;
    }

    for (var p = 0; p < PROG.length; p++) {
      var ins = PROG[p], op = ins[0];
      if (op === "nop") continue;
      if (op === "mov") { set(ins[1], get(ins[2])); }
      else if (op === "add") { set(ins[1], (get(ins[1]) + get(ins[2])) >>> 0); }
      else if (op === "and") { set(ins[1], get(ins[1]) & get(ins[2])); }
      else if (op === "or")  { set(ins[1], get(ins[1]) | get(ins[2])); }
      else if (op === "xor") { set(ins[1], get(ins[1]) ^ get(ins[2])); }
      else if (op === "sub") { set(ins[1], (get(ins[1]) - get(ins[2])) >>> 0); }
      else if (op === "not") { set(ins[1], ~get(ins[1])); }
      else if (op === "rol") { set(ins[1], rol(get(ins[1]), ins[2])); }
      else if (op === "ror") { set(ins[1], ror(get(ins[1]), ins[2])); }
      else if (op === "lea") {
        // lea dst, [base + disp] -> dst = base + disp (address arithmetic, no mem access)
        var d = ins[1], s = ins[2];
        var val = (s[0] === "m") ? ((s[1] >= 0 ? v[s[1]] : 0) + s[2]) : (s[0] === "i" ? s[1] : v[s]);
        set(d, val >>> 0);
      }
      else { throw new Error("unhandled op: " + op); }
    }

    return [mem[SW], mem[SW+1], mem[SW+2], mem[SW+3]];
  }

  // MD5-style framing: message = seed(LE u32) || data, then padding + LE length.
  function customHash(seed, data) {
    var msg = new Uint8Array(4 + data.length);
    msg[0] = seed & 0xff; msg[1] = (seed >>> 8) & 0xff;
    msg[2] = (seed >>> 16) & 0xff; msg[3] = (seed >>> 24) & 0xff;
    msg.set(data, 4);
    var bitLen = msg.length * 8;
    // pad: 0x80 + zeros until len%64==56, then 8-byte LE bit length
    var padLen = ((56 - (msg.length + 1)) % 64 + 64) % 64;
    var total = msg.length + 1 + padLen + 8;
    var buf = new Uint8Array(total);
    buf.set(msg, 0);
    buf[msg.length] = 0x80;
    // write bitLen as 64-bit LE (low 32 bits; high assume 0 for <2^32 bits)
    var lo = bitLen >>> 0;
    var off = total - 8;
    buf[off] = lo & 0xff; buf[off+1] = (lo >>> 8) & 0xff;
    buf[off+2] = (lo >>> 16) & 0xff; buf[off+3] = (lo >>> 24) & 0xff;
    // (high 4 bytes stay 0; payload < 2^32 bits)
    var state = IV.slice();
    for (var i = 0; i < total; i += 64) {
      state = transformBlock(buf.subarray(i, i + 64), state);
    }
    var out = new Uint8Array(16);
    var dv = new DataView(out.buffer);
    dv.setUint32(0, state[0], true); dv.setUint32(4, state[1], true);
    dv.setUint32(8, state[2], true); dv.setUint32(12, state[3], true);
    return out;
  }

module.exports = { transformBlock: transformBlock, customHash: customHash, IV: IV, PROG: PROG };
