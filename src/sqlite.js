/* Tiny read-only SQLite reader (table B-trees, UTF-8 text). Enough to read mushaf.db
   in the browser and in the Android WebView without any WASM or extra file. */
(function (root) {
  'use strict';
  function varint(u8, o) {
    var v = 0, i, b;
    for (i = 0; i < 9; i++) {
      b = u8[o + i];
      if (i === 8) { v = v * 256 + b; break; }
      v = v * 128 + (b & 0x7f);
      if (!(b & 0x80)) break;
    }
    return { v: v, n: i + 1 };
  }
  function intOf(u8, o, n) {
    var v, i;
    if (n === 0) return 0;
    v = u8[o];
    if (v & 0x80) v = v - 256;                 /* signed big-endian */
    for (i = 1; i < n; i++) v = v * 256 + u8[o + i];
    return v;
  }
  function DB(buf) {
    this.u8 = new Uint8Array(buf);
    var h = this.u8, magic = '', i;
    for (i = 0; i < 15; i++) magic += String.fromCharCode(h[i]);
    if (magic !== 'SQLite format 3') throw new Error('not a SQLite database');
    this.ps = (h[16] << 8) | h[17];
    if (this.ps === 1) this.ps = 65536;
    this.usable = this.ps - h[20];
    this.enc = new TextDecoder('utf-8');
  }
  DB.prototype.page = function (n) { return (n - 1) * this.ps; };
  DB.prototype.payload = function (o, size) {
    var u8 = this.u8, usable = this.usable;
    var maxLocal = usable - 35;
    var minLocal = Math.floor((usable - 12) * 32 / 255) - 23;
    var local = size;
    if (size > maxLocal) {
      local = minLocal + ((size - minLocal) % (usable - 4));
      if (local > maxLocal) local = minLocal;
    }
    var out = new Uint8Array(size);
    out.set(u8.subarray(o, o + local), 0);
    if (size > local) {
      var next = (u8[o + local] << 24) | (u8[o + local + 1] << 16) | (u8[o + local + 2] << 8) | u8[o + local + 3];
      var got = local;
      while (next && got < size) {
        var po = this.page(next);
        next = (u8[po] << 24) | (u8[po + 1] << 16) | (u8[po + 2] << 8) | u8[po + 3];
        var take = Math.min(usable - 4, size - got);
        out.set(u8.subarray(po + 4, po + 4 + take), got);
        got += take;
      }
    }
    return out;
  };
  DB.prototype.record = function (bytes) {
    var p = varint(bytes, 0), hdr = p.v, o = p.n, types = [], t;
    while (o < hdr) { t = varint(bytes, o); types.push(t.v); o += t.n; }
    var body = hdr, out = [], i, st, len;
    for (i = 0; i < types.length; i++) {
      st = types[i];
      if (st === 0) { out.push(null); continue; }
      if (st >= 1 && st <= 6) { len = [0, 1, 2, 3, 4, 6, 8][st]; out.push(intOf(bytes, body, len)); body += len; continue; }
      if (st === 7) { out.push(new DataView(bytes.buffer, bytes.byteOffset + body, 8).getFloat64(0)); body += 8; continue; }
      if (st === 8) { out.push(0); continue; }
      if (st === 9) { out.push(1); continue; }
      if (st >= 12) {
        len = (st - 12) >> 1;
        out.push(st % 2 ? this.enc.decode(bytes.subarray(body, body + len)) : bytes.slice(body, body + len));
        body += len;
        continue;
      }
      out.push(null);
    }
    return out;
  };
  DB.prototype.walk = function (rootPage, cb) {
    var u8 = this.u8, self = this;
    (function walk(pg) {
      var o = self.page(pg);
      var ho = pg === 1 ? o + 100 : o;      /* page 1 carries the 100-byte file header */
      var type = u8[ho];
      var n = (u8[ho + 3] << 8) | u8[ho + 4];
      var hp = ho + (type === 5 ? 12 : 8), i;
      for (i = 0; i < n; i++) {
        var cp = (u8[hp + i * 2] << 8) | u8[hp + i * 2 + 1];
        var c = o + cp;
        if (type === 5) {
          walk((u8[c] << 24) | (u8[c + 1] << 16) | (u8[c + 2] << 8) | u8[c + 3]);
        } else {
          var ps = varint(u8, c), rid = varint(u8, c + ps.n);
          cb(self.record(self.payload(c + ps.n + rid.n, ps.v)));
        }
      }
      if (type === 5) walk((u8[ho + 8] << 24) | (u8[ho + 9] << 16) | (u8[ho + 10] << 8) | u8[ho + 11]);
    })(rootPage);
  };
  DB.prototype.rootPage = function (name) {
    var root = -1;
    this.walk(1, function (r) {
      if (r[0] === 'table' && r[1] === name) root = r[3];
    });
    if (root < 0) throw new Error('no table ' + name);
    return root;
  };
  DB.prototype.rows = function (name) {
    var out = [];
    this.walk(this.rootPage(name), function (r) { out.push(r); });
    return out;
  };
  root.MushafDB = DB;
})(typeof window !== 'undefined' ? window : globalThis);
