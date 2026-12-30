/*
 * 网易云音乐去广告（首页推荐流原生广告卡片、开屏广告加密空响应）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var hasBodyBytes = !!($response && $response.bodyBytes);
  var bodyBytes = $response && ($response.bodyBytes || ($response.body instanceof Uint8Array ? $response.body : null));
  if (!bodyBytes || bodyBytes.length < 16 || (bodyBytes.length & 15) !== 0) {
    return $done({});
  }

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeBanner = arg.remove_promo !== false;

  // --- Minimal AES-128-ECB (key: "e82ckenh8dichen8") ---
  var SBOX = new Uint8Array([
    99,124,119,123,242,107,111,197,48,1,103,43,254,215,171,118,202,130,201,125,250,89,71,240,173,212,162,175,156,164,114,192,
    183,253,147,38,54,63,247,204,52,165,229,241,113,216,49,21,4,199,35,195,24,150,5,154,7,18,128,226,235,39,178,117,
    9,131,44,26,27,110,90,160,82,59,214,179,41,227,47,132,83,209,0,237,32,252,177,91,106,203,190,57,74,76,88,207,
    208,239,170,251,67,77,51,133,69,249,2,127,80,60,159,168,81,163,64,143,146,157,56,245,188,182,218,33,16,255,243,210,
    205,12,19,236,95,151,68,23,196,167,126,61,100,93,25,115,96,129,79,220,34,42,144,136,70,238,184,20,222,94,11,219,
    224,50,58,10,73,6,36,92,194,211,172,98,145,149,228,121,231,200,55,109,141,213,78,169,108,86,244,234,101,122,174,8,
    186,120,37,46,28,166,180,198,232,221,116,31,75,189,139,138,112,62,181,102,72,3,246,14,97,53,87,185,134,193,29,158,
    225,248,152,17,105,217,142,148,155,30,135,233,206,85,40,223,140,161,137,13,191,230,66,104,65,153,45,15,176,84,187,22
  ]);
  var INV_SBOX = new Uint8Array(256);
  for (var si = 0; si < 256; si++) INV_SBOX[SBOX[si]] = si;
  var RCON = [0,1,2,4,8,16,32,64,128,27,54];

  function xtime(a) { return ((a << 1) ^ ((a & 128) ? 27 : 0)) & 255; }
  function mul(a, b) {
    var r = 0;
    for (var i = 0; i < 8; i++) {
      if (b & 1) r ^= a;
      a = xtime(a);
      b >>= 1;
    }
    return r;
  }

  var KEY = [101,56,50,99,107,101,110,104,56,100,105,99,104,101,110,56]; // "e82ckenh8dichen8"
  var RK = new Uint8Array(176);
  for (var ki = 0; ki < 16; ki++) RK[ki] = KEY[ki];
  for (var i = 16, r = 1; i < 176; i += 4) {
    var t0 = RK[i-4], t1 = RK[i-3], t2 = RK[i-2], t3 = RK[i-1];
    if ((i & 15) === 0) {
      var tt = t0;
      t0 = SBOX[t1] ^ RCON[r++];
      t1 = SBOX[t2];
      t2 = SBOX[t3];
      t3 = SBOX[tt];
    }
    RK[i] = RK[i-16] ^ t0; RK[i+1] = RK[i-15] ^ t1;
    RK[i+2] = RK[i-14] ^ t2; RK[i+3] = RK[i-13] ^ t3;
  }

  function aesDecryptBlock(inp, off, out, ooff) {
    var s0=inp[off]^RK[160], s1=inp[off+1]^RK[161], s2=inp[off+2]^RK[162], s3=inp[off+3]^RK[163];
    var s4=inp[off+4]^RK[164], s5=inp[off+5]^RK[165], s6=inp[off+6]^RK[166], s7=inp[off+7]^RK[167];
    var s8=inp[off+8]^RK[168], s9=inp[off+9]^RK[169], s10=inp[off+10]^RK[170], s11=inp[off+11]^RK[171];
    var s12=inp[off+12]^RK[172], s13=inp[off+13]^RK[173], s14=inp[off+14]^RK[174], s15=inp[off+15]^RK[175];
    var t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13,t14,t15;
    for (var rd = 9; rd >= 1; rd--) {
      t0=INV_SBOX[s0]; t1=INV_SBOX[s13]; t2=INV_SBOX[s10]; t3=INV_SBOX[s7];
      t4=INV_SBOX[s4]; t5=INV_SBOX[s1];  t6=INV_SBOX[s14]; t7=INV_SBOX[s11];
      t8=INV_SBOX[s8]; t9=INV_SBOX[s5];  t10=INV_SBOX[s2]; t11=INV_SBOX[s15];
      t12=INV_SBOX[s12]; t13=INV_SBOX[s9]; t14=INV_SBOX[s6]; t15=INV_SBOX[s3];
      var k = rd * 16;
      t0^=RK[k]; t1^=RK[k+1]; t2^=RK[k+2]; t3^=RK[k+3];
      t4^=RK[k+4]; t5^=RK[k+5]; t6^=RK[k+6]; t7^=RK[k+7];
      t8^=RK[k+8]; t9^=RK[k+9]; t10^=RK[k+10]; t11^=RK[k+11];
      t12^=RK[k+12]; t13^=RK[k+13]; t14^=RK[k+14]; t15^=RK[k+15];
      s0 =mul(t0,14)^mul(t1,11)^mul(t2,13)^mul(t3,9);
      s1 =mul(t0,9)^mul(t1,14)^mul(t2,11)^mul(t3,13);
      s2 =mul(t0,13)^mul(t1,9)^mul(t2,14)^mul(t3,11);
      s3 =mul(t0,11)^mul(t1,13)^mul(t2,9)^mul(t3,14);
      s4 =mul(t4,14)^mul(t5,11)^mul(t6,13)^mul(t7,9);
      s5 =mul(t4,9)^mul(t5,14)^mul(t6,11)^mul(t7,13);
      s6 =mul(t4,13)^mul(t5,9)^mul(t6,14)^mul(t7,11);
      s7 =mul(t4,11)^mul(t5,13)^mul(t6,9)^mul(t7,14);
      s8 =mul(t8,14)^mul(t9,11)^mul(t10,13)^mul(t11,9);
      s9 =mul(t8,9)^mul(t9,14)^mul(t10,11)^mul(t11,13);
      s10=mul(t8,13)^mul(t9,9)^mul(t10,14)^mul(t11,11);
      s11=mul(t8,11)^mul(t9,13)^mul(t10,9)^mul(t11,14);
      s12=mul(t12,14)^mul(t13,11)^mul(t14,13)^mul(t15,9);
      s13=mul(t12,9)^mul(t13,14)^mul(t14,11)^mul(t15,13);
      s14=mul(t12,13)^mul(t13,9)^mul(t14,14)^mul(t15,11);
      s15=mul(t12,11)^mul(t13,13)^mul(t14,9)^mul(t15,14);
    }
    out[ooff]=INV_SBOX[s0]^RK[0]; out[ooff+1]=INV_SBOX[s13]^RK[1]; out[ooff+2]=INV_SBOX[s10]^RK[2]; out[ooff+3]=INV_SBOX[s7]^RK[3];
    out[ooff+4]=INV_SBOX[s4]^RK[4]; out[ooff+5]=INV_SBOX[s1]^RK[5]; out[ooff+6]=INV_SBOX[s14]^RK[6]; out[ooff+7]=INV_SBOX[s11]^RK[7];
    out[ooff+8]=INV_SBOX[s8]^RK[8]; out[ooff+9]=INV_SBOX[s5]^RK[9]; out[ooff+10]=INV_SBOX[s2]^RK[10]; out[ooff+11]=INV_SBOX[s15]^RK[11];
    out[ooff+12]=INV_SBOX[s12]^RK[12]; out[ooff+13]=INV_SBOX[s9]^RK[13]; out[ooff+14]=INV_SBOX[s6]^RK[14]; out[ooff+15]=INV_SBOX[s3]^RK[15];
  }

  function aesEncryptBlock(inp, off, out, ooff) {
    var s0=inp[off]^RK[0], s1=inp[off+1]^RK[1], s2=inp[off+2]^RK[2], s3=inp[off+3]^RK[3];
    var s4=inp[off+4]^RK[4], s5=inp[off+5]^RK[5], s6=inp[off+6]^RK[6], s7=inp[off+7]^RK[7];
    var s8=inp[off+8]^RK[8], s9=inp[off+9]^RK[9], s10=inp[off+10]^RK[10], s11=inp[off+11]^RK[11];
    var s12=inp[off+12]^RK[12], s13=inp[off+13]^RK[13], s14=inp[off+14]^RK[14], s15=inp[off+15]^RK[15];
    var t0,t1,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13,t14,t15;
    for (var rd = 1; rd <= 9; rd++) {
      t0=SBOX[s0]; t1=SBOX[s5]; t2=SBOX[s10]; t3=SBOX[s15];
      t4=SBOX[s4]; t5=SBOX[s9]; t6=SBOX[s14]; t7=SBOX[s3];
      t8=SBOX[s8]; t9=SBOX[s13]; t10=SBOX[s2]; t11=SBOX[s7];
      t12=SBOX[s12]; t13=SBOX[s1]; t14=SBOX[s6]; t15=SBOX[s11];
      var k = rd * 16;
      s0 =xtime(t0^t1)^t1^t2^t3^RK[k];     s1 =xtime(t1^t2)^t2^t3^t0^RK[k+1];
      s2 =xtime(t2^t3)^t3^t0^t1^RK[k+2];   s3 =xtime(t3^t0)^t0^t1^t2^RK[k+3];
      s4 =xtime(t4^t5)^t5^t6^t7^RK[k+4];   s5 =xtime(t5^t6)^t6^t7^t4^RK[k+5];
      s6 =xtime(t6^t7)^t7^t4^t5^RK[k+6];   s7 =xtime(t7^t4)^t4^t5^t6^RK[k+7];
      s8 =xtime(t8^t9)^t9^t10^t11^RK[k+8]; s9 =xtime(t9^t10)^t10^t11^t8^RK[k+9];
      s10=xtime(t10^t11)^t11^t8^t9^RK[k+10]; s11=xtime(t11^t8)^t8^t9^t10^RK[k+11];
      s12=xtime(t12^t13)^t13^t14^t15^RK[k+12]; s13=xtime(t13^t14)^t14^t15^t12^RK[k+13];
      s14=xtime(t14^t15)^t15^t12^t13^RK[k+14]; s15=xtime(t15^t12)^t12^t13^t14^RK[k+15];
    }
    out[ooff]=SBOX[s0]^RK[160]; out[ooff+1]=SBOX[s5]^RK[161]; out[ooff+2]=SBOX[s10]^RK[162]; out[ooff+3]=SBOX[s15]^RK[163];
    out[ooff+4]=SBOX[s4]^RK[164]; out[ooff+5]=SBOX[s9]^RK[165]; out[ooff+6]=SBOX[s14]^RK[166]; out[ooff+7]=SBOX[s3]^RK[167];
    out[ooff+8]=SBOX[s8]^RK[168]; out[ooff+9]=SBOX[s13]^RK[169]; out[ooff+10]=SBOX[s2]^RK[170]; out[ooff+11]=SBOX[s7]^RK[171];
    out[ooff+12]=SBOX[s12]^RK[172]; out[ooff+13]=SBOX[s1]^RK[173]; out[ooff+14]=SBOX[s6]^RK[174]; out[ooff+15]=SBOX[s11]^RK[175];
  }

  function eapiDecrypt(data) {
    var out = new Uint8Array(data.length);
    for (var i = 0; i < data.length; i += 16) aesDecryptBlock(data, i, out, i);
    var pad = out[out.length - 1];
    if (pad < 1 || pad > 16) return null;
    for (var p = 1; p <= pad; p++) if (out[out.length - p] !== pad) return null;
    return out.subarray(0, out.length - pad);
  }

  function eapiEncrypt(data) {
    var pad = 16 - (data.length & 15);
    var padded = new Uint8Array(data.length + pad);
    padded.set(data);
    for (var i = data.length; i < padded.length; i++) padded[i] = pad;
    var out = new Uint8Array(padded.length);
    for (var j = 0; j < padded.length; j += 16) aesEncryptBlock(padded, j, out, j);
    return out;
  }

  // --- Minimal RFC 1951 Inflate + RFC 1952 Gzip Unwrap/Wrap ---
  function gunzip(buf) {
    if (buf.length < 18 || buf[0] !== 31 || buf[1] !== 139 || buf[2] !== 8) return null;
    var flg = buf[3], pos = 10;
    if (flg & 4) { pos += 2 + (buf[pos] | (buf[pos + 1] << 8)); }
    if (flg & 8) { while (pos < buf.length && buf[pos++] !== 0) {} }
    if (flg & 16) { while (pos < buf.length && buf[pos++] !== 0) {} }
    if (flg & 2) pos += 2;
    return inflateRaw(buf, pos);
  }

  function inflateRaw(src, startPos) {
    var bitBuf = 0, bitCnt = 0, pos = startPos;
    function bits(n) {
      while (bitCnt < n) { bitBuf |= src[pos++] << bitCnt; bitCnt += 8; }
      var v = bitBuf & ((1 << n) - 1);
      bitBuf >>>= n; bitCnt -= n;
      return v;
    }
    function buildTree(lens, num) {
      var counts = new Int32Array(16), offs = new Int32Array(16), maxB = 0;
      for (var i = 0; i < num; i++) { var l = lens[i]; if (l) { counts[l]++; if (l > maxB) maxB = l; } }
      var sum = 0;
      for (var b = 1; b <= 15; b++) { offs[b] = sum; sum += counts[b]; }
      var syms = new Int32Array(sum);
      for (var j = 0; j < num; j++) { var l2 = lens[j]; if (l2) syms[offs[l2]++] = j; }
      return { counts: counts, syms: syms, maxB: maxB };
    }
    function decode(t) {
      var code = 0, first = 0, idx = 0;
      for (var l = 1; l <= t.maxB; l++) {
        code |= bits(1);
        var cnt = t.counts[l];
        if (code - cnt < first) return t.syms[idx + (code - first)];
        idx += cnt; first = (first + cnt) << 1; code <<= 1;
      }
      throw new Error("huff");
    }
    var LEN_BASE = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    var LEN_EXT  = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    var DIST_BASE= [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
    var DIST_EXT = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    var CL_ORD   = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
    var fixLitLens = new Uint8Array(288), fixDistLens = new Uint8Array(32);
    for (var fi = 0; fi < 144; fi++) fixLitLens[fi] = 8;
    for (fi = 144; fi < 256; fi++) fixLitLens[fi] = 9;
    for (fi = 256; fi < 280; fi++) fixLitLens[fi] = 7;
    for (fi = 280; fi < 288; fi++) fixLitLens[fi] = 8;
    for (fi = 0; fi < 32; fi++) fixDistLens[fi] = 5;
    var fixLit = buildTree(fixLitLens, 288), fixDist = buildTree(fixDistLens, 32);

    var out = new Uint8Array(Math.max(65536, src.length * 4)), oLen = 0;
    function ensure(n) {
      if (oLen + n <= out.length) return;
      var nw = new Uint8Array(Math.max(out.length * 2, oLen + n + 65536));
      nw.set(out.subarray(0, oLen)); out = nw;
    }

    var bfinal = 0;
    while (!bfinal) {
      bfinal = bits(1);
      var btype = bits(2);
      if (btype === 0) {
        bitBuf = 0; bitCnt = 0;
        var len = src[pos] | (src[pos + 1] << 8); pos += 4;
        ensure(len);
        out.set(src.subarray(pos, pos + len), oLen); oLen += len; pos += len;
      } else {
        var lt, dt;
        if (btype === 1) { lt = fixLit; dt = fixDist; }
        else {
          var hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
          var clLens = new Uint8Array(19);
          for (var ci = 0; ci < hclen; ci++) clLens[CL_ORD[ci]] = bits(3);
          var clTree = buildTree(clLens, 19);
          var allLens = new Uint8Array(hlit + hdist), ai = 0;
          while (ai < hlit + hdist) {
            var sym = decode(clTree);
            if (sym < 16) allLens[ai++] = sym;
            else {
              var rep = sym === 16 ? bits(2) + 3 : (sym === 17 ? bits(3) + 3 : bits(7) + 11);
              var val = sym === 16 ? allLens[ai - 1] : 0;
              while (rep--) allLens[ai++] = val;
            }
          }
          lt = buildTree(allLens, hlit);
          dt = buildTree(allLens.subarray(hlit), hdist);
        }
        while (true) {
          var s = decode(lt);
          if (s < 256) { ensure(1); out[oLen++] = s; }
          else if (s === 256) break;
          else {
            var lIdx = s - 257;
            var ml = LEN_BASE[lIdx] + (LEN_EXT[lIdx] ? bits(LEN_EXT[lIdx]) : 0);
            var dIdx = decode(dt);
            var dist = DIST_BASE[dIdx] + (DIST_EXT[dIdx] ? bits(DIST_EXT[dIdx]) : 0);
            ensure(ml);
            for (var k = 0; k < ml; k++) { out[oLen] = out[oLen - dist]; oLen++; }
          }
        }
      }
    }
    return out.subarray(0, oLen);
  }

  var CRC_TABLE = new Uint32Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[n] = c >>> 0;
  }
  function crc32(bytes) {
    var c = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function gzipStore(raw) {
    var maxBlk = 65535;
    var nBlk = Math.max(1, Math.ceil(raw.length / maxBlk));
    var out = new Uint8Array(10 + raw.length + nBlk * 5 + 8);
    out[0] = 31; out[1] = 139; out[2] = 8; out[8] = 4; out[9] = 255;
    var p = 10, off = 0;
    for (var b = 0; b < nBlk; b++) {
      var len = Math.min(maxBlk, raw.length - off);
      var last = (b === nBlk - 1) ? 1 : 0;
      out[p++] = last;
      out[p++] = len & 255; out[p++] = (len >> 8) & 255;
      var nlen = (~len) & 65535;
      out[p++] = nlen & 255; out[p++] = (nlen >> 8) & 255;
      out.set(raw.subarray(off, off + len), p);
      p += len; off += len;
    }
    var crc = crc32(raw);
    out[p++] = crc & 255; out[p++] = (crc >>> 8) & 255; out[p++] = (crc >>> 16) & 255; out[p++] = (crc >>> 24) & 255;
    var sz = raw.length >>> 0;
    out[p++] = sz & 255; out[p++] = (sz >>> 8) & 255; out[p++] = (sz >>> 16) & 255; out[p++] = (sz >>> 24) & 255;
    return out;
  }

  function utf8Decode(bytes) {
    if (typeof TextDecoder !== "undefined") return new TextDecoder("utf-8").decode(bytes);
    var s = "", i = 0, len = bytes.length;
    while (i < len) {
      var c = bytes[i++];
      if (c < 128) s += String.fromCharCode(c);
      else if (c < 224) s += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
      else if (c < 240) s += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
      else {
        var cp = (((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63)) - 0x10000;
        s += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 1023));
      }
    }
    return s;
  }
  function utf8Encode(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str);
    var arr = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 128) arr.push(c);
      else if (c < 2048) arr.push(192 | (c >> 6), 128 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(++i);
        var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        arr.push(240 | (cp >> 18), 128 | ((cp >> 12) & 63), 128 | ((cp >> 6) & 63), 128 | (cp & 63));
      } else arr.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    return new Uint8Array(arr);
  }

  var plain = eapiDecrypt(bodyBytes);
  if (!plain) return $done({});
  var wasGzip = plain.length >= 2 && plain[0] === 31 && plain[1] === 139;
  var jsonBytes = wasGzip ? gunzip(plain) : plain;
  if (!jsonBytes) return $done({});

  var obj;
  try {
    obj = JSON.parse(utf8Decode(jsonBytes));
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  if (/\/(?:x?e)?api\/ad\//i.test(url)) {
    if (Array.isArray(obj.ads) && obj.ads.length > 0) {
      obj.ads = [];
      changed = true;
    } else if (obj.ads && typeof obj.ads === "object" && Object.keys(obj.ads).length > 0) {
      obj.ads = {};
      changed = true;
    }
    if (Array.isArray(obj.data) && obj.data.length > 0) {
      obj.data = [];
      changed = true;
    }
    if (typeof obj.prefetchInfo === "string" && obj.prefetchInfo) {
      obj.prefetchInfo = "";
      changed = true;
    }
  } else if (removeBanner && /\/(?:x?e)?api\/link\/page\/rcmd\//i.test(url)) {
    if (obj.data && Array.isArray(obj.data.blocks)) {
      var before = obj.data.blocks.length;
      obj.data.blocks = obj.data.blocks.filter(function (b) {
        if (!b || typeof b !== "object") return true;
        var pos = b.positionCode || b.bizCode || "";
        if (/BANNER/i.test(pos)) return false;
        if (b.nativeData && Array.isArray(b.nativeData.banners)) {
          var bnBefore = b.nativeData.banners.length;
          b.nativeData.banners = b.nativeData.banners.filter(function (bn) {
            return !bn || (!bn.adLocation && !bn.adSource && !bn.adid);
          });
          if (b.nativeData.banners.length !== bnBefore) changed = true;
          if (b.nativeData.banners.length === 0) return false;
        }
        return true;
      });
      if (obj.data.blocks.length !== before) changed = true;
    }
  }

  if (!changed) return $done({});
  var outRaw = utf8Encode(JSON.stringify(obj));
  var outPlain = wasGzip ? gzipStore(outRaw) : outRaw;
  var outEnc = eapiEncrypt(outPlain);
  return $done(hasBodyBytes ? { bodyBytes: outEnc } : { body: outEnc });
})();
