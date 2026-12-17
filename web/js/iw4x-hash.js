// IW4x custom-hash - readable JS port of the block transform.
//
// The digest that marks an IW4x profile is a custom MD5-framed hash whose
// per-block transform was extracted verbatim from iw4x.exe (function body
// 0x14007D2D0..0x14007D823). That raw instruction sequence is the source of
// truth: it lives in iw4x-hash-prog.js as a PROG tuple array plus a small
// interpreter (not loaded by the app; tests/verify.js cross-checks against
// it). This file is a straight-line translation of that program: one JS
// statement per PROG instruction, in the same order, so the two can be
// audited 1:1.
//
// Conventions (mirroring the reference):
//   r0..r15  the native GPR file; at entry A->r7 (edi), B->r10, C->r11,
//            D->r3 (ebx); all others start 0.
//   m0..m15  message words (the native [rsp+0..60] frame slots).
//   s0..s3   running state h[0..3] (the output buffer); r10 points at it
//            from the marked instruction on.
//   A/B/C/D  the four state inputs (kept for the epilogue's saved-A read).
//   lea dst,[base+disp] is pure address arithmetic - no memory access.
//
//   Why >>> 0 on every write: JS bitwise operators (& | ^ <<) return signed
//   int32 (a value with bit 31 set would come out negative), while the
//   native algorithm is pure u32; >>> 0 renormalizes to uint32. Every
//   register/state write does this, mirroring the reference's set(), so
//   all variables are u32 at all times.
//
// Algorithm shape - 3 phases x 16 steps (48 total); every step consumes one
// message word and applies one rotation:
//   phase 1 (instructions 0..153): rotate schedule 3,7,11,13 (MD5), no
//            round constant. Steps 1-16 form a multiplexer cascade over the
//            seed sequence t[-3]=A, t[-2]=D, t[-1]=C, t[0]=B:
//              t[k] = rot_s( ((~t[k-1] & t[k-3]) | (t[k-2] & t[k-1]))
//                            + m[k-1] + t[k-4], s_k )
//            message words m0..m15 in order. Step 14 pre-computes t13+K2 via
//            lea; the side term is consumed at the phase boundary.
//   phase 2 (instructions 154..301): rotate schedule 3,5,9,13; round constant
//            K2 = 0x5a827999 (SHA-1 round-2 constant) added every step;
//            message order 0,4,8,12,1,5,9,13,2,6,10,14,3,7,11,15.
//   phase 3 (instructions 302..416): rotate schedule 3,9,11,15 (SHA-1);
//            constant K3 = 0x6ed9eba1; and/or multiplexers give way to xor
//            parity chains; message order 0,8,4,12,2,10,6,14,1,9,5,13,
//            3,11,7,15 (the final step adds K3 to m15 first).
//
// The transform folds its deltas into the running state s0..s3 (MD5-style
// chaining): customHash feeds each block's output state into the next.
//
// Verified in tests/verify.js: golden vector, real-profile digests, and a
// 1:1 cross-check against iw4x-hash-prog.js on fixture + random blocks.
"use strict";
globalThis.IW4X_HASH = (function () {
  var IV = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];

  // Both helpers return u32 (see the >>> 0 note in the file header).
  function rol(x, n) { n &= 31; return n ? (((x << n) | (x >>> (32 - n))) >>> 0) : (x >>> 0); }
  function ror(x, n) { n &= 31; return n ? (((x >>> n) | (x << (32 - n))) >>> 0) : (x >>> 0); }

  // Transform one 64-byte block; stateIn = the running state h[0..3].
  // Returns the new state: each word = the input word + the delta computed here.
  function transformBlock(block, stateIn) {
    // Message words M[0..15], little-endian (the native frame keeps them at
    // [rsp+0..60]; the rsp base is folded away - every [rsp+off] read below
    // becomes mN or a named slot).
    var m0 = (block[0] | (block[1] << 8) | (block[2] << 16) | (block[3] << 24)) >>> 0;
    var m1 = (block[4] | (block[5] << 8) | (block[6] << 16) | (block[7] << 24)) >>> 0;
    var m2 = (block[8] | (block[9] << 8) | (block[10] << 16) | (block[11] << 24)) >>> 0;
    var m3 = (block[12] | (block[13] << 8) | (block[14] << 16) | (block[15] << 24)) >>> 0;
    var m4 = (block[16] | (block[17] << 8) | (block[18] << 16) | (block[19] << 24)) >>> 0;
    var m5 = (block[20] | (block[21] << 8) | (block[22] << 16) | (block[23] << 24)) >>> 0;
    var m6 = (block[24] | (block[25] << 8) | (block[26] << 16) | (block[27] << 24)) >>> 0;
    var m7 = (block[28] | (block[29] << 8) | (block[30] << 16) | (block[31] << 24)) >>> 0;
    var m8 = (block[32] | (block[33] << 8) | (block[34] << 16) | (block[35] << 24)) >>> 0;
    var m9 = (block[36] | (block[37] << 8) | (block[38] << 16) | (block[39] << 24)) >>> 0;
    var m10 = (block[40] | (block[41] << 8) | (block[42] << 16) | (block[43] << 24)) >>> 0;
    var m11 = (block[44] | (block[45] << 8) | (block[46] << 16) | (block[47] << 24)) >>> 0;
    var m12 = (block[48] | (block[49] << 8) | (block[50] << 16) | (block[51] << 24)) >>> 0;
    var m13 = (block[52] | (block[53] << 8) | (block[54] << 16) | (block[55] << 24)) >>> 0;
    var m14 = (block[56] | (block[57] << 8) | (block[58] << 16) | (block[59] << 24)) >>> 0;
    var m15 = (block[60] | (block[61] << 8) | (block[62] << 16) | (block[63] << 24)) >>> 0;
    // Native prologue: A->r7 (edi), B->r10, C->r11, D->r3 (ebx); the state
    // buffer is seeded with the incoming state; all other registers start 0.
    var A = stateIn[0], B = stateIn[1], C = stateIn[2], D = stateIn[3];
    var s0 = A, s1 = B, s2 = C, s3 = D;
    var r0 = 0, r1 = 0, r2 = 0, r3 = D, r5 = 0, r6 = 0, r7 = A,
        r8 = 0, r9 = 0, r10 = B, r11 = C, r12 = 0, r13 = 0, r14 = 0, r15 = 0;

    r5 = m8;   // hoisted message load
    // ---- phase 1: 16 steps, rotates 3,7,11,13 (MD5 schedule), no constant.
    // Steps 1-16: multiplexer cascade t[k] = rot((~t[k-1] & t[k-3]) |
    // (t[k-2] & t[k-1]) + m[k-1] + t[k-4], s) over the seed sequence
    // t[-3]=A, t[-2]=D, t[-1]=C, t[0]=B; message words m0..m15 in order.
    r1 = r10;
    r1 = (~r1) >>> 0;
    r0 = r11;
    r0 = (r0 & r10) >>> 0;
    r1 = (r1 & r3) >>> 0;
    r1 = (r1 | r0) >>> 0;
    r0 = r10;
    r1 = (r1 + m0) >>> 0;
    r1 = (r1 + r7) >>> 0;
    r1 = rol(r1, 3);
    r0 = (r0 & r1) >>> 0;
    r2 = r1;
    r2 = (~r2) >>> 0;
    r2 = (r2 & r11) >>> 0;
    r2 = (r2 | r0) >>> 0;
    r2 = (r2 + m1) >>> 0;
    r2 = (r2 + r3) >>> 0;
    r2 = rol(r2, 7);
    r8 = r2;
    r0 = r2;
    r0 = (r0 & r1) >>> 0;
    r8 = (~r8) >>> 0;
    r8 = (r8 & r10) >>> 0;
    r8 = (r8 | r0) >>> 0;
    r0 = r2;
    r8 = (r8 + m2) >>> 0;
    r8 = (r8 + r11) >>> 0;
    r8 = rol(r8, 11);
    r0 = (r0 & r8) >>> 0;
    r9 = r8;
    r9 = (~r9) >>> 0;
    r9 = (r9 & r1) >>> 0;
    r9 = (r9 | r0) >>> 0;
    r0 = r8;
    r9 = (r9 + m3) >>> 0;
    r9 = (r9 + r10) >>> 0;
    r9 = ror(r9, 13);
    r0 = (r0 & r9) >>> 0;
    r10 = r9;
    r10 = (~r10) >>> 0;
    r10 = (r10 & r2) >>> 0;
    r10 = (r10 | r0) >>> 0;
    r0 = r9;
    r10 = (r10 + m4) >>> 0;
    r10 = (r10 + r1) >>> 0;
    r10 = rol(r10, 3);
    r0 = (r0 & r10) >>> 0;
    r1 = r10;
    r1 = (~r1) >>> 0;
    r1 = (r1 & r8) >>> 0;
    r1 = (r1 | r0) >>> 0;
    r1 = (r1 + m5) >>> 0;
    r1 = (r1 + r2) >>> 0;
    r1 = rol(r1, 7);
    r2 = r1;
    r0 = r1;
    r0 = (r0 & r10) >>> 0;
    r2 = (~r2) >>> 0;
    r2 = (r2 & r9) >>> 0;
    r2 = (r2 | r0) >>> 0;
    r0 = r1;
    r2 = (r2 + m6) >>> 0;
    r2 = (r2 + r8) >>> 0;
    r2 = rol(r2, 11);
    r0 = (r0 & r2) >>> 0;
    r8 = r2;
    r8 = (~r8) >>> 0;
    r8 = (r8 & r10) >>> 0;
    r8 = (r8 | r0) >>> 0;
    r0 = r2;
    r8 = (r8 + m7) >>> 0;
    r8 = (r8 + r9) >>> 0;
    r8 = ror(r8, 13);
    r0 = (r0 & r8) >>> 0;
    r9 = r8;
    r9 = (~r9) >>> 0;
    r9 = (r9 & r1) >>> 0;
    r9 = (r9 | r0) >>> 0;
    r9 = (r9 + r5) >>> 0;
    r9 = (r9 + r10) >>> 0;
    // hoisted message loads (the compiler pre-fetched m9..m15 into registers)
    r13 = m9;
    r0 = r8;
    r14 = m10;
    r7 = m12;
    r15 = m13;
    r6 = m14;
    r12 = m15;
    r9 = rol(r9, 3);
    r0 = (r0 & r9) >>> 0;
    r10 = r9;
    r10 = (~r10) >>> 0;
    r10 = (r10 & r2) >>> 0;
    r10 = (r10 | r0) >>> 0;
    r10 = (r10 + r13) >>> 0;
    r10 = (r10 + r1) >>> 0;
    r10 = rol(r10, 7);
    r1 = r10;
    r0 = r10;
    r0 = (r0 & r9) >>> 0;
    r1 = (~r1) >>> 0;
    r1 = (r1 & r8) >>> 0;
    r1 = (r1 | r0) >>> 0;
    r0 = r10;
    r1 = (r1 + r14) >>> 0;
    r1 = (r1 + r2) >>> 0;
    r1 = rol(r1, 11);
    r0 = (r0 & r1) >>> 0;
    r3 = r1;
    r3 = (~r3) >>> 0;
    r3 = (r3 & r9) >>> 0;
    r3 = (r3 | r0) >>> 0;
    r0 = r1;
    r3 = (r3 + m11) >>> 0;
    r3 = (r3 + r8) >>> 0;
    r3 = ror(r3, 13);
    r0 = (r0 & r3) >>> 0;
    r2 = r3;
    r2 = (~r2) >>> 0;
    r2 = (r2 & r10) >>> 0;
    r2 = (r2 | r0) >>> 0;
    r0 = r3;
    r2 = (r2 + r7) >>> 0;
    r2 = (r2 + r9) >>> 0;
    r2 = rol(r2, 3);
    r0 = (r0 & r2) >>> 0;
    r9 = r2;
    r9 = (~r9) >>> 0;
    r9 = (r9 & r1) >>> 0;
    r9 = (r9 | r0) >>> 0;
    r8 = (r2 + 0x5a827999) >>> 0;   // lea = address arithmetic only; K2 pre-computed here (t13 + K2)
    r9 = (r9 + r15) >>> 0;
    r9 = (r9 + r10) >>> 0;
    r9 = rol(r9, 7);
    r10 = r9;
    r0 = r9;
    r0 = (r0 & r2) >>> 0;
    r10 = (~r10) >>> 0;
    r10 = (r10 & r3) >>> 0;
    r10 = (r10 | r0) >>> 0;
    r0 = r9;
    r10 = (r10 + r6) >>> 0;
    r10 = (r10 + r1) >>> 0;
    r10 = rol(r10, 11);
    r0 = (r0 & r10) >>> 0;
    r11 = r10;
    r11 = (~r11) >>> 0;
    r1 = r10;
    r11 = (r11 & r2) >>> 0;
    r11 = (r11 | r0) >>> 0;
    r0 = r10;
    r11 = (r11 + r12) >>> 0;
    r11 = (r11 + r3) >>> 0;
    r11 = ror(r11, 13);
    // ---- phase 2: 16 steps, rotates 3,5,9,13; round constant
    // K2 = 0x5a827999 (SHA-1 round-2 constant) added every step; message
    // order 0,4,8,12,1,5,9,13,2,6,10,14,3,7,11,15 ----
    r1 = (r1 | r11) >>> 0;
    r0 = (r0 & r11) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r2 = r11;
    r1 = (r1 | r0) >>> 0;
    r1 = (r1 + m0) >>> 0;
    r8 = (r8 + r1) >>> 0;
    r8 = rol(r8, 3);
    r2 = (r2 | r8) >>> 0;
    r1 = r11;
    r1 = (r1 & r8) >>> 0;
    r0 = r2;
    r0 = (r0 & r10) >>> 0;
    r0 = (r0 | r1) >>> 0;
    r0 = (r0 + 0x5a827999) >>> 0;
    r0 = (r0 + m4) >>> 0;
    r9 = (r9 + r0) >>> 0;
    r9 = rol(r9, 5);
    r2 = (r2 & r9) >>> 0;
    r2 = (r2 | r1) >>> 0;
    r2 = (r2 + 0x5a827999) >>> 0;
    r2 = (r2 + r5) >>> 0;
    r10 = (r10 + r2) >>> 0;
    r10 = rol(r10, 9);
    r1 = r10;
    r0 = r10;
    r1 = (r1 | r8) >>> 0;
    r0 = (r0 & r8) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r1 = (r1 | r0) >>> 0;
    r0 = r10;
    r1 = (r1 + 0x5a827999) >>> 0;
    r1 = (r1 + r7) >>> 0;
    r11 = (r11 + r1) >>> 0;
    r1 = r10;
    r11 = rol(r11, 13);
    r1 = (r1 | r11) >>> 0;
    r0 = (r0 & r11) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r2 = r11;
    r1 = (r1 | r0) >>> 0;
    r1 = (r1 + 0x5a827999) >>> 0;
    r1 = (r1 + m1) >>> 0;
    r8 = (r8 + r1) >>> 0;
    r1 = r11;
    r8 = rol(r8, 3);
    r1 = (r1 & r8) >>> 0;
    r2 = (r2 | r8) >>> 0;
    r0 = r2;
    r0 = (r0 & r10) >>> 0;
    r0 = (r0 | r1) >>> 0;
    r0 = (r0 + 0x5a827999) >>> 0;
    r0 = (r0 + m5) >>> 0;
    r9 = (r9 + r0) >>> 0;
    r9 = rol(r9, 5);
    r2 = (r2 & r9) >>> 0;
    r2 = (r2 | r1) >>> 0;
    r2 = (r2 + 0x5a827999) >>> 0;
    r2 = (r2 + r13) >>> 0;
    r10 = (r10 + r2) >>> 0;
    r10 = rol(r10, 9);
    r1 = r10;
    r0 = r10;
    r1 = (r1 | r8) >>> 0;
    r0 = (r0 & r8) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r1 = (r1 | r0) >>> 0;
    r0 = r10;
    r1 = (r1 + 0x5a827999) >>> 0;
    r1 = (r1 + r15) >>> 0;
    r11 = (r11 + r1) >>> 0;
    r1 = r10;
    r11 = rol(r11, 13);
    r1 = (r1 | r11) >>> 0;
    r0 = (r0 & r11) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r2 = r11;
    r1 = (r1 | r0) >>> 0;
    r1 = (r1 + 0x5a827999) >>> 0;
    r1 = (r1 + m2) >>> 0;
    r8 = (r8 + r1) >>> 0;
    r1 = r11;
    r8 = rol(r8, 3);
    r2 = (r2 | r8) >>> 0;
    r1 = (r1 & r8) >>> 0;
    r0 = r2;
    r0 = (r0 & r10) >>> 0;
    r0 = (r0 | r1) >>> 0;
    r0 = (r0 + 0x5a827999) >>> 0;
    r0 = (r0 + m6) >>> 0;
    r3 = (r11 + 0x5a827999) >>> 0;
    r9 = (r9 + r0) >>> 0;
    r11 = (r8 + 0x5a827999) >>> 0;
    r9 = rol(r9, 5);
    r2 = (r2 & r9) >>> 0;
    r2 = (r2 | r1) >>> 0;
    r2 = (r2 + 0x5a827999) >>> 0;
    r2 = (r2 + r14) >>> 0;
    r10 = (r10 + r2) >>> 0;
    r10 = rol(r10, 9);
    r1 = r10;
    r0 = r10;
    r0 = (r0 & r8) >>> 0;
    r1 = (r1 | r8) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r8 = (r9 + 0x5a827999) >>> 0;
    r1 = (r1 | r0) >>> 0;
    r0 = r10;
    r1 = (r1 + r6) >>> 0;
    r3 = (r3 + r1) >>> 0;
    r1 = r10;
    r3 = rol(r3, 13);
    r0 = (r0 & r3) >>> 0;
    r1 = (r1 | r3) >>> 0;
    r1 = (r1 & r9) >>> 0;
    r2 = r3;
    r1 = (r1 | r0) >>> 0;
    r9 = (r10 + 0x5a827999) >>> 0;
    r1 = (r1 + m3) >>> 0;
    r11 = (r11 + r1) >>> 0;
    r1 = r3;
    r11 = rol(r11, 3);
    r2 = (r2 | r11) >>> 0;
    r1 = (r1 & r11) >>> 0;
    r0 = r2;
    r0 = (r0 & r10) >>> 0;
    r0 = (r0 | r1) >>> 0;
    r0 = (r0 + m7) >>> 0;
    r8 = (r8 + r0) >>> 0;
    r8 = rol(r8, 5);
    r2 = (r2 & r8) >>> 0;
    r2 = (r2 | r1) >>> 0;
    r2 = (r2 + m11) >>> 0;
    r9 = (r9 + r2) >>> 0;
    r2 = (r11 + 0x6ed9eba1) >>> 0;   // lea; K3 pre-computed here early
    r9 = rol(r9, 9);
    r10 = r9;
    r0 = r9;
    r0 = (r0 & r11) >>> 0;
    r10 = (r10 | r11) >>> 0;
    r10 = (r10 & r8) >>> 0;
    r10 = (r10 | r0) >>> 0;
    r0 = r8;
    r0 = (r0 ^ r9) >>> 0;
    r10 = (r10 + 0x5a827999) >>> 0;
    r10 = (r10 + r12) >>> 0;
    r10 = (r10 + r3) >>> 0;
    r10 = rol(r10, 13);
    // ---- phase 3: 16 steps, rotates 3,9,11,15 (SHA-1 schedule); constant
    // K3 = 0x6ed9eba1; xor parity chains replace the and/or multiplexers;
    // message order 0,8,4,12,2,10,6,14,1,9,5,13,3,11,7,15 ----
    r0 = (r0 ^ r10) >>> 0;
    r0 = (r0 + m0) >>> 0;
    r2 = (r2 + r0) >>> 0;
    r0 = r9;
    r0 = (r0 ^ r10) >>> 0;
    r2 = rol(r2, 3);
    r0 = (r0 ^ r2) >>> 0;
    r0 = (r0 + 0x6ed9eba1) >>> 0;
    r0 = (r0 + r5) >>> 0;
    r8 = (r8 + r0) >>> 0;
    r8 = rol(r8, 9);
    r0 = r8;
    r1 = r8;
    r0 = (r0 ^ r10) >>> 0;
    r0 = (r0 ^ r2) >>> 0;
    r0 = (r0 + 0x6ed9eba1) >>> 0;
    r0 = (r0 + m4) >>> 0;
    r9 = (r9 + r0) >>> 0;
    r9 = rol(r9, 11);
    r1 = (r1 ^ r9) >>> 0;
    r0 = r1;
    r0 = (r0 ^ r2) >>> 0;
    r0 = (r0 + 0x6ed9eba1) >>> 0;
    r11 = (r2 + 0x6ed9eba1) >>> 0;
    r0 = (r0 + r7) >>> 0;
    r2 = (r8 + 0x6ed9eba1) >>> 0;
    r10 = (r10 + r0) >>> 0;
    r8 = (r9 + 0x6ed9eba1) >>> 0;
    r10 = rol(r10, 15);
    r0 = r9;
    r0 = (r0 ^ r10) >>> 0;
    r1 = (r1 ^ r10) >>> 0;
    r1 = (r1 + m2) >>> 0;
    r11 = (r11 + r1) >>> 0;
    r11 = rol(r11, 3);
    r9 = (r10 + 0x6ed9eba1) >>> 0;
    r0 = (r0 ^ r11) >>> 0;
    r0 = (r0 + r14) >>> 0;
    r2 = (r2 + r0) >>> 0;
    r2 = rol(r2, 9);
    r0 = r2;
    r1 = r2;
    r0 = (r0 ^ r10) >>> 0;
    r10 = (r11 + 0x6ed9eba1) >>> 0;
    r0 = (r0 ^ r11) >>> 0;
    r0 = (r0 + m6) >>> 0;
    r8 = (r8 + r0) >>> 0;
    r8 = rol(r8, 11);
    r1 = (r1 ^ r8) >>> 0;
    r0 = r1;
    r0 = (r0 ^ r11) >>> 0;
    r11 = (r2 + 0x6ed9eba1) >>> 0;
    r0 = (r0 + r6) >>> 0;
    r3 = (r8 + 0x6ed9eba1) >>> 0;
    r9 = (r9 + r0) >>> 0;
    r0 = r8;
    r9 = rol(r9, 15);
    r0 = (r0 ^ r9) >>> 0;
    r1 = (r1 ^ r9) >>> 0;
    r1 = (r1 + m1) >>> 0;
    r10 = (r10 + r1) >>> 0;
    r10 = rol(r10, 3);
    r0 = (r0 ^ r10) >>> 0;
    r0 = (r0 + r13) >>> 0;
    r11 = (r11 + r0) >>> 0;
    r11 = rol(r11, 9);
    r2 = (r10 + 0x6ed9eba1) >>> 0;
    r0 = r11;
    r1 = r11;
    r0 = (r0 ^ r9) >>> 0;
    r0 = (r0 ^ r10) >>> 0;
    r0 = (r0 + m5) >>> 0;
    r3 = (r3 + r0) >>> 0;
    r3 = rol(r3, 11);
    r1 = (r1 ^ r3) >>> 0;
    r8 = r3;
    r0 = r1;
    r0 = (r0 ^ r10) >>> 0;
    r10 = 0x10000;   // out-pointer slot [rsp+0x80]: state-buffer address (STATE)
    r0 = (r0 + 0x6ed9eba1) >>> 0;
    r0 = (r0 + r15) >>> 0;
    r9 = (r9 + r0) >>> 0;
    r9 = rol(r9, 15);
    r8 = (r8 ^ r9) >>> 0;
    r1 = (r1 ^ r9) >>> 0;
    r1 = (r1 + m3) >>> 0;
    r2 = (r2 + r1) >>> 0;
    r1 = (r3 + 0x6ed9eba1) >>> 0;
    r2 = rol(r2, 3);
    r8 = (r8 ^ r2) >>> 0;
    r8 = (r8 + 0x6ed9eba1) >>> 0;
    r8 = (r8 + m11) >>> 0;
    r8 = (r8 + r11) >>> 0;
    r8 = rol(r8, 9);
    r0 = r8;
    r0 = (r0 ^ r9) >>> 0;
    r0 = (r0 ^ r2) >>> 0;
    r0 = (r0 + m7) >>> 0;
    r1 = (r1 + r0) >>> 0;
    // ---- final: fold the deltas into the running state (MD5-style chaining)
    r0 = A;   // saved-A slot [rsp+0x90]: written once in the prologue
    r1 = rol(r1, 11);
    r0 = (r0 + r2) >>> 0;
    s0 = r0;   // h0 := A + r2
    s2 = (s2 + r1) >>> 0;   // h2 += r1
    r12 = (r12 + 0x6ed9eba1) >>> 0;
    r3 = 0;   // rbx spill slot [rsp+0x88]: zeroed in the prologue
    r0 = r8;
    r0 = (r0 ^ r1) >>> 0;
    r0 = (r0 ^ r2) >>> 0;
    r0 = (r0 + r12) >>> 0;
    r0 = (r0 + r9) >>> 0;
    r0 = rol(r0, 15);
    s1 = (s1 + r0) >>> 0;   // h1 += r0
    s3 = (s3 + r8) >>> 0;   // h3 += r8
    // (native tail: rsp += 64 - the caller's block-loop counter; no effect here)

    return [s0, s1, s2, s3];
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

  return { transformBlock: transformBlock, customHash: customHash, IV: IV };
})();
if (typeof module !== "undefined" && module.exports) module.exports = globalThis.IW4X_HASH;
