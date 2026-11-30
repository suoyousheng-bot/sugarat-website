(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x2) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x2, {
    get: (a2, b2) => (typeof require !== "undefined" ? require : a2)[b2]
  }) : x2)(function(x2) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x2 + '" is not supported');
  });
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require2() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/base64-js/index.js
  var require_base64_js = __commonJS({
    "node_modules/base64-js/index.js"(exports) {
      "use strict";
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i2 = 0, len = code.length; i2 < len; ++i2) {
        lookup[i2] = code[i2];
        revLookup[code.charCodeAt(i2)] = i2;
      }
      var i2;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i3;
        for (i3 = 0; i3 < len2; i3 += 4) {
          tmp = revLookup[b64.charCodeAt(i3)] << 18 | revLookup[b64.charCodeAt(i3 + 1)] << 12 | revLookup[b64.charCodeAt(i3 + 2)] << 6 | revLookup[b64.charCodeAt(i3 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i3)] << 2 | revLookup[b64.charCodeAt(i3 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i3)] << 10 | revLookup[b64.charCodeAt(i3 + 1)] << 4 | revLookup[b64.charCodeAt(i3 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i3 = start; i3 < end; i3 += 3) {
          tmp = (uint8[i3] << 16 & 16711680) + (uint8[i3 + 1] << 8 & 65280) + (uint8[i3 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i3 = 0, len22 = len2 - extraBytes; i3 < len22; i3 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i3, i3 + maxChunkLength > len22 ? len22 : i3 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });

  // node_modules/ieee754/index.js
  var require_ieee754 = __commonJS({
    "node_modules/ieee754/index.js"(exports) {
      exports.read = function(buffer, offset, isLE, mLen, nBytes) {
        var e2, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i2 = isLE ? nBytes - 1 : 0;
        var d2 = isLE ? -1 : 1;
        var s = buffer[offset + i2];
        i2 += d2;
        e2 = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e2 = e2 * 256 + buffer[offset + i2], i2 += d2, nBits -= 8) {
        }
        m = e2 & (1 << -nBits) - 1;
        e2 >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer[offset + i2], i2 += d2, nBits -= 8) {
        }
        if (e2 === 0) {
          e2 = 1 - eBias;
        } else if (e2 === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e2 = e2 - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e2 - mLen);
      };
      exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
        var e2, m, c2;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt2 = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i2 = isLE ? 0 : nBytes - 1;
        var d2 = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e2 = eMax;
        } else {
          e2 = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c2 = Math.pow(2, -e2)) < 1) {
            e2--;
            c2 *= 2;
          }
          if (e2 + eBias >= 1) {
            value += rt2 / c2;
          } else {
            value += rt2 * Math.pow(2, 1 - eBias);
          }
          if (value * c2 >= 2) {
            e2++;
            c2 /= 2;
          }
          if (e2 + eBias >= eMax) {
            m = 0;
            e2 = eMax;
          } else if (e2 + eBias >= 1) {
            m = (value * c2 - 1) * Math.pow(2, mLen);
            e2 = e2 + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e2 = 0;
          }
        }
        for (; mLen >= 8; buffer[offset + i2] = m & 255, i2 += d2, m /= 256, mLen -= 8) {
        }
        e2 = e2 << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer[offset + i2] = e2 & 255, i2 += d2, e2 /= 256, eLen -= 8) {
        }
        buffer[offset + i2 - d2] |= s * 128;
      };
    }
  });

  // node_modules/buffer/index.js
  var require_buffer = __commonJS({
    "node_modules/buffer/index.js"(exports) {
      "use strict";
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer6;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer6.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer6.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e2) {
          return false;
        }
      }
      Object.defineProperty(Buffer6.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer6.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer6.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer6.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer6.prototype);
        return buf;
      }
      function Buffer6(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer6.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer6.from(valueOf, encodingOrOffset, length);
        }
        const b2 = fromObject(value);
        if (b2) return b2;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer6.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer6.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer6.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer6, Uint8Array);
      function assertSize(size2) {
        if (typeof size2 !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size2 < 0) {
          throw new RangeError('The value "' + size2 + '" is invalid for option "size"');
        }
      }
      function alloc(size2, fill, encoding) {
        assertSize(size2);
        if (size2 <= 0) {
          return createBuffer(size2);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size2).fill(fill, encoding) : createBuffer(size2).fill(fill);
        }
        return createBuffer(size2);
      }
      Buffer6.alloc = function(size2, fill, encoding) {
        return alloc(size2, fill, encoding);
      };
      function allocUnsafe(size2) {
        assertSize(size2);
        return createBuffer(size2 < 0 ? 0 : checked(size2) | 0);
      }
      Buffer6.allocUnsafe = function(size2) {
        return allocUnsafe(size2);
      };
      Buffer6.allocUnsafeSlow = function(size2) {
        return allocUnsafe(size2);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer6.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i2 = 0; i2 < length; i2 += 1) {
          buf[i2] = array[i2] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer6.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer6.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer6.alloc(+length);
      }
      Buffer6.isBuffer = function isBuffer(b2) {
        return b2 != null && b2._isBuffer === true && b2 !== Buffer6.prototype;
      };
      Buffer6.compare = function compare(a2, b2) {
        if (isInstance(a2, Uint8Array)) a2 = Buffer6.from(a2, a2.offset, a2.byteLength);
        if (isInstance(b2, Uint8Array)) b2 = Buffer6.from(b2, b2.offset, b2.byteLength);
        if (!Buffer6.isBuffer(a2) || !Buffer6.isBuffer(b2)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a2 === b2) return 0;
        let x2 = a2.length;
        let y2 = b2.length;
        for (let i2 = 0, len = Math.min(x2, y2); i2 < len; ++i2) {
          if (a2[i2] !== b2[i2]) {
            x2 = a2[i2];
            y2 = b2[i2];
            break;
          }
        }
        if (x2 < y2) return -1;
        if (y2 < x2) return 1;
        return 0;
      };
      Buffer6.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer6.concat = function concat(list2, length) {
        if (!Array.isArray(list2)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list2.length === 0) {
          return Buffer6.alloc(0);
        }
        let i2;
        if (length === void 0) {
          length = 0;
          for (i2 = 0; i2 < list2.length; ++i2) {
            length += list2[i2].length;
          }
        }
        const buffer = Buffer6.allocUnsafe(length);
        let pos = 0;
        for (i2 = 0; i2 < list2.length; ++i2) {
          let buf = list2[i2];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer.length) {
              if (!Buffer6.isBuffer(buf)) buf = Buffer6.from(buf);
              buf.copy(buffer, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer,
                buf,
                pos
              );
            }
          } else if (!Buffer6.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer, pos);
          }
          pos += buf.length;
        }
        return buffer;
      };
      function byteLength(string, encoding) {
        if (Buffer6.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer6.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer6.prototype._isBuffer = true;
      function swap(b2, n, m) {
        const i2 = b2[n];
        b2[n] = b2[m];
        b2[m] = i2;
      }
      Buffer6.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i2 = 0; i2 < len; i2 += 2) {
          swap(this, i2, i2 + 1);
        }
        return this;
      };
      Buffer6.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i2 = 0; i2 < len; i2 += 4) {
          swap(this, i2, i2 + 3);
          swap(this, i2 + 1, i2 + 2);
        }
        return this;
      };
      Buffer6.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i2 = 0; i2 < len; i2 += 8) {
          swap(this, i2, i2 + 7);
          swap(this, i2 + 1, i2 + 6);
          swap(this, i2 + 2, i2 + 5);
          swap(this, i2 + 3, i2 + 4);
        }
        return this;
      };
      Buffer6.prototype.toString = function toString2() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer6.prototype.toLocaleString = Buffer6.prototype.toString;
      Buffer6.prototype.equals = function equals(b2) {
        if (!Buffer6.isBuffer(b2)) throw new TypeError("Argument must be a Buffer");
        if (this === b2) return true;
        return Buffer6.compare(this, b2) === 0;
      };
      Buffer6.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer6.prototype[customInspectSymbol] = Buffer6.prototype.inspect;
      }
      Buffer6.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer6.from(target, target.offset, target.byteLength);
        }
        if (!Buffer6.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x2 = thisEnd - thisStart;
        let y2 = end - start;
        const len = Math.min(x2, y2);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i2 = 0; i2 < len; ++i2) {
          if (thisCopy[i2] !== targetCopy[i2]) {
            x2 = thisCopy[i2];
            y2 = targetCopy[i2];
            break;
          }
        }
        if (x2 < y2) return -1;
        if (y2 < x2) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
        if (buffer.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
        if (byteOffset >= buffer.length) {
          if (dir) return -1;
          else byteOffset = buffer.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer6.from(val, encoding);
        }
        if (Buffer6.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i3) {
          if (indexSize === 1) {
            return buf[i3];
          } else {
            return buf.readUInt16BE(i3 * indexSize);
          }
        }
        let i2;
        if (dir) {
          let foundIndex = -1;
          for (i2 = byteOffset; i2 < arrLength; i2++) {
            if (read(arr, i2) === read(val, foundIndex === -1 ? 0 : i2 - foundIndex)) {
              if (foundIndex === -1) foundIndex = i2;
              if (i2 - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i2 -= i2 - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i2 = byteOffset; i2 >= 0; i2--) {
            let found = true;
            for (let j2 = 0; j2 < valLength; j2++) {
              if (read(arr, i2 + j2) !== read(val, j2)) {
                found = false;
                break;
              }
            }
            if (found) return i2;
          }
        }
        return -1;
      }
      Buffer6.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer6.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer6.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i2;
        for (i2 = 0; i2 < length; ++i2) {
          const parsed = parseInt(string.substr(i2 * 2, 2), 16);
          if (numberIsNaN(parsed)) return i2;
          buf[offset + i2] = parsed;
        }
        return i2;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer6.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer6.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i2 = start;
        while (i2 < end) {
          const firstByte = buf[i2];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i2 + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i2 + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i2 + 1];
                thirdByte = buf[i2 + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i2 + 1];
                thirdByte = buf[i2 + 2];
                fourthByte = buf[i2 + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i2 += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i2 = 0;
        while (i2 < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i2, i2 += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i2 = start; i2 < end; ++i2) {
          ret += String.fromCharCode(buf[i2] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i2 = start; i2 < end; ++i2) {
          ret += String.fromCharCode(buf[i2]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i2 = start; i2 < end; ++i2) {
          out += hexSliceLookupTable[buf[i2]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i2 = 0; i2 < bytes.length - 1; i2 += 2) {
          res += String.fromCharCode(bytes[i2] + bytes[i2 + 1] * 256);
        }
        return res;
      }
      Buffer6.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer6.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer6.prototype.readUintLE = Buffer6.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i2 = 0;
        while (++i2 < byteLength2 && (mul *= 256)) {
          val += this[offset + i2] * mul;
        }
        return val;
      };
      Buffer6.prototype.readUintBE = Buffer6.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer6.prototype.readUint8 = Buffer6.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer6.prototype.readUint16LE = Buffer6.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer6.prototype.readUint16BE = Buffer6.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer6.prototype.readUint32LE = Buffer6.prototype.readUInt32LE = function readUInt32LE2(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer6.prototype.readUint32BE = Buffer6.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer6.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi) << BigInt(32));
      });
      Buffer6.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi) << BigInt(32)) + BigInt(lo);
      });
      Buffer6.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i2 = 0;
        while (++i2 < byteLength2 && (mul *= 256)) {
          val += this[offset + i2] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer6.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i2 = byteLength2;
        let mul = 1;
        let val = this[offset + --i2];
        while (i2 > 0 && (mul *= 256)) {
          val += this[offset + --i2] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer6.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer6.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer6.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer6.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer6.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer6.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer6.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer6.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer6.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer6.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer6.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer6.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer6.prototype.writeUintLE = Buffer6.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i2 = 0;
        this[offset] = value & 255;
        while (++i2 < byteLength2 && (mul *= 256)) {
          this[offset + i2] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer6.prototype.writeUintBE = Buffer6.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i2 = byteLength2 - 1;
        let mul = 1;
        this[offset + i2] = value & 255;
        while (--i2 >= 0 && (mul *= 256)) {
          this[offset + i2] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer6.prototype.writeUint8 = Buffer6.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer6.prototype.writeUint16LE = Buffer6.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer6.prototype.writeUint16BE = Buffer6.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer6.prototype.writeUint32LE = Buffer6.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer6.prototype.writeUint32BE = Buffer6.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        hi = hi >> 8;
        buf[offset++] = hi;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi;
        hi = hi >> 8;
        buf[offset + 2] = hi;
        hi = hi >> 8;
        buf[offset + 1] = hi;
        hi = hi >> 8;
        buf[offset] = hi;
        return offset + 8;
      }
      Buffer6.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer6.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer6.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i2 = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i2 < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i2 - 1] !== 0) {
            sub = 1;
          }
          this[offset + i2] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer6.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i2 = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i2] = value & 255;
        while (--i2 >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i2 + 1] !== 0) {
            sub = 1;
          }
          this[offset + i2] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer6.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer6.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer6.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer6.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer6.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer6.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer6.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer6.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer6.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer6.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer6.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer6.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer6.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer6.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer6.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i2;
        if (typeof val === "number") {
          for (i2 = start; i2 < end; ++i2) {
            this[i2] = val;
          }
        } else {
          const bytes = Buffer6.isBuffer(val) ? val : Buffer6.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i2 = 0; i2 < end - start; ++i2) {
            this[i2 + start] = bytes[i2 % len];
          }
        }
        return this;
      };
      var errors = {};
      function E2(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E2(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E2(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E2(
        "ERR_OUT_OF_RANGE",
        function(str, range, input) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input;
          if (Number.isInteger(input) && Math.abs(input) > 2 ** 32) {
            received = addNumericalSeparator(String(input));
          } else if (typeof input === "bigint") {
            received = String(input);
            if (input > BigInt(2) ** BigInt(32) || input < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i2 = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i2 >= start + 4; i2 -= 3) {
          res = `_${val.slice(i2 - 3, i2)}${res}`;
        }
        return `${val.slice(0, i2)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes(string, units) {
        units = units || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i2 = 0; i2 < length; ++i2) {
          codePoint = string.charCodeAt(i2);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i2 + 1 === length) {
                if ((units -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i2 = 0; i2 < str.length; ++i2) {
          byteArray.push(str.charCodeAt(i2) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units) {
        let c2, hi, lo;
        const byteArray = [];
        for (let i2 = 0; i2 < str.length; ++i2) {
          if ((units -= 2) < 0) break;
          c2 = str.charCodeAt(i2);
          hi = c2 >> 8;
          lo = c2 % 256;
          byteArray.push(lo);
          byteArray.push(hi);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i2;
        for (i2 = 0; i2 < length; ++i2) {
          if (i2 + offset >= dst.length || i2 >= src.length) break;
          dst[i2 + offset] = src[i2];
        }
        return i2;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = (function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i2 = 0; i2 < 16; ++i2) {
          const i16 = i2 * 16;
          for (let j2 = 0; j2 < 16; ++j2) {
            table[i16 + j2] = alphabet[i2] + alphabet[j2];
          }
        }
        return table;
      })();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });

  // node_modules/atob-lite/atob-browser.js
  var require_atob_browser = __commonJS({
    "node_modules/atob-lite/atob-browser.js"(exports, module) {
      module.exports = function _atob(str) {
        return atob(str);
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32.json
  var esp32_exports = {};
  __export(esp32_exports, {
    default: () => esp32_default
  });
  var esp32_default;
  var init_esp32 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32.json"() {
      esp32_default = {
        entry: 1074434092,
        text: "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",
        text_start: 1074429952,
        data: "AMD8PzyHCkBPSEFJAAAAAD2UCkBClApArpQKQLiUCkBnlQpA+pQKQAWUCkCllQpAIJYKQJmWCkCdmApASpYKQJ2YCkD+lgpAI5cKQDSXCkCulApAkZcKQKeXCkAUhQpALIIKQLCCCkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkCQhApAkIQKQJCECkA=",
        data_start: 1073605996,
        bss_start: 1073528832
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32c2.json
  var esp32c2_exports = {};
  __export(esp32c2_exports, {
    default: () => esp32c2_default
  });
  var esp32c2_default;
  var init_esp32c2 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32c2.json"() {
      esp32c2_default = {
        entry: 1077415824,
        text: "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",
        text_start: 1077411840,
        data: "+gU4QDxAyj9eEjhAahI4QLoSOEDMEjhAxhM4QEQTOEA2EjhACBQ4QI4UOEDmFDhA7BE4QKIUOEDsEThAYBU4QHAVOEB0FThAuhI4QMIVOEDcFThArAM4QFQBOECcAThAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhAPgM4QD4DOEA+AzhA",
        data_start: 1070296428,
        bss_start: 1070219264
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32c3.json
  var esp32c3_exports = {};
  __export(esp32c3_exports, {
    default: () => esp32c3_default
  });
  var esp32c3_default;
  var init_esp32c3 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32c3.json"() {
      esp32c3_default = {
        entry: 1077415578,
        text: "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",
        text_start: 1077411840,
        data: "wgY4QDhAyD+GEjhAkBI4QOASOEDyEjhA7BM4QGoTOEBeEjhALhQ4QLQUOEAMFThAFBI4QMgUOEAUEjhAhhU4QJYVOECaFThA4BI4QOgVOEACFjhA1gM4QFABOECYAThAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhAOgM4QDoDOEA6AzhA",
        data_start: 1070165352,
        bss_start: 1070088192
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32c5.json
  var esp32c5_exports = {};
  __export(esp32c5_exports, {
    default: () => esp32c5_default
  });
  var esp32c5_default;
  var init_esp32c5 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32c5.json"() {
      esp32c5_default = {
        entry: 1082136018,
        text: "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",
        text_start: 1082130432,
        data: "2AeAQNwBhEDcGoBA6BqAQDobgEBOG4BAXhyAQNIbgEC0GoBAohyAQCodgECCHYBAXhqAQD4dgEBeGoBA/h2AQA4egEASHoBAOhuAQGIegEB+HoBAFAWAQFABgEAgCYBA1gOAQFABgECYAYBAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BA",
        data_start: 1082470156,
        bss_start: 1082392576
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32c6.json
  var esp32c6_exports = {};
  __export(esp32c6_exports, {
    default: () => esp32c6_default
  });
  var esp32c6_default;
  var init_esp32c6 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32c6.json"() {
      esp32c6_default = {
        entry: 1082134972,
        text: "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",
        text_start: 1082130432,
        data: "4AeAQNwBhEB2FoBAghaAQNQWgEDoFoBA+BeAQGwXgEBOFoBAPBiAQMQYgEAcGYBA+BWAQNgYgED4FYBAmBmAQKgZgECsGYBA1BaAQPwZgEAYGoBAFAWAQFABgEAoCYBA1gOAQFABgECYAYBAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BA",
        data_start: 1082470156,
        bss_start: 1082392576
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32c61.json
  var esp32c61_exports = {};
  __export(esp32c61_exports, {
    default: () => esp32c61_default
  });
  var esp32c61_default;
  var init_esp32c61 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32c61.json"() {
      esp32c61_default = {
        entry: 1082134832,
        text: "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",
        text_start: 1082130432,
        data: "ugaAQDhAgEBCFYBATBWAQJwVgECuFYBAqBaAQCYWgEAaFYBA6haAQHAXgEDIF4BA0BSAQIQXgEDQFIBAQhiAQFIYgEBWGIBAnBWAQKQYgEC+GIBA1gOAQFABgECYAYBAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BA",
        data_start: 1082223976,
        bss_start: 1082146816
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32h2.json
  var esp32h2_exports = {};
  __export(esp32h2_exports, {
    default: () => esp32h2_default
  });
  var esp32h2_default;
  var init_esp32h2 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32h2.json"() {
      esp32h2_default = {
        entry: 1082134162,
        text: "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",
        text_start: 1082130432,
        data: "ugaAQDgAg0CSEoBAnBKAQOwSgED+EoBA+BOAQHYTgEBqEoBAOhSAQMAUgEAYFYBAIBKAQNQUgEAgEoBAkhWAQKIVgECmFYBA7BKAQPQVgEAOFoBA1gOAQFABgECYAYBAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BAOgOAQDoDgEA6A4BA",
        data_start: 1082404200,
        bss_start: 1082327040
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32h4.json
  var esp32h4_exports = {};
  __export(esp32h4_exports, {
    default: () => esp32h4_default
  });
  var esp32h4_default;
  var init_esp32h4 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32h4.json"() {
      esp32h4_default = {
        entry: 1082199698,
        text: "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",
        text_start: 1082195968,
        data: "ugaBQDgAg0CmEoFAsBKBQAATgUASE4FADBSBQIoTgUB+EoFAThSBQNQUgUAsFYFANBKBQOgUgUA0EoFAphWBQLYVgUC6FYFAABOBQAgWgUAiFoFA1gOBQFABgUCYAYFAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FAOgOBQDoDgUA6A4FA",
        data_start: 1082404200,
        bss_start: 1082327040
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32p4-rev1.json
  var esp32p4_rev1_exports = {};
  __export(esp32p4_rev1_exports, {
    default: () => esp32p4_rev1_default
  });
  var esp32p4_rev1_default;
  var init_esp32p4_rev1 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32p4-rev1.json"() {
      esp32p4_rev1_default = {
        entry: 1341199446,
        text: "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",
        text_start: 1341194240,
        data: "KgfxT4gA9U9OG/FPWhvxT6ob8U+8G/FPwhzxTzYc8U8mG/FPBB3xT5Ad8U+2HfFP3BrxT6Qd8U/cGvFPMB7xT0Ae8U9EHvFPqhvxT5Ie8U+sHvFP0APxT0oB8U+SAfFPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FPNAPxTzQD8U80A/FP",
        data_start: 1341533624,
        bss_start: 1341456384
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32p4.json
  var esp32p4_exports = {};
  __export(esp32p4_exports, {
    default: () => esp32p4_default
  });
  var esp32p4_default;
  var init_esp32p4 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32p4.json"() {
      esp32p4_default = {
        entry: 1341461590,
        text: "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",
        text_start: 1341456384,
        data: "Kgf1T4gA9k9OG/VPWhv1T6ob9U+8G/VPwhz1TzYc9U8mG/VPBB31T5Ad9U+2HfVP3Br1T6Qd9U/cGvVPMB71T0Ae9U9EHvVPqhv1T5Ie9U+sHvVP0AP1T0oB9U+SAfVPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VPNAP1TzQD9U80A/VP",
        data_start: 1341599160,
        bss_start: 1341521920
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32s2.json
  var esp32s2_exports = {};
  __export(esp32s2_exports, {
    default: () => esp32s2_default
  });
  var esp32s2_default;
  var init_esp32s2 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32s2.json"() {
      esp32s2_default = {
        entry: 1073909924,
        text: "NkEADBId8AA2QQAd8AAAAHgC/j9YgP0/DUEAADZBAJH8/6H8/8AgALIJALCwdKCLEbqIwIgRuojAiBEMy4qKsttBuojAIACCCACAgHTseMAgAMIJAMDAdKCMEcqIwIgRyojAiBHB7P+KisqIwCAAgggAgIB0FjgEwCAAwgkADAILzMDAYMDAdKCMEcqIwIgRyojAiBGKirq4wCAAsgsAsLB0VksFsdz/uojAIACCCACAgHRWOATAIADCSQDAIACyCQCwsHSgixG6iMCIEbqIwIgRDIuy20GKirqIDAvAIAC5CMAgAIIJAICAdKAoEYoiwCIRiiLAIhEqKh3wNkEAgcT/kcT/wCAAoggADHugoHSgihGqiMCIEaqIwIgRiomy20EM2ZLZQSc7EQyJktlBmpjAIAApCZKgDJLZQZqIDBnAIACSSAAd8FSA/T82QQCxsP+hsP/AIADCCwAM3gvMwMBgwMB0oIwRyojAiBHKiMCIEYqK4t5B6pjAIACSCQCQkHSMqYHx/8AgAMJIAMYMAMAgANILANDQdKCdEdqZwJkR2pnAmRGamuqZwCAAkgkAkJB0nCnAIACCCwCR4//AIACCSQAMIoYVAAzN0t1B2ojAIACCCACAgHSMuIHb/8AgAMJIAIYNAADAIACSCwAMApCQdKCJEZqIwIgRmojAiBGKqtqqwCAAggoAgIB0jPjAIACCCwCRzP/AIACCSQAMEh3wAAA2QQChyP+Rev/AIACyCgCwsHSgixG6iMCIEbqIwIgRDIuKibLbQbqIDAvAIAC5CMAgAMIKAMDAdKCMEcqIwIgRyojAiBEMzIqJwtxByojAIACySADAIACiCgCgoHSgihGqiMCIEaqIwIgRipkM2ILYQYqZwCAAskkAHfAAxC3+P4gC/j82QQAMCBaSBXH8/6KgwIgHOjLgCABioMCGCwAAogIAZxoIkqDblxoQRgYAoqDb4AgAiAeioNzGAgCioNvgCACCJwCioN3gCAAbIogHJ5PMoqDA4AgAgen/gigAjBjgCAAMGC0IHfAAAFCA/T9MgP0/SID9P0SA/T82QQCR+/+B+//AIAC4CcAgAIgIofn/h7sawCAAiArAIACoCRu6qojAIAC5CSJIAEYPAAAAgS//wCAAkggAkJB0oIkRmojAiBGaiJEq/8CIEYqJDNmS2UGaiAwZwCAAkkgADAiR5v/AIACJCsAgAIkJHfAAADZBACCgdCHg/8AgAIgCJhgmJihbVmgLkqDAlxoCRisAkdn/wCAAmAkWKQqR1P/AIACJCQwYBiQAgqDAh5olcc//wCAAiAecCMAgAKgHpdH/gc3/DAnAIACZCAwIwCAAiQcGGQCCoNuHmiIMKEYWAAAMG8AgALkCgqDch5oGoqDARgIAAIKg3YeaCaKg2+Xv/4YOAACB+v7AIACSCACQkHSgiRGaiMCIEZqIkfX+wIgRiokM2ZLZQZqIkbL/wCAAskgADAjAIACJCcAgAIkCHfA2QQCSAgGCAgCAmRGAmSCCAgIiAgMAiBGQiCCAIgGAIiAd8AA2QQAioP+AIhEd8AAIAABgEAAAYBwAAGA2QQCB/P+R/P/AIACICMAgAIkJkqEBlwgmgfj/DDXAIAB4CAwGcHCUMFUBhgMAAADAIACoBRtmoKB0pev/d5bvHfAAADZBAB3wAAAANkEA5bL/gYn/DHnAIACpCIGG/5LZQcAgAJkIHfAAAAA2YQCCoACCQwBlw/8W6gCpAeX8/6gBZioKDBiCQwAMAgYRAACxBv+RuP7AIACiCwCgoHSgihGqiMCIEaqIwIgRDIqKiaLaQaqIwCAAiAiJAsAgAIILAICAdKAoEYoiwCIRiiLAIhGaIh3wAAA2QQAlqv8d8DZBAIKgAIJDACW8/8xKpf7/xgEAZioJDBiCQwAMAsYQALHp/pGc/sAgAKILAKCgdKCKEaqIwIgRqojAiBEMioqJotpBqojAIACICIkCwCAAggsAgIB0oCgRiiLAIhGKIsAiEZoiHfAANkEADAId8ABUIEA/VDBAPzZBAJH9/8AgAIgJgIAkVkj/kfr/wCAAiAmAgCRWSP8d8AAAAAkAABAsIEA/ACBAP4jYAEA2QQBR/P9tAjBzICKgADKgAKX7/wwIwCAAiQUMGYH2/1CZAcAgAJkIwCAAmAhWef/AIACCJQAHaCCioAGB8P/gCAAbgzCYYiopPQh3MsInlwJnOLwh5/9GAAAMAh3wAAAAwAAAoAL+PzytAUA2QQCCEgEh+/9mSCeh+/8ioGOC2iuCCAVwIhGcWIgKIfX/zOgcDMLcK7KgAIH0/+AIAAwCHfAAAKirAUA24QBMrAwLrQEwcyCB7f/gCAA9BAwEjHXCFSKCoECATGOrhIBg9AwYgkEAK4SCQQJyQQEMCIwFiAWJEYtxnDWCFSKM6K0HQMQgssUEgez/4AgASncwiEGCRwCIIjJHAb0GrQHgCAAd8IAC/j8AAP0/+Pz/P4wxAUA2QQCB+/+x+//CKACB+/+iKACB+v/gCACR9v8MCIkJHfAAAAA2QQCB8v+oCBuamQiB8f+qiCJIAGbZAmX8/wwCHfAAABArAUA2QQAgoHSB/f/gCAAtCh3whAL+P3wC/j+8Lf4/ADIBQOwxAUAwMwFANmEAfMiHkycx+P/GBAAMHL0BrQKB+P/gCACIA6IBAOAIAK0CgfX/4AgA5hrgxgoAZgMoDAiJAc0BsqACIKIgge//4AgAmAGB6f/MyagIZhoIsef/wCAAoksAmQgd8AAAQCsBQDZBACgirQLlw//cKqLCBGXD/y0KoqAAgfn/4AgA4AIADAId8AIAABAEAAAQjHIBQDZBAECCIICAFK0CvQMh+f/NBMy4gfr/4AgALQqMGiH2/x3wAGAQAACIEAAAgBAAAJQQAACMEAAAhBAAAJAQAABsUgBAsKwBQIxSAEAMUwBANoEhYiICosYIpbv/gfb/DBkaiKkIofP/DDgaqqIqAECZESCIEae5AgZeAGCmIGW5/30KS6bluP+B6P8MgxqIqQiIMkLREIgYMtMQ4AgADAiCZBwwoYCB5v/gCACB3/+R4v8aiBqZWAgMCIkJkdz/GpmJCYKgdILYEJHc/4qBxjkAkdr/iDKh0/8amYgIuAkaquAIAIIEdL0KjBiGCgCs6oIkGCZIAsY2AIKgcILYEIqhDEyBX//gCACBy/+Ry/8aiIgIGpkbiIkJiDKIGOAIABaVCYHC/5HE/xqIGpmICJgJlxgCRiEAgb//fMwaiIgIwKcQsbv/gGVjO5agh8CKmRq7iQvAyRC9AWXq/4G1/xqIiAiMejwYYIgRhiEAAIqRgIAUjOi9Cc0GEKEggbL/4AgAEJEggar/vQkaiJkIzQY6oYGt/+AIAJGm/4gyGpmIKKgJvQbgCACBof+RoP8aiIgIandgVcAbiBqZiQmRmv+CJBwamZgJkIhiVjjwDBlQiZNWuO+Bk/86sYBxgHCnIIGb/+AIAIgyHAuIKHCnIOAIAAwILQgd8DZBIAwYDBVtAn0ELQOCRAAMA0BVEUYNAAAwQsBQRGPNBL0BaqMl3v/sqkDCQZ0BDAjGBABLmaLJ/KgKJgoHDAiCRwCGAgAbiIec6DLTECczxwwCBgEAPBJgIhEd8AAAADYhIZISAY0CDDJNAyAiESa5AgYgAHgoDBatByWa/y0KS6elmf98x10KcHIQotEQcCLAgW3/4AgAQGYRxg8AWoJgiGM7OHzIgDMQMMMgELEgcKcgZdX//HqBXf8gw8BQzGMaiMkIKrGi0RCBYf/gCACBV/86dxqIyAgMAsBVwFbF+7LREK0EgVv/4AgADAIGAQA8EmAiER3wBgAAEDz9/z8EIEA/XGUBQDZBAAwKDAtlrf9tAn0DLQpWyglYAxY1CoKv/4CA9TImAFe4BDCA9LzYMIC0VpgIofH/gfL/4AgA5ab/ke//gIMRgIhBwCAAiQmBov6SoAGAmQHAIACSaADAIACYCFZ5/wwZQJkRBg0AoeP/geT/4AgAZaP/keH/gIMRgIhBwCAAiQmBlP4MGZCZAcAgAJJoAMAgAJgIVnn/DBkAmRGag4kGDAiXNQKQhcCJB0YDAAAAIYf+RgEAAAAAIc3/HfAAAECA/T+sLf4/qC3+P6At/j82gQBx/v+IN8xIDAIGFQAAgfj/gggA/CiBw/+oJ7g4zQG5QWXg/y0K/IqCAQC4QZwYiDeYJ7qZsLhjsIjAmSeJN8YHAJHr/wwYgkkAser/oer/5e3/Fhr7gWn+hxqrIqAxYCIRHfAAADZhAHy5DDqQkxBtBCCqESa5AsYhAK0COQElfP9Be/59CqkES6Jle/+pFD0Ki6Llev+pJF0Ky6Jlev+IAZ0KqTQcSrKgAKeYD6LCEJJhAOV4/wwbmAGguoOi1CsMGLJKBIJKBYyWUDOCgqAAMmQEiVSBk/+IOIDAYAuIeoiaiMC5EMCIELCIwIk6gb//DAm5KpJIAGXw/4w6PBpgqhEtCh3wAAAACAAAEOB3AUDMcQFANkEArQK9A80EjHWB+//gCABGAQCB+v/gCAAtCowaIfX/HfAANmEAYUz+XQJ4Ni0DenNC1itGAQAA5er/zGqIJHc49cYvADwSYCIRRi8AiAYgiMCJBog2KoiJNgwCxioAggQEqDaMyCCKIICANAwdnFhG9P8AoJAU3El8xyCAFHB6EE0C/KgMDc0CvQVGGwAAfMdwehCgN8BLgyBIY3z4zQS9BYkBmqGBPP7gCAAMDQxMvQGtB6X0/1aq+EpVS3dAQsB8wzA0EJxTDA3NA70FcKcg5fL/Vtr2OlUwRMAwd4AWpPZ8+M0EvQWJARChIIEq/uAIAAwNDEy9AXCnICXw/xaq9MbP/1Zi9UbQ/x3wAADALf4/QAD9P7QC/j8AMABANqEASCKtBGVg/6mBosQE5V//zGqB9/+R9/+ZCHD6QDiBYfP/cHVBDBLGJQAAAIgGkfH/UQH+kIjAgtiAgIBgqEU5QYlRp7MEDCqgdyCl1/9WigaIgXkBssgQ4iYA0eX/oeb/MLvAurTywRTCwRCB4//gCAC4Bi0KqFGBT/+qu3hBqEWAi2ILiHCqwICAYLkGqUWAgHRWiACioAEgioMWKAGB1P+Au8CAqCCl5f/MuoHR/4kGcDPADAfGAQA8EmAiEcYEAAwIJ6gCVhP2gqDHIC8xgIgRgCIQHfAAADZBAIISAZHV/agiuAmCyPCAgPSwuGOiyhDl4P8tCh3wWAwBQGwrAUCEKQFANkEAcqCIctcTrQeBr/3gCACB+P/gCADAqhEgKsKioACB9v/gCAC9AgwKgfT/4AgArQeBpf3gCAAd8AAANkEAoiICIqAA5Uv/Zfv/HfAAAAAAAP0/AAAAAQDEAAAAwwAAAMgAAADGAAAAwQAAAMkAAL0t/j+EgEA/jABMPxgATD8QJwAAGCBAPwAAAIC4Lf4/lIMCQEg8AUC8hwJACAAIYHCHAkBMhwJAXAAAYP//APwkAABgoIQCQAwAAGCUhwJAyC3+Pxwu/j+0Lf4/0C3+P7At/j80jwJAjAL+PyCIAkCcjwJAWI4CQKCIAkAoLv4/KIFAP2AvAUCk2ABAoOQAQARwAUBEbgFAAHUBQNDxAECk8QBA1DIBQIQyAUBYMgFAwPEAQBCVAUCYIAFA7HABQLTxAECASQFA6DUBQOw7AUCAAAFANmEBgcL/kcn/fQEMCsYAAKkIS4iXOPiB5v/gCAAMCIJnIYzqggoYDBmCyP4MCoCpg6JnIWKg4YHe/+AIAHBmEYxaiAqmGAFtCIG5/wx6wCAAmAhQqhGgmSDAIACZCMAgAJgIDHpwqgGgmSDAIACZCKKg8IHQ/+AIAJGu/3z6wCAAiAmi2vSgiBCipACgiCDAIACJCZGp/wxKwCAAiAmgiCDAIACJCcAgAIgJoq/8oIgQoqACoIggoaH/wCAAiQmBMf3gCACtBmXf/4G7/+AIAAwLgbr/4AgAkZr/YZr/wCAAiAlgiCDAIACJCYG1/+AIAIFr/hzJqAiggHSHORIMGxwZABhAALuhhzkSsYH/BgMAPJmxf/+XmAQMG3C7AXz/0qABwqAB8PD14qEAQN0RAMwRgaT/4AgAgichUTD8JhgChiMAgYH/HBmZCIFt/ZF//2FT/ZkIkVD9DAiJCZFq/cFp/agGwCAAgkkAsqACgWn94AgAHBw8CwwKgZP/4AgAsXT/DAwcGoGR/+AIALFx/6gGgY//4AgAqAaBjv/gCACoBoGN/+AIAJFs/6InIcAgAIgJoIggoqABwCAAgmkA8KoBgYb/4AgAgWX/iQWBZP8GIwChWv+B6/zgCACioACBNf/gCACRX/+hYP/AIACICbFg/6CIEAxa8KoBoIggwCAAiQmRWv+irgDAIACICQwMYIggwCAAiQnAIACICaCIECwKoIggwCAAiQmBcvx8+cAgAJkIoqAFgWX/4AgAkU3/oqEBwCAAiAmgiCDAIACJCaKgIIFi/+AIAIFH/4kFDAiR6PuCaQAlHv+BRP8MS5IIAKIIAZJHcJIIAoIIA6JHcZJHcoJHc6LHcKX3/rLHdKLHbGUd/4IHdF0KFmgAJe7+Bvr/ABaaYIIKAfIKAIJnIIyPwRn/DA29CEYHAIIKA5IKAoCIEZBIIKInG5LECJcaEsHF/LInINKgAKEp/yU1/0bu/wDyZyJLpWUN/4InIGEl//InIoJHTIEi/4s16AbyR01CVyeiZxQyZxWCZxYtCpxesicgDA3gziCAqCAlMf/yJyL5Bgbd/wDiZyJMzAwLrQeBr/zgCACCJyAcSuInIoc6IPYoAoZEAaLI/qCgdBwrp7sCRi8BsQz/sKqgqAqgCgAAAIInIKKg0qeYAsb2AIc6FKKg0KeYAsb7AKKg0aeYAsYBAcY0AYInIKKg06eYAgbC/0YfAQAALEmXlBkMdaInFgwNDAwMi2Uo/wuFXQhWyP7GAgAAAKGM/AyLqQbGLwGJBgyLBikBDAyGswAM+ke6WKHp/aIKBRZ6BK0DJf7+gsTwgID0h5oxDAmioO9GAgCatbILGBuZsKowhznyp5IRgeL+keL+DDuZCAwIiQaGFgEAocT+BgUAAAChw/4GAwAAAKG//gYBAAAAobz+qQYMO8YSAaLHTKUb/waZAAAAZrQ/rQOl9/6B0v6pCKLFDOX2/oHQ/qJoAaLFECX2/oHN/qJoAqLFFGX1/oHK/pHJ/qk4DBiCSRAMCIkGDFvG+gAAAKFZ/AxbqQbG/AAM+ke6YIHA/qIIEBb6BK0DJfL+gbz+LQqYCKc5OILE8ICA9IcaAwYLAACBt/7NCqg4ssUYgVr84AgAgbP+kbL+iDgMeyqIiTmICSCIwIkJDAiJBkbiAIGR/okGBuQAoY3+BgEAAAChiv6pBsbgAGaELKGl/oIKEJy4DAscTIE5/OAIAIGe/pGh/gxrmQgMCIkGxtIAAAChf/4GAQAAAKEv/KkGDGvG0gAAAIyEQJA0DAJAREGMuaF2/gybqQbGzAAAAABSJxUgkPTAmRGaVa0FJeb+PQpLpaXl/qJnIoulJeX+omcgy6Wl5P6BA/zgCACCJyCSJyKAmRAmCA3AIACoA6CIEKCIMICZIBsiwCAAmQMgkPRHOasMCIkGDJvGrwAAAGZEFK0DpeD+wCAAiAoMq4kHDAiJBkapAKEI/AyrqQbGqwBmRDmtA6Xe/l0KHOqBgP7gCAAc+oF+/uAIACwKgXz+4AgAHNqBev7gCAAMC60FgW/+4AgADAiJBgzbhpcAofb7DNupBgaaAAAciqeUUK0D5dn+omcgy6Vl2f5NCqLFEOXY/j0KosUUZdj+omciosUY5df+LQqixRxl1/79CtInIqInIO0CzQO9BIFa/uAIAIxKoSz+RgIAqQYMu0Z/AKHe+6kGDLvGgQBmhBKBQ/6RR/4M+5kIDAiJBsZ3AAAAodb7DPupBsZ5AAAMHL0ErQMlVP+pBsZvAAAM+ke6QoEy/YIIBbw4rQNl0P6qpYKg78YBAJIFGBtVkIgwV5r0h5IRgS7+kTL+HBuZCAwIiQaGYgAAoRD+hgIAAAChDf6GAAChvfupBhwbRmEAS7eix0wlMP8cCKkGglcihlYAAABdAYy0obX7HEsQFQCpBgZYAMLHXLKgAKKgAIEu/uAIAFYK/rLHXAzMS6eBvPvgCAAMyZJXIhxLSQZGSABmtBCBD/6RFP7pBpkIsqDShkMAAKGi+7Kg0qkGhkUAAIEf/uAIAIyqoej9sqDQqQaGQAAADAiJBrKg0MY4AAAAACaEBaGW+4YbAK0DZcL+TQqiZxrLpeXB/oG+/KJnF4g4gJTiVsn9gJriVmn9C5iqmYCZwoKnU6CIEYBJggwFhgcAAAAAssdcosdoZS3/DBqBavvgCAALhECYYgtVTQhaWYInFxZYAFCEIFZ4/a0EvQWl2P6MmqHE/akGsqDRBh0AqQayoNEGFgCCJyAcq6LIK6CgdKc7OEzMDAtwpyCBcfvgCACCJyCh3f2yrKywuKC6qugK3QetCM0EMLMg4A4AgicSqQacSJHO/YkJRgMAAKGv/bInIKkGhgYAAACyJyDcKqHE/d0HDAyl2/7GBQAAAKGq/Qx7zQqhv/0MDWXa/oHA/QwJmQiBvv0MBYgIWQYW2J+ix0zgCACBuf2pBlkIRnv+AACCJyEmGAJGdP6Rk/vAIACCCQCAgHQWKJyBn/3AIACiSQCiKACCJyEAGkAAqKGBw/3gCAChlv2BJ/vgCACBwP3gCACRrv186sAgAIIpAKCIEKGQ/cAgAIJpAIG6/eAIAIG6/eAIAAwKgbn94AgAhlr+AAAA",
        text_start: 1073905664,
        data: "QAD9P5SHAkBPSEFJAAAAAG2UAkBylAJA2pQCQOWUAkCglQJAMpUCQD2UAkDclQJAVJYCQL6WAkC5mAJAdpYCQLmYAkAelwJAP5cCQE6XAkDalAJAoJcCQLSXAkAMhQJAJIICQKiCAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkCIhAJAiIQCQIiEAkA=",
        data_start: 1073622464,
        bss_start: 1073545216
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32s3.json
  var esp32s3_exports = {};
  __export(esp32s3_exports, {
    default: () => esp32s3_default
  });
  var esp32s3_default;
  var init_esp32s3 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32s3.json"() {
      esp32s3_default = {
        entry: 1077384484,
        text: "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",
        text_start: 1077379072,
        data: "QADKPxgYGBgQAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwiDdAT0hBSQAAAAA9mTdAQpk3QKqZN0C1mTdAc5o3QAKaN0ANmTdAqpo3QCibN0CSmzdAjZ03QEqbN0CNnTdA9ps3QBacN0AmnDdAqpk3QHqcN0CMnDdAOIU3QBSCN0CYgjdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdAeIQ3QHiEN0B4hDdA",
        data_start: 1070280128,
        bss_start: 1070202880,
        plugin_first_opcode: 213,
        plugin_table_offset: 156,
        plugin_table_entries: 27,
        plugins: {
          nand: {
            text: "NkEAkgIBggIAgJkRgJkgggICIgIDAIgRkIgggCIBgCIgHfAANkEAjQJ82SKgZXAiEZcYDyKgy3zpgCIRlxgEPBJgIhEd8AAAoIYBAJhAAmDAAACAwAAAwABAAmAwQAJg////v////98BAAAIEEACYBhAAmAEQAJgFEACYBxAAmAABgBANmEAnQO9Aj0FLQRSERiB7f9B8P/GBgAAAAuIFugfDBqJAbkRkmECgfX/4AgAmCG4EYgBwCAAqASH+t2B5/8MHMAgAKgIIMwBwKogwCAAqQjAIACoCMHh/8CqEMAgAKkIwCAAqAgMHDDMAcCqIMAgAKkIwCAAqAjB2v/AqhDAIACpCKHR/wwMHAh2iAbAIADJCkuqgc//ViIAgcz/jEah0f+giCAWhQCioAFAqgGgiCChzv/AIACJCqHN/8AgALkKwCAAiAoMe8CIEYCEQUC7AbCIIMAgAIkKrNKCwuCAgGAAGEAAmaGBwv8LIsAgAJkIkcH/UCIBwCAAiAmwiBGAhUGAIiDAIAApCVCGIBboBgwIDBkMG2CYgzCLk4CJEFCmc4kBe4qAgyE7iICCxHtmIab/4IgRDAlgY8TGDAC4AQwMrDsMDb0JDE4GBgC68/IPABu7AB1AAP+h8Mwgi90L7swehgAAZzvjKrnAIADJC0uZh5nIgaH/C6rAIACpCAwYkIgBYZD/wCAAiQRGAwALZhaWCKKgAYGZ/+AIAMAgAIgEd/jpDBiAiAFhhv/AIACJBAYDAAtmFjYGDBqBkP/gCADAIACIBICIBYCIAVZI/owVVlcADAJGEQAAe1VQU8Q7lZCS9NF5/+CZEQwI2qjAIADoCgwLrQgMTIYGAKr3AAtA4GCRYk8AG6qLuwvMzGxLiJeY1wbv/1c64Ub8/3xSHfAAAAA2YQAMiL0C/QOJAQwODA0MjAz6pdz/LQod8AAANmEADAiJAQwPDA4MDQwMDAsMauXa/y0KHfAAAMg2yz82gQCioAqBZf/gCABxVv8MhmkB8sEQDA4MDcKgCLKgwKKgD+XX/y0K3MqCARCR8/+CSQAHaBMMqgt3gVj/4AgAVtf8fLJGAAB8Uh3wNkEAJfv/LQrcSoHp/4IIACfoCoCDBHzZgCmTRgAAfOId8AAA2E7LPzaBAIH+/70CgggMfPKsSLlBpfX/uEGMOnxSxgUAqQEMDwwODA0cjKKg2CXQ/1Z6/mX6/y0KHfAA6E7LP/BOyz82YQBh/f+IBoBLQYCLVMyIrQTl+v+MGsYfAHHo/4IHDBZIB1InABaFByXw/4xKfFqGGQAAeBcMGHB0wlCIEXBwBIBVYxB3EQwCTAggNcCAM2MMCIkBgen/0OMRKtiioAKCoITg4PQMD8KgECC3ICCok6XH/1Zq+zoiVzLMqQEMDwwODA0cjL0EHAolxv9W2vll8P+MukYAAHz6Jb//LQrGAwCIBgwCgtgIiQZi1ggMCIkmHfA2YQBBwf9tA4IEDHz3FjgIDAiAshFYBAwPiQEMDgwNHIywuEGioBMlwf+MOnxXhhgAZeb/fQpWqgWBlv88CYIIAJCIEBz5hzlIDBhQiBGAVWOIFICCwoAwBBAzEQwCxgkAIEXAgERj0JQRILMgkJD0mQEq9gwODA3CoBiAuxGioANlu/9WSvpKIkwIVzLShgAAAHzHLQcd8MxOyz/MNss/zD7LP1wcAED0EQBA6BEAQGgcAEB0HABANmEBgff/DAWYGEgIiCiSYR6CYR+IMgwGiBjgCAAMCK0BgmEagfL/4AgADAgyIR6CYRzGNACIMrLBbIgIosFY4AgAggFsvQqMKAYGAACcuoIhFmZIDwxMosFogeX/4AgAZ7UBG1WIMogY4AgADAhXNgJQhsCA+ECAhUGAhxCCYR0WWAiCIR+Ac2OCIRxWWAQGDwCx1P9Aq0GCYSDl6v/8OoIhIECwpMLb+ICXwMDAYJDMY6HN/5HL/4qqurnCYSGBzP/gCADCISGCISDKRMqIdzi/BgUAocT/cMcgsqAAgcX/4AgAgiEdgmEcsb//zQcQoSCBwf/gCACIMqG7/4govQfgCABwM8AbZoIhGpIhHgwXMHODl7gChsb/VnfxvQGiwViBtv/gCACCIRycOILBWBwJdokMoggAfPuwqjCiSAAbiIgyHAuIKKLBWOAIAAwCHfAAAAAAAgAYAAxgIAAMYOhAAmDgQAJgCEACYAxAAmAgQAJgJEACYChAAmAsQAJgMJAAYDiQAGA0kABgLJAAYDyQAGAokABg///B////P/joGgBAGBsAQLgaAEAMGwBAoBoAQJQaAECsGgBANqEADDIwoyAgIhEmRALGRgHlkv+RIP8MGFCIEYkJTAiJGY0Jkd3/mSiRGv8MCIJJDIH7/nz5kkgArNqg8FQs+aA2VPe5AoYfATe5AgYeAaBiVaAsVKBIVWC5YiCpYrCqIFY6Rke5DUYXAQyUDLIM0wym8qAMocn/TAvAIACYCoFL/rCZIMAgAJkKkcX/cUr+wCAAqAkMPLCqIMAgAKkJwCAAqAmyr7+wqhDAIACpCZG9/wx6wCAAqQmRu/8MCsAgAKkJwCAAqQixOv7AIACpB8AgAKkLsbX/wMwBwCAAyQuxtP8MHcAgAKkLsbL/MN0BwCAAqQuxMf7AIACpC7Gu/8AgAKkLsa3/wCAAqQuxrP/AIACpC7Eh/sAgAKkLwCAAyAvQzCDAIADJC8AgAMgL0R3+0MwQwCAAyQvAIADICwwdIN0B0MwgwCAAyQvAIADIC9ET/tDMEMAgAMkLJq8CRlIAssPzVjsUwsL1DBvAupMMGMLG9sCog6CrEKCgdBaqEqLE91ZKEqGP/3zzwCAAiAoy05AMFCBEETCIEECIIMAgAIJqAKKgC4GP/+AIAAwroqALgY3/4AgAoYP/wCAAiAowiBBAiCDAIACCagCioA2Bhf/gCAAMK6KgDYGD/+AIAKF6/8AgAIgKMIgQQIggwCAAgmoAoqAMgXv/4AgADCuioAyBef/gCAChcf/AIACICjCIEECIIMAgAIJqAKKgCoFx/+AIAAwroqAKgW//4AgAoWj/wCAAiAowiBBAiCDAIACCagCioA6BZ//gCAAMK6KgDoFl/+AIAKFf/8AgAIgKMIgQQIggwCAAiQoMmoFd/+AIAAwrDJqBXP/gCAAMuoFb/+AIAAzKgVn/4AgADKqBV//gCAAM6oFV/+AIAAyagVP/4AgADNqGMwAADOryQRAyQREiQRJiQRNCQRSiQRUMDNLBEMqtogoA+aHJkamBgUj/4AgAqIGBQ//gCACogQwrgUH/4AgAyJH4oRvM0sEQZmzQrQ8MDQwMsqBl8mEIgT3/4AgADA0MDLKgZyCiIIE5/+AIAAwNDAyyoG6tBoE1/+AIAAwMsqBmrQOBM//gCAAMDQwMsqBorQSBLv/gCAAMDQwMsqBpDOqBKv/gCACogYEm/+AIAK0CgST/4AgArQaBIv/gCACtBIEg/+AIAAzqgR7/4AgArQOBIP/gCACBDP8MGqLaEMAgAKkIgQn/kYf9DATAIABJCIKgwcAgAIkJwCAAiAehDf+R+/6giBCQiCDAIACJB8AgAIgHoQj/oIgQoqABoKoBoIggoqCIotoTwCAAgmcAgXr94AgADA9JAQwODA0MDAwLoqD/ZV3/VpoNHAqi2ieBcv3gCABlgv9WOg2RJP4MGIJJDIKvoKJBEakBgkEQDA8cDtLBEAwMsqAAHPrlWf+ManxaBioAAAAAfPiCQReywReioKClev9Wav5iARdWtghiQRaywRaioLBlef9WGv2CARYciZCIIJKvsJJBEIJBEWkBDA8cDtLBEAwMsqAAoqAfpVT/Vpr6YkEQssEQoqCw5XX/LQpWivmCARA3aJJHaI8MCIJBF4JBFgwIglEIgkESHIiJAfLBEAwODA0MjLKgAKKgn2VQ/wwHnOrGDQAAfGqGAgCir5wGAQAAAKKvzjwSqQVgIhGGEgAAAHIBEoIBEYB3EYB3IHCIdIB3EYB3IGIBEHBw9LLBF6KgwCVu/7LBFqKgoKVt/4IBFwBmEYCIAXCIIGCIIIkFggEWgkUEDBiCVSId8AA2gQAMMq0DICIRZkRYJUD/QdX9DAiSBAyJQcxpPBJgIhFGEACAuhGJAQwPDA4MDRyMsLhBHDrlRf9W+v1la/9Wmv24BCwIiQHywRAMDgwNHIyAuxEMOuVD/y0KVtr7osEQ5Tr/qQUd8DaBAAwyICIRJlQCRiUAIbv9ggIMzGg8EmAiEUYhAK0DZTj/TQqiAwQMCQwYgDQRoImTMDhBgIBgmQEMDwwODA0cjL0DHDqCQRCCQRGCQRKCQROlPf9W2vslY/9WevvlYP9WGvuIErgCgITCgIAEEIgRqQEMDywO0sEQHAywuCCioISlOv9W2vipAQwPDA4MDRyMvQMcCmU5/1aa96Vj/y0KVhr3HfAAAADAAACkozdANkEAIf3/ZrRDkZD9DBiYCTwSUIgRYCIRh5kxi6OlLf98+QuKkJS1IfT/TQqHOR0woyBlLP8tCkuj5Sv/gej9KQipGEkoge3/DAKCZRId8AA2QQAMMiAiEWa0JDCjIKUp/6BwpE0K3GdLo+Uo/4GG/QwZSQipGILYCHkokkgMDAId8AAANmEAHJIM+FAiEUc4AkYoAHF9/SKgY1LXCIIFDHAiERb4CK0DOQEioMmlJP8yxPCAIhE3mnyIFzc4d5gBYqDvgskQmkS9CMYBAKIIABuIoGYwR5j0osn8smEAIqDBZSH/gCIRp5ZLaAFGEAAAqCWBZv1C2vhAQGAwRGOqqM0EvQaBuv3gCACIJZgXioRAmcCZF4klkqf/h7kOJVf/LQqMagwIiSWGAgAASmZAM8BWs/sMAh3wNkEAIa//ZkRagVH9IqBjQtgIggQMcCIRFogEgU39Iaj/eBj814gkrGihSv3C2PjAwGCyoP+AqoCBoP3gCAAMGFCIEYkkJVH/LQqMOnkkhgQAoT/9HAzC3AiyoACBl/3gCAAMAh3wAAA2QQAMFwwCAHcRrQIlSv+MWqUW/4YBAAAiwkB3kustCh3wAAA2QQAMMiAiEWaEOjCjIGUS/00KS6PlEf+glCAQmRHsSUA7QaBB5aBEETpEhgQArQOlRf8yw0AWegDlEf8tCgYBAEeT6QwCHfDILss/NkEADDKtAyAiEWZEPJEL/QwYmAlQiBGHGQo8EmAiEcYJAAAAACUM/zH1/00KvQNlUP8tClYq/kkFHAy9A0ulgWf94AgAHAiCVSId8A==",
            text_start: 1077386912,
            bss_size: 10288,
            handlers: {
              "0xD5": 1728,
              "0xD6": 3056,
              "0xD7": 3160,
              "0xD8": 3336,
              "0xD9": 3416,
              "0xDA": 3468,
              "0xDE": 3648,
              "0xDB": 3752,
              "0xDC": 3788,
              "0xDD": 3864
            }
          }
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp32s31.json
  var esp32s31_exports = {};
  __export(esp32s31_exports, {
    default: () => esp32s31_default
  });
  var esp32s31_default;
  var init_esp32s31 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp32s31.json"() {
      esp32s31_default = {
        entry: 788537886,
        text: "t6cAL5OHBwCDxgcAEWaTBQYRs4a2AjcnAS8TB4cIupayloPGxhCR6oPGBwCzhrYCupY2loNG1hCFyoPGBwAFRpFlFY6RZhN29g+ThgYRswbWAgFFupauloPFxhCd5YPG1hCF5iOAxwCDxgcAEWYTBgYRs4bGApFlupauliOkBhADxQcAMwXFAjqVgoC3pwAvA8cHAJFmE4YGERN39w8zB8cCtycBL5OHhwiThXYQupe2l2P2pQAFR6OG5xCCgCOkpxAFRyOG5xCCgLenAC+ThwcAA8cHAIVGEWWZjpP29g8TCAURs4UGAzcnAS8TB4cIupWqlQPG1RAJxqOA1wAJRYKAA8YHADMGBgM6liqWA0bWEBHGA8cHAKOA5wDNtwPGxRAJxqOA1wAFRYKAg8YHALOGBgM2lzqVA0fFEAFFddcDxwcAo4DnAMW3t6UAL5OFBQADxxUAkWYThgYRMwfHArcnAS+Th4cIPpc2lyMkBxADxxUAMwfHAj6XNpcjBgcQA8cVADMHxwK6l76Wo4YGEIKAUcEBESbKt9QBL5OEhNucQCLMSshOxlLEKoQGzhMFAAwzCbQAEwoADIKXkwmwDZxAYxWJAhMFAAyCl7enAC+ThwcA3EORw4KX8kBiRNJEQkmySSJKBUUFYYKAA0UEAGMHRQFjDDUBgpcFBNG3EwWwDYKXnEATBcAN/beCl5xAEwXQDdW3goC3pwAvk4cHAJRH2Edj/OYAmEuURxOGFgCQx7MH1wAjgKcAgoCDxgcAEWYTBgYRs4bGAjcnAS8TB4cINpeRZjaXhUajBtcQI6gHACOqBwCCgEERIsQ3pAAvEwQEAFRIBsYFR6qHY4PmAglGY4bGBJHqkwYADGMX1QAcSIHHIyQEAFjIskAiREEBgoATBwAMYx3lABxEiccIRPE7IygEACMkBAAjKgQA8b8TB7ANYxLlAolHXMj5t1jIkwbADRMFAAxjiNcAkwbQDWOY1wATBbANIkSyQEEBLbeDRgQAEWYTBgYRs4bGArcnAS+Th4cItpeRZraXo4bnECMoBABdtwNHFQCDRwUAIgddj4NHJQADRTUAwgfZj2IFXY2CgEFlEwUF8IKAt6c4IJxHN6c4IBzLk/cXEJXLQREixEBPJsJKwAbGE3T0D4FEOoljmIQAskAiRJJEAklBAYKAAyUJAIUEE3X1D/U11beCgLcXOSDYR0ERIsQmwgbG2Mu+hBOERwAcQJGLkeeyQCJEkkRBAYKAiEATdfUPbT3lt0ERBsapMbenAC+yQJOHBwARZ4jLEwd3ENjHQQGCgAERIswmygbOI4AFAKqELoTtMRHJKsbxNzJFiUdjG/UAhUcjAPQAAUXyQGJE0kQFYYKAN6YALxMGBgCDRxYAkWaThgYRs4fXAjcnAS8TB4cIkWW6l66Xg6eHEANFFgCcwDMF1QI6lcm34bYBESLMBs4jgAUALsYqhEkxskUZ5e03AUXyQGJEBWGCgIlHYxb1AIVHI4D1AO23N6YALxMGBgCDRxYAkWaThgYRs4fXAjcnAS8TB4cIkWW6l66Xg6eHEANFFgAcwDMF1QI6lV2/AUWCgDcXUCAcQ72L9f8cQ5P3Bw/1+4KAARFOxrcZUCAizCbKSshSxFbCWsAGziqLLooBRAFJk4TJArcKAAjZNyOgBAAjoFkBg6cJAPX/nECFi53PBUWX8H8A54CAtJMHFAAzt4cAOpk+hONqSf1jFCoB4+Zn/TcFABAlBfJAYkTSREJJskkiSpJKAksFYYKAAUXttwERJspOxrFktxk5ICLMSsgGziqEAUmRCZOEBDUFRZfwfwDngMCug6cJAImLge8FCeMWmf4FRfJAYkTSREJJskkFYYKAtxc5IIDDAUXtt0ERIsQmwjcUOSCxZErABsYBSREEk4QENQVFl/B/AOeAIKocQImLgecFCeMXmf4cQLJAkkST5xcAHMAiRAJJQQGCgANXJQCRR2MQ9wQ3pQEvEwWFKo1nqpcDx1ewsWeThwdgBccYQbFnDeMNZkEREwYGsYFFBsaX8H8A54Cg7LJAgUc+hUEBgoCxZz6FgoAZcaLcptrO1i6EqomyhIFFEwagBEgINsaG3srYl/B/AOeAYOmyRgFGmcoD10YEkwcABDqGY/PnAD6GQgZBgpMHpgATmQcBhUcjCvEAkwcmACML8QCjCoEAE1kJAYFHkcKcQj7MYAiRzoPXRgSZyyKFk4VGADLGl/B/AOeAAOQyRjKUk9eEACMA9ACDp4kAowCUAMqFSAiCl/ZQZlTWVEZZtlkJYYKAQREixDekAC8TBAQAtwcILxBMA6WH+5MFxAEGxpfwfwDngIA6skAjLAQAIkRBAYKAt6cAL5OHBwCUTxOHFgCYz7aXI46nAJMHAARjGfcAQREGxn03skABRUEBgoABRYKAF/N/AGcAQ5QBEQbOIswmyvFXY5/1AjekAC+qhBMEBAAmhZfwfwDngGA0Y0egAPJAYkTSRAVhgoAFRmwAJoWX8H8A54DgMnxMA0XBAIKXyb/9V+Oe9fxwAIlFAsaX8H8A54AANDJHt6cAL5OHBwAZ57RTBUZjlMYAI4LXBrjTRb9BESLEAEUGxiKFpT4Z6RMFRACFPiqEAUWX8H8A54CAjAKUskAiRAFFQQGCgLcHCC8DpQf+F/N/AGcAA5sBESLMKoQFZRMFhTgGzi7Gl/B/AOeAwIWX8H8A54AA8rJFEgWzVbUCIoUuxpfwfwDngMCHskUihZfwfwDngECHYkTyQAVlEwWFOAVhF/N/AGcAA4IIRUERBsb1NKqFAUVFN7JAAUVBAYKAg0cFA3lxqoUFRT7IKsacVaFGBtY+xNxRPsKcUT7Ag6jFAQOohQGYSZBFzEGTBwACl/B/AOeA4IqyUEVhgoCzZ8UAjYvN67enAC+Dx1cGWXGG1qLUptLK0M7O0szWytrI3sbixObCvc+qhAllLokTBQVxgUUyhBkxtwcAEKUHEelBSwVKkUsxTKFKkwwAAgXggUe2UCZUllQGWfZJZkrWSkZLtksmTJZMPoVlYYKAooljc4sAwUmTlzkAaAAmzkrYUsZeyGLKVsxm0FbSAtQC1j7aUtwjDgECMwQ0QRU3TpnOlHW3l/B/AOeA4IRV0bcHABCRB3m/twcAEIkHPoWCgFVxosUARabDhsfKwU7fUt1W21rZXtdi1WbTatFuzxMBAYATAQGAqoQTBYQARTqFZ2PtpxAqjCKFVTKqihMFRABxOtxEqowTCgEJ3ENmiYFLgpcIGCMmCvgBS5fwfwDngADhEU1jEwkCgyfK+GPvlwEIEAwYl/B/AOeA4N/cRMFFCBCcR4KXAUW5oNxEkwWxAQgQnEOCl4NHuviqhbHP3ETcQ4KX4wIJ/OMRe//iiWNziQHKiZP3OgAThjkAPpYgAXGaooUT9cr/PsaVPbJHMcExZRMFBUCFYhaRvkAuRJ5EDkn6WWpa2lpKW7pbKlyaXApd+k1pYYKAVdWDJwr545mn92qGaAiX8H8A54BAqIULebezDfQAicvuhU6GIoWX8H8A54AAp6KNTobuhQgYl/B/AOeAANTcRM6FboWcR86aMwk5QYKXBQsxvzFlabd5cSLUJtJK0E7OUsxWygbWEwEBgBMBAYCFR66EqooyiSMA9gABRIVpDAh9WmN9lAIzhoRAY/PJAAVmMwVUATLGLsR9Mx3tMkaiRYFHCYIuh2MV9gCFZz6U0b8UQxEHY4BGAyMACQABRYViFpGyUCJUklQCWfJJYkrSSkVhgoCFB8G/MWUTBQVAxbcDVyUAwUdjF/cKdXEixQBFBscmw0rBzt7S3Nba2tgTAQGAEwEBgCKFLovv8K/9E3rF/xN5NQATBUQA7/Cv/KqEKAiX8H8A54AAxYVqkwkBB4XkWoUsCJfwfwDngEDEAUWFYhaRukAqRJpECkn2WWZa1lpGW0lhgoAzBJkAY/OKAAVkDQRxmCKGzoVShek5DeUzBiRBY/PEACaGs4UpASgIMsaX8H8A54BAvzJGIpoBSZGMeb8xZYKAMWUTBQVATbddcRFHOshJRzrKIUeFRzrMKs4TBwACaACGxj7GOtAC0i7UMtYC2ALaPtwjDvECLTm2QGFhgoC3pwAvg8dXBjlxBt4i3CbaSthO1lLUVtJa0F7O8c+TB/Y/M7fHAFoHqYO6lx1nEwcHUzOL5wKqhDKEs7vnAqXCs2TFAL2INwUAEA0FneiX4H8A54AgTpfgfwDngCBRqoc3BQAQietahd6F7/BfhA3FNwUAECUFKsaX4H8A54DASzJF8lBiVNJUQlmyWSJakloCW/JLIWGCgHncOT7Rv66JWoXehe/wv4AB6RMKABCTCgACGeQBRfG3NwUAECUF0bcT+fQPMwkqQaKHY/SKAJMHAAJj8ycBPonFNM6FJoUTFjkA5TVahd6F7/Bv/HH1ypnKlDMEJEF1v5HKl+B/AOeA4EJN2TcFABAhBaW/l+B/AOeAQEX9t11xpsKqhAllysATBQVxLomBRYbGosTv8C/4He0qhFE0FUc6yCFHhUc6zGgAEwcAAj7GSsomzjrQAtIC1ALWAtgC2j7cIw7xAtE8tkAihSZElkQGSWFhgoA3BAAQJQT1t3lxXsZixK6LKoyBRQFFBtYi1CbSStBOzlLMVspayGbC7/CP8RXBtwQAEKUEslAiVAJZ8kliStJKQkuySyJMkkwmhZJURWGCgIOpCwCqhOOPCfxBZAMpDABj5okAkxcJAcGDnc+TF0kByeOBRwVkN6cALwNHVwYdx5MFwA2Z45MFEAJKhTE/RfEimbOHiUAztIkAfRQjICwBfYwjoIsAebeFR/G3twwAAROL/P83GlAgM3tpAZMKSgCRz2Ey7/CP5rcHgAAjoGoBIyD6AIMnCgD1/12/vTLv8O/kI6BqASMgmgGDJwoA9f9Ft7cEABCZBDW/eXEi1DfUAS8TBIQqgyfEsAbWJtKZ5wFFslAiVJJURWGCgLekAC+ThAQAg8dkBrnjtwcIL4OnB/4DJYSwEwbxAcxHLsbRPmn5g0fxAbJFhcMDJ4SwgyfEsC6XIyTksD6HY/P1AC6HmY8jJvSwdbeFRyOD9Aa31QEvN9UBL5OFRdsTBQXbaTVB2bcHAPDdFz6VWdExZRMFBUBBtxP3tf/BR2MX9wx5cSLUN6QBLy7GBtYTBIQqJtJK0KqETs5SzFbKMopayO/wL74IwKqJE4VEAO/wb71IwCqJE4WEAO/wr7wIxCqLE4XEAO/w77uyRUjE0UeqigFFY5j1ABOFBAHv8I+6MzWgAA1nIpeFRyMCp7CjAvewYwgKADMJaQMjKgQAIygkAbcHCC+Dpwf+3EczBvBA/RfOl9aXs/bKAPGPlY8jJvewt6cALyMk17AjgwcGRT0BxTFlEwUFQLJQIlSSVAJZ8kliStJKQktFYYKAMWWCgHlxTs63qQEvk4mJKlLMA6rJACLUDWQm0krQBtZWyiqJroQumk6UgyeEsGPtRwOZzINHRLADpckAocezZ5UAvYuFRp3jJobKhfk+Ge2DpwkAAUWFjyOg+QCDp8kAppcjpvkAMaAtNWHRMWUTBQVAslAiVJJUAlnySWJK0kpFYYKAk3c1AJHnk/c0ALHjgUZdvxN6xf8zBKpAEQRj84QAJoSTCsEAfVcihsqFM4X6ADrGl+B/AOeAIEOBRhFG1oVShZ02XfEimREKM4SEQCGgE3rF/yaEk3rE/2OMCgCBRlaGyoVShYk2SfFWmTMEVEFWmjHc/VcihsqFaAA+xpfgfwDngGA+gUYRRmwAUoU1v11xVtqDKoUAWtiGxlaFosSmwsrATt5S3F7WYtTv8K+gKosThUoA7/APoAnpt6cALzfXAS+Th4cIIy732rfUAS+3qwAvt6kBLxM4FQBaiQVEk4SE2xOKiwiTiYkqYwQJAGNIgAAxZRMFBXB9hGGNaaDYQKFnSs4zB0dBmY8+zIOnCQFjdPkAE2goAELG1Tk14TJI2ECTBQsBs4UlQTelAS88CNaVk4aLCHAIEwXFK5fgfwDngCD2zEDiR3JMKoS+lYOnCQHMwLOHh0EjqPkAtycBL5OHhwhj8/UAAemzhUVBUoUBPRnlI6JEATMJiUEBSLW3MWUTBQVAtkAmRJZEBknyWWJa0lpCW7JbIlxhYYKAg1UlALenAS+Dp4cqwRXCBcGBY/O3AL6FCEVBBdmzFXG3pwAvN9cBL6LNhs+my8rJzsfSxdbD2sFe32LdZttq2W7XgBGThwcAEweH22Po5x6X4H8A54DA5hnFA0eFAZFHBUljDvcAl+B/AOeAYOUBSRnFA0mFAW0ZEzkZAAYJl+B/AOeA4OPxZZOFBSAByRxB8WWThQUgY1PwAL6FN0dwIFxbtwYA0JYHlYPVj1zbt3ZYINhCE3cH8NjCmEYTZxcAmMbcRpP3B/CT5ycA3MacSpP3B/CT5xcAnMqcQpPnNwCcwthKk4dGARNnFwCYw5hDBYt1/yMutPKX4H8A54BAQbdHDwCThwckM1X1ArcKCC+X4H8A54BA0wllEwUFcZfgfwDngODRgyXE8wFF7/BPygFFgUWX4H8A54DA7LcXUCCYT7cGAIBVj5jPl+B/AOeAoOSDpwr+cUeIQ5N39Q9jY/cORUe3BQAEY3b3DoVFs5X1ALcHAAFj77cMQWaTB/b/EwcAEIVml+B/AOeAYN+FR2MI+QyJR2MC+R4JZRMFBXGX4H8A54DAyQFFl+B/AOeA4My3pzgg+FP9do0GdY8TZ4cC+NP4UxNnFwD407enOCCTh4cJBUeYw5hDBYt1/zenOCBcU7cVAC8BRpP3B/CT5wcCXNO3pzggfVeYy5OFxTMVRZfgfwDngGA3t6c4INhHEwUAAhNnFxDYx5fgfwDngGA2txcAL5OHR3E31wEvIyz32renAC8jogcAxagjoAcAkQcptRMHkAO3BQAEY5TnALcFAAK3pwAvBUejgucGMb+3BAgvt6cAL8VJk4cHAAOlhPs+iiOkNwe3FwAvk4eHJhMGCgaJRSMu+gQjLAoAIwIKBpfgfwDngOBhToaTBTAGAUWX4H8A54BgLMqFToWX4H8A54AgKrcVgC8BRpOFxbFOhZfgfwDngGArA6WE+7cVAC+ThcVxl+B/AOeAIF0DpYT7l+B/AOeAYFsDpYT7l+B/AOeA4Fm3BzAgmEc3BQIAE2cXAJjHl+B/AOeAoCe3FwAvk4dHbjfXAS8jLPfatxcAL5OHR2sjIvoA7+Cf6LdXQUmTh/eEkUUTBUT0IyL09O/gP8W3pwAvk4cHALfZAS832gEvIy708pOJyeATCgrckwU09BMFhPTv4J/mg0c09KqLpc/v4H+95bdFRsqFAUWX4H8A54CAHoVFRUWX4H8A54BAHLcXOSB9V7cVAC/YywFGk4UlOEVFl+B/AOeAAB23FzkgmEs3BQIAE2dHAJjLl+B/AOeAABy3FwAvN9cBL5OHJ1MjLPfatxcALzenAC+ThwdYIyL3AIm3YwsFWINHBQCDRBUAkcsxZoFGEwYGMKaFToXv8K+AtbcDSzUAg0clAAMnhPQiCzNr+wCTB4sAYwX3AIFGMWbhvxEF7+C/zoMnxPMTjIsAIwiU9PBXowgE9CMZZPUjKqT0IyyE9SMuNPWqjBnKgUamhU6F7+A/+4MnxPMjpgcGMbcTBsAEgUUTBUT3l+B/AOeAwOTRR2PglwKFR2P7lwKTh+T/k/f3D0lHY2/3AooH0pecQ4KHkwcgDWOC9ERj4ZcCkwcADWOE9ESTBxANY4X0RIMnxPMxZRMFBTDo11WikwcwDeOE9OqTh7QCk/f3D2lH42D3/hMGwASBRRMFRPeX4H8A54CA3ZOHtPKKB86X3EeTBkT3WobihSaFgpeDJ8Tz6NeDJ8T70c8DJ8TzPNtRqJMHQAJjGPs4HUsDJcT1gUYBRqFFfRvv4P/t4xgL/oMnxPMjpgcGdagBRtqFYoXv8C/8qai9R2P5Zxu31wEvg8fX2mOEBxhBG2KFQgvv4B+7E1sLAWMVZQ+BRxMH8A5j7GcBY57sLrcnAC+ThwcgAyfE8zzbraCzhvsAg8aGAYUHNY/xvxMFBPXv4B/igyfE8+jXIcl1qMFHYx77LmKF7+D/tYMnxPPo2xOFywDv4B+1gyfE86jfM4VrAe/gP7SDJ8Tz6N8ThUsB7+Bfs4MnxPMDJ8TzI6CnCIVHIwL3CCMmBwaTBkT3AUamhU6F7+Cf4IMnxPMjpgcGvFvjgAfWEwUE9YKXgyfE8+jXI6gHBrGzvUdj+2cNgyfE84PHRwjVx2KF7+C/rYMnxPMqjPxbY+inAEEbQgsTWwsBYwZlAwMnxPO1Z5OHB5A1ZXzXEwUFkCqGgUamhU6F7+Df2YMnxPMjqAcGcbeDJ8TzKoaThYsBA6UHCBOLBwiX4H8A54Agw4MnCwADJ8Tz4pcjIPsAgyfE8/xbs4eHQXzbkbehR2Mb+x6DJ8Tzg8dHCIXDgyfE81FGgUUThUcHl+B/AOeA4L63FwAvk4dHeV21AyfE87Fnk4cHYDFlfNcTBQVglb9jBQsAk3f7AJnLAyfE87Vnk4cHgDVlfNcTBQWAmb+TXUsA/VwBSwMshPWTF0sAPpxihe/g354qjRMFTADv4D+eIyyk8hMFjADv4H+dqosTBcwA7+DfnJfQfwDngOBugyeE87P3dwFjipsBgyYNAJPL+/+z+9sAs+d3AQULIyD9AJMXCwHBg+Pgt/tdu5FHYxT7EmKF7+C/mBxBIyr09k2zkUdjGvsQYoXv4H+XgUWX4H8A54CghWmz4UdjHvsOYoXv4P+VKosThcsA7+BflSMmpPIThQsB7+CflCMopPIThUsB7+DfkyMqpPIThYsB7+AfkyMspPIThcsB7+BfkgMnhPODJkTzAyYE84MlxPKqh1qFl9B/AOeAIHfjAwXSAyfE87Fnk4cHQDFlfNcTBQVAibWhR2MR+wi3JwAvk4dHgoG7BUYhs71HY/dnB7fXAS+Dx9fa44wH6GKF7+BfjF6VkwfwDmMZdQFjnPwAtycAL5OHBw8xuwPHiwGFC7mP3bcDJ8TzsWeThwcQMWV81xMFBRDFs5MFhPcTBQT17/Dvh4MnxPPo18FHIxz0+iGziotjCQsAXoEDJ8TzsWcxZXzXTbsTBgT2gUUBRZfQfwDngCBgbfFRRpMFBPYTBYT3l+B/AOeA4J7RRyMc9PqRucFH4xP7/LcnAC+Th6eTUbmX0H8A54CgZBG/oUfjFvv6YoXv4P+AKosjJqT0E4XLAO/gH4CDpwr+IyCk9txHM3v7AuMTC/gzd/UCPf8Ti/f/KpszW/sC9WeThwdMgUszC/sCgycE9oHHs2d7AZHnWoXehe/g/5VdvZMFBPYTBcT07/CPoQVFl9B/AOeAAE2TNxsAs4v7QH0b6beFR+Mf+ZyDJ8Tzg8dHBuOJB5yDJ8TzqFcjggcGMxWpAJfgfwDngMC9CWUTBQVxl9B/AOeA4EiX4H8A54Dg+7cHcCCYRzcFAIBtm5jHl+B/AOeAAPCX4H8A54BA9AFFl9B/AOeAoEutug==",
        text_start: 788533248,
        data: "FBcAL4igAC9CJwAvTicAL54nAC+wJwAvtigALyooAC8aJwAv+CgAL4QpAC+wKQAv0CYAL5gpAC/QJgAvKioALzoqAC8+KgAvnicAL4wqAC+mKgAv0BMAL0oRAC+SEQAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAvNBMALzQTAC80EwAv",
        data_start: 788647352,
        bss_start: 788570112
      };
    }
  });

  // node_modules/esptool-js/lib/targets/stub_flasher/esp8266.json
  var esp8266_exports = {};
  __export(esp8266_exports, {
    default: () => esp8266_default
  });
  var esp8266_default;
  var init_esp8266 = __esm({
    "node_modules/esptool-js/lib/targets/stub_flasher/esp8266.json"() {
      esp8266_default = {
        entry: 1074840836,
        text: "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",
        text_start: 1074840832,
        data: "RM0QQCyB/j8AAAAAAAAAAAAAAQAAEAAAAAEAAP//AAD/////A9cQQFHXEECE1xBAKdgQQDjnEECF2BBA3dgQQCzZEEA45xBAB9oQQHzaEEAs2xBAOOcQQDjnEEDV2xBAOOcQQJveEEBv3xBAsd8QQDjnEEA45xBAU+AQQDjnEEBL4RBA/eEQQE3jEEAb5BBA9eQQQDjnEEA45xBAOOcQQDjnEEAN5hBAOOcQQCTnEEDw3BBA8tcQQDjnEEAs2hBAb9kQQDjnEEC15hBA/+YQQDjnEEA45xBAOOcQQDjnEEA45xBAOOcQQDjnEEA45xBAndkQQNjZEEB25RBAWMwQQHzJEED0yBBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAhMYQQITGEECExhBAAQAAAAIAAAADAAAABAAAAAUAAAAHAAAACQAAAA0AAAARAAAAGQAAACEAAAAxAAAAQQAAAGEAAACBAAAAwQAAAAEBAACBAQAAAQIAAAEDAAABBAAAAQYAAAEIAAABDAAAARAAAAEYAAABIAAAATAAAAFAAAABYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAEAAAACAAAAAgAAAAMAAAADAAAABAAAAAQAAAAFAAAABQAAAAYAAAAGAAAABwAAAAcAAAAIAAAACAAAAAkAAAAJAAAACgAAAAoAAAALAAAACwAAAAwAAAAMAAAADQAAAA0AAAAAAAAAAAAAAAMAAAAEAAAABQAAAAYAAAAHAAAACAAAAAkAAAAKAAAACwAAAA0AAAAPAAAAEQAAABMAAAAXAAAAGwAAAB8AAAAjAAAAKwAAADMAAAA7AAAAQwAAAFMAAABjAAAAcwAAAIMAAACjAAAAwwAAAOMAAAACAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAABAAAAAQAAAAEAAAACAAAAAgAAAAIAAAACAAAAAwAAAAMAAAADAAAAAwAAAAQAAAAEAAAABAAAAAQAAAAFAAAABQAAAAUAAAAFAAAAAAAAAAAAAAAAAAAAEBESAAgHCQYKBQsEDAMNAg4BDwABAQAAAQAAAAQAAAAFBQQAAgMHAAMDCwA=",
        data_start: 1073720940,
        bss_start: 1073643776
      };
    }
  });

  // node_modules/esptool-js/lib/targets/rom.js
  var ROM;
  var init_rom = __esm({
    "node_modules/esptool-js/lib/targets/rom.js"() {
      ROM = class {
        constructor() {
          this.FLASH_SIZES = {
            "1MB": 0,
            "2MB": 16,
            "4MB": 32,
            "8MB": 48,
            "16MB": 64,
            "32MB": 80,
            "64MB": 96,
            "128MB": 112
          };
          this.FLASH_FREQUENCY = {
            "80m": 15,
            "40m": 0,
            "26m": 1,
            "20m": 2
          };
          this.USES_MAGIC_VALUE = false;
        }
        /**
         * Get the chip erase size.
         * @param {number} offset - Offset to start erase.
         * @param {number} size - Size to erase.
         * @returns {number} The erase size of the chip as number.
         */
        getEraseSize(offset, size2) {
          return size2;
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp8266.js
  var esp8266_exports2 = {};
  __export(esp8266_exports2, {
    ESP8266ROM: () => ESP8266ROM
  });
  var ESP8266ROM;
  var init_esp82662 = __esm({
    "node_modules/esptool-js/lib/targets/esp8266.js"() {
      init_rom();
      ESP8266ROM = class extends ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP8266";
          this.USES_MAGIC_VALUE = true;
          this.CHIP_DETECT_MAGIC_VALUE = [4293968129];
          this.EFUSE_RD_REG_BASE = 1072693328;
          this.UART_CLKDIV_REG = 1610612756;
          this.UART_CLKDIV_MASK = 1048575;
          this.XTAL_CLK_DIVIDER = 2;
          this.FLASH_WRITE_SIZE = 16384;
          this.BOOTLOADER_FLASH_OFFSET = 0;
          this.UART_DATE_REG_ADDR = 0;
          this.FLASH_SIZES = {
            "512KB": 0,
            "256KB": 16,
            "1MB": 32,
            "2MB": 48,
            "4MB": 64,
            "2MB-c1": 80,
            "4MB-c1": 96,
            "8MB": 128,
            "16MB": 144
          };
          this.FLASH_FREQUENCY = {
            "80m": 15,
            "40m": 0,
            "26m": 1,
            "20m": 2
          };
          this.MEMORY_MAP = [
            [1072693248, 1072693264, "DPORT"],
            [1073643520, 1073741824, "DRAM"],
            [1074790400, 1074823168, "IRAM"],
            [1075843088, 1076760592, "IROM"]
          ];
          this.SPI_REG_BASE = 1610613248;
          this.SPI_USR_OFFS = 28;
          this.SPI_USR1_OFFS = 32;
          this.SPI_USR2_OFFS = 36;
          this.SPI_MOSI_DLEN_OFFS = 0;
          this.SPI_MISO_DLEN_OFFS = 0;
          this.SPI_W0_OFFS = 64;
          this.getChipFeatures = async (loader) => {
            const features = ["WiFi"];
            if (await this.getChipDescription(loader) == "ESP8285")
              features.push("Embedded Flash");
            return features;
          };
        }
        async readEfuse(loader, offset) {
          const addr = this.EFUSE_RD_REG_BASE + 4 * offset;
          loader.debug("Read efuse " + addr);
          return await loader.readReg(addr);
        }
        async getChipDescription(loader) {
          const efuse3 = await this.readEfuse(loader, 2);
          const efuse0 = await this.readEfuse(loader, 0);
          const is8285 = (efuse0 & 1 << 4 | efuse3 & 1 << 16) != 0;
          return is8285 ? "ESP8285" : "ESP8266EX";
        }
        async getCrystalFreq(loader) {
          const uartDiv = await loader.readReg(this.UART_CLKDIV_REG) & this.UART_CLKDIV_MASK;
          const etsXtal = loader.transport.baudrate * uartDiv / 1e6 / this.XTAL_CLK_DIVIDER;
          let normXtal;
          if (etsXtal > 33) {
            normXtal = 40;
          } else {
            normXtal = 26;
          }
          if (Math.abs(normXtal - etsXtal) > 1) {
            loader.info("WARNING: Detected crystal freq " + etsXtal + "MHz is quite different to normalized freq " + normXtal + "MHz. Unsupported crystal in use?");
          }
          return normXtal;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async readMac(loader) {
          let mac0 = await this.readEfuse(loader, 0);
          mac0 = mac0 >>> 0;
          let mac1 = await this.readEfuse(loader, 1);
          mac1 = mac1 >>> 0;
          let mac3 = await this.readEfuse(loader, 3);
          mac3 = mac3 >>> 0;
          const mac = new Uint8Array(6);
          if (mac3 != 0) {
            mac[0] = mac3 >> 16 & 255;
            mac[1] = mac3 >> 8 & 255;
            mac[2] = mac3 & 255;
          } else if ((mac1 >> 16 & 255) == 0) {
            mac[0] = 24;
            mac[1] = 254;
            mac[2] = 52;
          } else if ((mac1 >> 16 & 255) == 1) {
            mac[0] = 172;
            mac[1] = 208;
            mac[2] = 116;
          } else {
            loader.error("Unknown OUI");
          }
          mac[3] = mac1 >> 8 & 255;
          mac[4] = mac1 & 255;
          mac[5] = mac0 >> 24 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
      };
      ESP8266ROM.IROM_MAP_START = 1075838976;
      ESP8266ROM.IROM_MAP_END = 1076887552;
    }
  });

  // node_modules/esptool-js/lib/targets/esp32.js
  var esp32_exports2 = {};
  __export(esp32_exports2, {
    ESP32ROM: () => ESP32ROM
  });
  var ESP32ROM;
  var init_esp322 = __esm({
    "node_modules/esptool-js/lib/targets/esp32.js"() {
      init_rom();
      ESP32ROM = class extends ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32";
          this.IMAGE_CHIP_ID = 0;
          this.USES_MAGIC_VALUE = true;
          this.EFUSE_RD_REG_BASE = 1073061888;
          this.DR_REG_SYSCON_BASE = 1073111040;
          this.UART_CLKDIV_REG = 1072955412;
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612856;
          this.XTAL_CLK_DIVIDER = 1;
          this.IROM_MAP_START = 1074593792;
          this.IROM_MAP_END = 1077936128;
          this.DROM_MAP_START = 1061158912;
          this.DROM_MAP_END = 1065353216;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1061158912, 1065353216, "DROM"],
            [1065353216, 1069547520, "EXTRAM_DATA"],
            [1073217536, 1073225728, "RTC_DRAM"],
            [1073283072, 1073741824, "BYTE_ACCESSIBLE"],
            [1073405952, 1073741824, "DRAM"],
            [1073610752, 1073741820, "DIRAM_DRAM"],
            [1073741824, 1074200576, "IROM"],
            [1074200576, 1074233344, "CACHE_PRO"],
            [1074233344, 1074266112, "CACHE_APP"],
            [1074266112, 1074397184, "IRAM"],
            [1074397184, 1074528252, "DIRAM_IRAM"],
            [1074528256, 1074536448, "RTC_IRAM"],
            [1074593792, 1077936128, "IROM"],
            [1342177280, 1342185472, "RTC_DATA"]
          ];
          this.FLASH_SIZES = {
            "1MB": 0,
            "2MB": 16,
            "4MB": 32,
            "8MB": 48,
            "16MB": 64,
            "32MB": 80,
            "64MB": 96,
            "128MB": 112
          };
          this.FLASH_FREQUENCY = {
            "80m": 15,
            "40m": 0,
            "26m": 1,
            "20m": 2
          };
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 4096;
          this.SPI_REG_BASE = 1072963584;
          this.SPI_USR_OFFS = 28;
          this.SPI_USR1_OFFS = 32;
          this.SPI_USR2_OFFS = 36;
          this.SPI_W0_OFFS = 128;
          this.SPI_MOSI_DLEN_OFFS = 40;
          this.SPI_MISO_DLEN_OFFS = 44;
        }
        async readEfuse(loader, offset) {
          const addr = this.EFUSE_RD_REG_BASE + 4 * offset;
          loader.debug("Read efuse " + addr);
          return await loader.readReg(addr);
        }
        async getPkgVersion(loader) {
          const word3 = await this.readEfuse(loader, 3);
          let pkgVersion = word3 >> 9 & 7;
          pkgVersion += (word3 >> 2 & 1) << 3;
          return pkgVersion;
        }
        async getChipRevision(loader) {
          const word3 = await this.readEfuse(loader, 3);
          const word5 = await this.readEfuse(loader, 5);
          const apbCtlDate = await loader.readReg(this.DR_REG_SYSCON_BASE + 124);
          const revBit0 = word3 >> 15 & 1;
          const revBit1 = word5 >> 20 & 1;
          const revBit2 = apbCtlDate >> 31 & 1;
          if (revBit0 != 0) {
            if (revBit1 != 0) {
              if (revBit2 != 0) {
                return 3;
              } else {
                return 2;
              }
            } else {
              return 1;
            }
          }
          return 0;
        }
        async getChipDescription(loader) {
          const chipDesc = [
            "ESP32-D0WDQ6",
            "ESP32-D0WD",
            "ESP32-D2WD",
            "",
            "ESP32-U4WDH",
            "ESP32-PICO-D4",
            "ESP32-PICO-V3-02"
          ];
          let chipName = "";
          const pkgVersion = await this.getPkgVersion(loader);
          const chipRevision = await this.getChipRevision(loader);
          const rev3 = chipRevision == 3;
          const single_core = await this.readEfuse(loader, 3) & 1 << 0;
          if (single_core != 0) {
            chipDesc[0] = "ESP32-S0WDQ6";
            chipDesc[1] = "ESP32-S0WD";
          }
          if (rev3) {
            chipDesc[5] = "ESP32-PICO-V3";
          }
          if (pkgVersion >= 0 && pkgVersion <= 6) {
            chipName = chipDesc[pkgVersion];
          } else {
            chipName = "Unknown ESP32";
          }
          if (rev3 && (pkgVersion === 0 || pkgVersion === 1)) {
            chipName += "-V3";
          }
          return chipName + " (revision " + chipRevision + ")";
        }
        async getChipFeatures(loader) {
          const features = ["Wi-Fi"];
          const word3 = await this.readEfuse(loader, 3);
          const chipVerDisBt = word3 & 1 << 1;
          if (chipVerDisBt === 0) {
            features.push(" BT");
          }
          const chipVerDisAppCpu = word3 & 1 << 0;
          if (chipVerDisAppCpu !== 0) {
            features.push(" Single Core");
          } else {
            features.push(" Dual Core");
          }
          const chipCpuFreqRated = word3 & 1 << 13;
          if (chipCpuFreqRated !== 0) {
            const chipCpuFreqLow = word3 & 1 << 12;
            if (chipCpuFreqLow !== 0) {
              features.push(" 160MHz");
            } else {
              features.push(" 240MHz");
            }
          }
          const pkgVersion = await this.getPkgVersion(loader);
          if ([2, 4, 5, 6].indexOf(pkgVersion) !== -1) {
            features.push(" Embedded Flash");
          }
          if (pkgVersion === 6) {
            features.push(" Embedded PSRAM");
          }
          const word4 = await this.readEfuse(loader, 4);
          const adcVref = word4 >> 8 & 31;
          if (adcVref !== 0) {
            features.push(" VRef calibration in efuse");
          }
          const blk3PartRes = word3 >> 14 & 1;
          if (blk3PartRes !== 0) {
            features.push(" BLK3 partially reserved");
          }
          const word6 = await this.readEfuse(loader, 6);
          const codingScheme = word6 & 3;
          const codingSchemeArr = ["None", "3/4", "Repeat (UNSUPPORTED)", "Invalid"];
          features.push(" Coding Scheme " + codingSchemeArr[codingScheme]);
          return features;
        }
        async getCrystalFreq(loader) {
          const uartDiv = await loader.readReg(this.UART_CLKDIV_REG) & this.UART_CLKDIV_MASK;
          const etsXtal = loader.transport.baudrate * uartDiv / 1e6 / this.XTAL_CLK_DIVIDER;
          let normXtal;
          if (etsXtal > 33) {
            normXtal = 40;
          } else {
            normXtal = 26;
          }
          if (Math.abs(normXtal - etsXtal) > 1) {
            loader.info("WARNING: Unsupported crystal in use");
          }
          return normXtal;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async readMac(loader) {
          let mac0 = await this.readEfuse(loader, 1);
          mac0 = mac0 >>> 0;
          let mac1 = await this.readEfuse(loader, 2);
          mac1 = mac1 >>> 0;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32c3.js
  var esp32c3_exports2 = {};
  __export(esp32c3_exports2, {
    ESP32C3ROM: () => ESP32C3ROM
  });
  var ESP32C3ROM;
  var init_esp32c32 = __esm({
    "node_modules/esptool-js/lib/targets/esp32c3.js"() {
      init_esp322();
      ESP32C3ROM = class extends ESP32ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-C3";
          this.IMAGE_CHIP_ID = 5;
          this.USES_MAGIC_VALUE = false;
          this.EFUSE_BASE = 1610647552;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.UART_CLKDIV_REG = 1072955412;
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612860;
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 0;
          this.SPI_REG_BASE = 1610620928;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1115684864;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1006632960, 1015021568, "DROM"],
            [1070071808, 1070465024, "DRAM"],
            [1070104576, 1070596096, "BYTE_ACCESSIBLE"],
            [1072693248, 1072824320, "DROM_MASK"],
            [1073741824, 1074135040, "IROM_MASK"],
            [1107296256, 1115684864, "IROM"],
            [1077395456, 1077805056, "IRAM"],
            [1342177280, 1342185472, "RTC_IRAM"],
            [1342177280, 1342185472, "RTC_DRAM"],
            [1611653120, 1611661312, "MEM_INTERNAL2"]
          ];
        }
        async getPkgVersion(loader) {
          const numWord = 3;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const word3 = await loader.readReg(addr);
          const pkgVersion = word3 >> 21 & 7;
          return pkgVersion;
        }
        async getChipRevision(loader) {
          const block1Addr = this.EFUSE_BASE + 68;
          const numWord = 3;
          const pos = 18;
          const addr = block1Addr + 4 * numWord;
          const ret = (await loader.readReg(addr) & 7 << pos) >> pos;
          return ret;
        }
        async getMinorChipVersion(loader) {
          const hiNumWord = 5;
          const hiAddr = this.EFUSE_BASE + 68 + 4 * hiNumWord;
          const hi = await loader.readReg(hiAddr) >> 23 & 1;
          const lowNumWord = 3;
          const lowAddr = this.EFUSE_BASE + 68 + 4 * lowNumWord;
          const low = await loader.readReg(lowAddr) >> 18 & 7;
          return (hi << 3) + low;
        }
        async getMajorChipVersion(loader) {
          const numWord = 5;
          const addr = this.EFUSE_BASE + 68 + 4 * numWord;
          return await loader.readReg(addr) >> 24 & 3;
        }
        async getChipDescription(loader) {
          const chipDesc = {
            0: "ESP32-C3 (QFN32)",
            1: "ESP8685 (QFN28)",
            2: "ESP32-C3 AZ (QFN32)",
            3: "ESP8686 (QFN24)"
          };
          const chipIndex = await this.getPkgVersion(loader);
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          return `${chipDesc[chipIndex] || "Unknown ESP32-C3"} (revision v${majorRev}.${minorRev})`;
        }
        async getFlashCap(loader) {
          const numWord = 3;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const flashCap = registerValue >> 27 & 7;
          return flashCap;
        }
        async getFlashVendor(loader) {
          const numWord = 4;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const vendorId = registerValue >> 0 & 7;
          const vendorMap = {
            1: "XMC",
            2: "GD",
            3: "FM",
            4: "TT",
            5: "ZBIT"
          };
          return vendorMap[vendorId] || "";
        }
        async getChipFeatures(loader) {
          const features = ["Wi-Fi", "BLE"];
          const flashMap = {
            0: null,
            1: "Embedded Flash 4MB",
            2: "Embedded Flash 2MB",
            3: "Embedded Flash 1MB",
            4: "Embedded Flash 8MB"
          };
          const flashCap = await this.getFlashCap(loader);
          const flashVendor = await this.getFlashVendor(loader);
          const flash = flashMap[flashCap];
          const flashDescription = flash !== void 0 ? flash : "Unknown Embedded Flash";
          if (flash !== null) {
            features.push(`${flashDescription} (${flashVendor})`);
          }
          return features;
        }
        async getCrystalFreq(loader) {
          return 40;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32c2.js
  var esp32c2_exports2 = {};
  __export(esp32c2_exports2, {
    ESP32C2ROM: () => ESP32C2ROM
  });
  var ESP32C2ROM;
  var init_esp32c22 = __esm({
    "node_modules/esptool-js/lib/targets/esp32c2.js"() {
      init_esp32c32();
      ESP32C2ROM = class extends ESP32C3ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-C2";
          this.IMAGE_CHIP_ID = 12;
          this.EFUSE_BASE = 1610647552;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 64;
          this.UART_CLKDIV_REG = 1610612756;
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612860;
          this.XTAL_CLK_DIVIDER = 1;
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 0;
          this.SPI_REG_BASE = 1610620928;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1111490560;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1006632960, 1010827264, "DROM"],
            [1070202880, 1070465024, "DRAM"],
            [1070104576, 1070596096, "BYTE_ACCESSIBLE"],
            [1072693248, 1073020928, "DROM_MASK"],
            [1073741824, 1074331648, "IROM_MASK"],
            [1107296256, 1111490560, "IROM"],
            [1077395456, 1077673984, "IRAM"]
          ];
        }
        async getPkgVersion(loader) {
          const numWord = 1;
          const block1Addr = this.EFUSE_BASE + 64;
          const addr = block1Addr + 4 * numWord;
          const word3 = await loader.readReg(addr);
          const pkgVersion = word3 >> 22 & 7;
          return pkgVersion;
        }
        async getChipRevision(loader) {
          const block1Addr = this.EFUSE_BASE + 64;
          const numWord = 1;
          const pos = 20;
          const addr = block1Addr + 4 * numWord;
          const ret = (await loader.readReg(addr) & 3 << pos) >> pos;
          return ret;
        }
        async getChipDescription(loader) {
          let desc;
          const pkgVer = await this.getPkgVersion(loader);
          if (pkgVer === 0 || pkgVer === 1) {
            desc = "ESP32-C2";
          } else {
            desc = "unknown ESP32-C2";
          }
          const chip_rev = await this.getChipRevision(loader);
          desc += " (revision " + chip_rev + ")";
          return desc;
        }
        async getChipFeatures(loader) {
          return ["Wi-Fi", "BLE"];
        }
        async getCrystalFreq(loader) {
          const uartDiv = await loader.readReg(this.UART_CLKDIV_REG) & this.UART_CLKDIV_MASK;
          const etsXtal = loader.transport.baudrate * uartDiv / 1e6 / this.XTAL_CLK_DIVIDER;
          let normXtal;
          if (etsXtal > 33) {
            normXtal = 40;
          } else {
            normXtal = 26;
          }
          if (Math.abs(normXtal - etsXtal) > 1) {
            loader.info("WARNING: Unsupported crystal in use");
          }
          return normXtal;
        }
        async changeBaudRate(loader) {
          const rom_with_26M_XTAL = await this.getCrystalFreq(loader);
          if (rom_with_26M_XTAL === 26) {
            loader.changeBaud();
          }
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32c6.js
  var esp32c6_exports2 = {};
  __export(esp32c6_exports2, {
    ESP32C6ROM: () => ESP32C6ROM
  });
  var ESP32C6ROM;
  var init_esp32c62 = __esm({
    "node_modules/esptool-js/lib/targets/esp32c6.js"() {
      init_esp32c32();
      ESP32C6ROM = class extends ESP32C3ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-C6";
          this.IMAGE_CHIP_ID = 13;
          this.EFUSE_BASE = 1611335680;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.UART_CLKDIV_REG = 1072955412;
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612860;
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 0;
          this.SPI_REG_BASE = 1610625024;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1115684864;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1107296256, 1124073472, "DROM"],
            [1082130432, 1082654720, "DRAM"],
            [1082130432, 1082654720, "BYTE_ACCESSIBLE"],
            [1074048e3, 1074069504, "DROM_MASK"],
            [1073741824, 1074048e3, "IROM_MASK"],
            [1107296256, 1124073472, "IROM"],
            [1082130432, 1082654720, "IRAM"],
            [1342177280, 1342193664, "RTC_IRAM"],
            [1342177280, 1342193664, "RTC_DRAM"],
            [1611653120, 1611661312, "MEM_INTERNAL2"]
          ];
        }
        async getPkgVersion(loader) {
          const numWord = 3;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const word3 = await loader.readReg(addr);
          const pkgVersion = word3 >> 21 & 7;
          return pkgVersion;
        }
        async getChipRevision(loader) {
          const block1Addr = this.EFUSE_BASE + 68;
          const numWord = 3;
          const pos = 18;
          const addr = block1Addr + 4 * numWord;
          const ret = (await loader.readReg(addr) & 7 << pos) >> pos;
          return ret;
        }
        async getChipDescription(loader) {
          let desc;
          const pkgVer = await this.getPkgVersion(loader);
          if (pkgVer === 0) {
            desc = "ESP32-C6";
          } else {
            desc = "unknown ESP32-C6";
          }
          const chipRev = await this.getChipRevision(loader);
          desc += " (revision " + chipRev + ")";
          return desc;
        }
        async getChipFeatures(loader) {
          return ["Wi-Fi 6", "BT 5", "IEEE802.15.4"];
        }
        async getCrystalFreq(loader) {
          return 40;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32c5.js
  var esp32c5_exports2 = {};
  __export(esp32c5_exports2, {
    ESP32C5ROM: () => ESP32C5ROM
  });
  var ESP32C5ROM;
  var init_esp32c52 = __esm({
    "node_modules/esptool-js/lib/targets/esp32c5.js"() {
      init_esp32c62();
      ESP32C5ROM = class extends ESP32C6ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-C5";
          this.IMAGE_CHIP_ID = 23;
          this.BOOTLOADER_FLASH_OFFSET = 8192;
          this.EFUSE_BASE = 1611352064;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.UART_CLKDIV_REG = 1610612756;
          this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
          this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG = this.EFUSE_BASE + 52;
          this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT = 10;
          this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY = 2;
          this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY0_SHIFT = 22;
          this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY1_SHIFT = 27;
          this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY2_SHIFT = 0;
          this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY3_SHIFT = 5;
          this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY4_SHIFT = 10;
          this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY5_SHIFT = 15;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 20;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_BASE + 52;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 16;
          this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 56;
          this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 25;
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1140850688;
          this.DROM_MAP_START = 1107296256;
          this.DROM_MAP_END = 1140850688;
          this.PCR_SYSCLK_CONF_REG = 1611227408;
          this.PCR_SYSCLK_XTAL_FREQ_V = 127 << 24;
          this.PCR_SYSCLK_XTAL_FREQ_S = 24;
          this.XTAL_CLK_DIVIDER = 1;
          this.UARTDEV_BUF_NO = 1082520852;
          this.CHIP_DETECT_MAGIC_VALUE = [285294703, 1675706479, 1607549039, 820080751];
          this.FLASH_FREQUENCY = {
            "80m": 15,
            "40m": 0,
            "20m": 2
          };
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1107296256, 1140850688, "DROM"],
            [1082130432, 1082523648, "DRAM"],
            [1082130432, 1082523648, "BYTE_ACCESSIBLE"],
            [1073979392, 1074003968, "DROM_MASK"],
            [1073741824, 1073979392, "IROM_MASK"],
            [1107296256, 1140850688, "IROM"],
            [1082130432, 1082523648, "IRAM"],
            [1342177280, 1342193664, "RTC_IRAM"],
            [1342177280, 1342193664, "RTC_DRAM"],
            [1611653120, 1611661312, "MEM_INTERNAL2"]
          ];
          this.UF2_FAMILY_ID = 4145808195;
          this.EFUSE_MAX_KEY = 5;
          this.PURPOSE_VAL_XTS_AES128_KEY = 4;
          this.KEY_PURPOSES = {
            0: "USER/EMPTY",
            1: "ECDSA_KEY",
            4: "XTS_AES_128_KEY",
            5: "HMAC_DOWN_ALL",
            6: "HMAC_DOWN_JTAG",
            7: "HMAC_DOWN_DIGITAL_SIGNATURE",
            8: "HMAC_UP",
            9: "SECURE_BOOT_DIGEST0",
            10: "SECURE_BOOT_DIGEST1",
            11: "SECURE_BOOT_DIGEST2",
            12: "KM_INIT_KEY",
            15: "XTS_AES_128_PSRAM_KEY",
            16: "ECDSA_KEY_P192",
            17: "ECDSA_KEY_P384_L",
            18: "ECDSA_KEY_P384_H"
          };
        }
        async getPkgVersion(loader) {
          const numWord = 2;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 26 & 7;
        }
        async getMinorChipVersion(loader) {
          const numWord = 2;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 0 & 15;
        }
        async getMajorChipVersion(loader) {
          const numWord = 2;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 4 & 3;
        }
        async getChipDescription(loader) {
          const pkgVer = await this.getPkgVersion(loader);
          let desc;
          if (pkgVer === 0) {
            desc = "ESP32-C5";
          } else {
            desc = "unknown ESP32-C5";
          }
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          return `${desc} (revision v${majorRev}.${minorRev})`;
        }
        async getChipFeatures(loader) {
          return ["Wi-Fi 6 (dual-band)", "BT 5 (LE)", "IEEE802.15.4", "Single Core + LP Core", "240MHz"];
        }
        async getCrystalFreq(loader) {
          const uartDiv = await loader.readReg(this.UART_CLKDIV_REG) & this.UART_CLKDIV_MASK;
          const etsXtal = loader.transport.baudrate * uartDiv / 1e6 / this.XTAL_CLK_DIVIDER;
          let normXtal;
          if (etsXtal > 45) {
            normXtal = 48;
          } else if (etsXtal > 33) {
            normXtal = 40;
          } else {
            normXtal = 26;
          }
          if (Math.abs(normXtal - etsXtal) > 1) {
            loader.info("WARNING: Unsupported crystal in use");
          }
          return normXtal;
        }
        async getCrystalFreqRomExpect(loader) {
          return (await loader.readReg(this.PCR_SYSCLK_CONF_REG) & this.PCR_SYSCLK_XTAL_FREQ_V) >> this.PCR_SYSCLK_XTAL_FREQ_S;
        }
        async getKeyBlockPurpose(loader, keyBlock) {
          if (keyBlock < 0 || keyBlock > this.EFUSE_MAX_KEY) {
            throw new Error(`Valid key block numbers must be in range 0-${this.EFUSE_MAX_KEY}`);
          }
          const regShiftDictionary = [
            [this.EFUSE_PURPOSE_KEY0_REG, this.EFUSE_PURPOSE_KEY0_SHIFT],
            [this.EFUSE_PURPOSE_KEY1_REG, this.EFUSE_PURPOSE_KEY1_SHIFT],
            [this.EFUSE_PURPOSE_KEY2_REG, this.EFUSE_PURPOSE_KEY2_SHIFT],
            [this.EFUSE_PURPOSE_KEY3_REG, this.EFUSE_PURPOSE_KEY3_SHIFT],
            [this.EFUSE_PURPOSE_KEY4_REG, this.EFUSE_PURPOSE_KEY4_SHIFT],
            [this.EFUSE_PURPOSE_KEY5_REG, this.EFUSE_PURPOSE_KEY5_SHIFT]
          ];
          const [reg, shift] = regShiftDictionary[keyBlock];
          const registerValue = await loader.readReg(reg);
          return registerValue >> shift & 31;
        }
        async isFlashEncryptionKeyValid(loader) {
          const purposes = [];
          for (let i2 = 0; i2 <= this.EFUSE_MAX_KEY; i2++) {
            const purpose = await this.getKeyBlockPurpose(loader, i2);
            purposes.push(purpose);
          }
          if (purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES128_KEY)) {
            return true;
          }
          const registerValue = await loader.readReg(this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG);
          return (registerValue >> this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT & this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY) !== 0;
        }
        checkSpiConnection(loader, spiConnection) {
          if (!spiConnection.every((pin) => pin >= 0 && pin <= 28)) {
            throw new Error("SPI Pin numbers must be in the range 0-28.");
          }
          if (spiConnection.some((pin) => pin === 13 || pin === 14)) {
            loader.info("GPIO pins 13 and 14 are used by USB-Serial/JTAG, consider using other pins for SPI flash connection.");
          }
        }
        async usesUsbJtagSerial(loader) {
          const uartBufNoAddr = this.UARTDEV_BUF_NO;
          const uartNo = await loader.readReg(uartBufNoAddr) & 255;
          return uartNo === 3;
        }
        async watchdogReset(loader) {
          loader.info("Hard resetting with a watchdog...");
          throw new Error("watchdogReset not yet implemented for ESP32-C5");
        }
        async changeBaud(loader) {
          if (loader.secureDownloadMode) {
            loader.info("Baud rate change is not supported in secure download mode. Keeping 115200 baud.");
            return;
          }
          if (!loader.IS_STUB) {
            const crystalFreqRomExpect = await this.getCrystalFreqRomExpect(loader);
            const crystalFreqDetect = await this.getCrystalFreq(loader);
            loader.info(`ROM expects crystal freq: ${crystalFreqRomExpect} MHz, detected ${crystalFreqDetect} MHz.`);
            if (crystalFreqDetect === 48 && crystalFreqRomExpect === 40) {
              loader.info("Crystal frequency mismatch detected. Baud rate adjustment may be needed but is not fully implemented in this version.");
            } else if (crystalFreqDetect === 40 && crystalFreqRomExpect === 48) {
              loader.info("Crystal frequency mismatch detected. Baud rate adjustment may be needed but is not fully implemented in this version.");
            }
          }
          await loader.changeBaud();
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32c61.js
  var esp32c61_exports2 = {};
  __export(esp32c61_exports2, {
    ESP32C61ROM: () => ESP32C61ROM
  });
  var ESP32C61ROM;
  var init_esp32c612 = __esm({
    "node_modules/esptool-js/lib/targets/esp32c61.js"() {
      init_esp32c62();
      ESP32C61ROM = class extends ESP32C6ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-C61";
          this.IMAGE_CHIP_ID = 20;
          this.CHIP_DETECT_MAGIC_VALUE = [871374959, 606167151];
          this.UART_DATE_REG_ADDR = 1610612736 + 124;
          this.EFUSE_BASE = 1611352064;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
          this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY0_SHIFT = 0;
          this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY1_SHIFT = 4;
          this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY2_SHIFT = 8;
          this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY3_SHIFT = 12;
          this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY4_SHIFT = 16;
          this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY5_SHIFT = 20;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 14;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_BASE + 48;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 23;
          this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 52;
          this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 26;
          this.FLASH_FREQUENCY = {
            "80m": 15,
            "40m": 0,
            "20m": 2
          };
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1115684864;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1098907648, 1107296256, "DROM"],
            [1082130432, 1082523648, "DRAM"],
            [1082130432, 1082523648, "BYTE_ACCESSIBLE"],
            [1074048e3, 1074069504, "DROM_MASK"],
            [1073741824, 1074048e3, "IROM_MASK"],
            [1090519040, 1098907648, "IROM"],
            [1082130432, 1082523648, "IRAM"],
            [1342177280, 1342193664, "RTC_IRAM"],
            [1342177280, 1342193664, "RTC_DRAM"],
            [1611653120, 1611661312, "MEM_INTERNAL2"]
          ];
          this.UF2_FAMILY_ID = 2010665156;
          this.EFUSE_MAX_KEY = 5;
          this.KEY_PURPOSES = {
            0: "USER/EMPTY",
            1: "ECDSA_KEY",
            2: "XTS_AES_256_KEY_1",
            3: "XTS_AES_256_KEY_2",
            4: "XTS_AES_128_KEY",
            5: "HMAC_DOWN_ALL",
            6: "HMAC_DOWN_JTAG",
            7: "HMAC_DOWN_DIGITAL_SIGNATURE",
            8: "HMAC_UP",
            9: "SECURE_BOOT_DIGEST0",
            10: "SECURE_BOOT_DIGEST1",
            11: "SECURE_BOOT_DIGEST2",
            12: "KM_INIT_KEY",
            13: "XTS_AES_256_KEY_1_PSRAM",
            14: "XTS_AES_256_KEY_2_PSRAM",
            15: "XTS_AES_128_KEY_PSRAM"
          };
        }
        async getPkgVersion(loader) {
          const numWord = 2;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 26 & 7;
        }
        async getMinorChipVersion(loader) {
          const numWord = 2;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 0 & 15;
        }
        async getMajorChipVersion(loader) {
          const numWord = 2;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 4 & 3;
        }
        async getChipDescription(loader) {
          const pkgVer = await this.getPkgVersion(loader);
          let desc;
          if (pkgVer === 0) {
            desc = "ESP32-C61";
          } else {
            desc = "unknown ESP32-C61";
          }
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          return `${desc} (revision v${majorRev}.${minorRev})`;
        }
        async getChipFeatures(loader) {
          return ["WiFi 6", "BT 5"];
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32h2.js
  var esp32h2_exports2 = {};
  __export(esp32h2_exports2, {
    ESP32H2ROM: () => ESP32H2ROM
  });
  var ESP32H2ROM;
  var init_esp32h22 = __esm({
    "node_modules/esptool-js/lib/targets/esp32h2.js"() {
      init_esp32c62();
      ESP32H2ROM = class extends ESP32C6ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-H2";
          this.IMAGE_CHIP_ID = 16;
          this.EFUSE_BASE = 1611335680;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.UART_CLKDIV_REG = 1072955412;
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612860;
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 0;
          this.SPI_REG_BASE = 1610625024;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.USB_RAM_BLOCK = 2048;
          this.UARTDEV_BUF_NO_USB = 3;
          this.UARTDEV_BUF_NO = 1070526796;
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1115684864;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1107296256, 1124073472, "DROM"],
            [1082130432, 1082654720, "DRAM"],
            [1082130432, 1082654720, "BYTE_ACCESSIBLE"],
            [1074048e3, 1074069504, "DROM_MASK"],
            [1073741824, 1074048e3, "IROM_MASK"],
            [1107296256, 1124073472, "IROM"],
            [1082130432, 1082654720, "IRAM"],
            [1342177280, 1342193664, "RTC_IRAM"],
            [1342177280, 1342193664, "RTC_DRAM"],
            [1611653120, 1611661312, "MEM_INTERNAL2"]
          ];
        }
        async getPkgVersion(loader) {
          const numWord = 4;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 0 & 7;
        }
        async getMinorChipVersion(loader) {
          const numWord = 3;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 18 & 7;
        }
        async getMajorChipVersion(loader) {
          const numWord = 3;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 21 & 3;
        }
        async getChipDescription(loader) {
          const pkgVer = await this.getPkgVersion(loader);
          let desc;
          if (pkgVer === 0) {
            desc = "ESP32-H2";
          } else {
            desc = "unknown ESP32-H2";
          }
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          return `${desc} (revision v${majorRev}.${minorRev})`;
        }
        async getChipFeatures(loader) {
          return ["BT 5 (LE)", "IEEE802.15.4", "Single Core", "96MHz"];
        }
        async getCrystalFreq(loader) {
          return 32;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async postConnect(loader) {
          const bufNo = await loader.readReg(this.UARTDEV_BUF_NO) & 255;
          loader.debug("In _post_connect " + bufNo);
          if (bufNo == this.UARTDEV_BUF_NO_USB) {
            loader.ESP_RAM_BLOCK = this.USB_RAM_BLOCK;
          }
        }
        async usesUsbJtagSerial(loader) {
          const bufNo = await loader.readReg(this.UARTDEV_BUF_NO) & 255;
          return bufNo === this.UARTDEV_BUF_NO_USB;
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32p4.js
  var esp32p4_exports2 = {};
  __export(esp32p4_exports2, {
    ESP32P4ROM: () => ESP32P4ROM
  });
  var ESP32P4ROM;
  var init_esp32p42 = __esm({
    "node_modules/esptool-js/lib/targets/esp32p4.js"() {
      init_esp322();
      ESP32P4ROM = class extends ESP32ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-P4";
          this.IMAGE_CHIP_ID = 18;
          this.IROM_MAP_START = 1073741824;
          this.IROM_MAP_END = 1275068416;
          this.DROM_MAP_START = 1073741824;
          this.DROM_MAP_END = 1275068416;
          this.BOOTLOADER_FLASH_OFFSET = 8192;
          this.CHIP_DETECT_MAGIC_VALUE = [0, 182303440];
          this.UART_DATE_REG_ADDR = 1343004672 + 140;
          this.EFUSE_BASE = 1343410176;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.SPI_REG_BASE = 1342754816;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.SPI_ADDR_REG_MSB = false;
          this.USES_MAGIC_VALUE = false;
          this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
          this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG = this.EFUSE_BASE + 52;
          this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT = 9;
          this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY = 2;
          this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY0_SHIFT = 24;
          this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY1_SHIFT = 28;
          this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY2_SHIFT = 0;
          this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY3_SHIFT = 4;
          this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY4_SHIFT = 8;
          this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY5_SHIFT = 12;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 20;
          this.EFUSE_RD_REPEAT_DATA1_REG = this.EFUSE_BASE + 52;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_RD_REPEAT_DATA1_REG;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 18;
          this.EFUSE_DOWNLOAD_MODE_XPD_ON_MASK = 1 << 16;
          this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 56;
          this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 20;
          this.PURPOSE_VAL_XTS_AES256_KEY_1 = 2;
          this.PURPOSE_VAL_XTS_AES256_KEY_2 = 3;
          this.PURPOSE_VAL_XTS_AES128_KEY = 4;
          this.SUPPORTS_ENCRYPTED_FLASH = true;
          this.FLASH_ENCRYPTED_WRITE_ALIGN = 16;
          this.USB_RAM_BLOCK = 2048;
          this.GPIO_STRAP_REG = 1343094840;
          this.GPIO_STRAP_SPI_BOOT_MASK = 8;
          this.RTC_CNTL_OPTION1_REG = 1343291400;
          this.RTC_CNTL_FORCE_DOWNLOAD_BOOT_MASK = 4;
          this.DR_REG_LPAON_BASE = 1343291392;
          this.DR_REG_PMU_BASE = this.DR_REG_LPAON_BASE + 20480;
          this.DR_REG_LP_SYS_BASE = this.DR_REG_LPAON_BASE + 0;
          this.LP_SYSTEM_REG_ANA_XPD_PAD_GROUP_REG = this.DR_REG_LP_SYS_BASE + 268;
          this.PMU_EXT_LDO_P0_0P1A_ANA_REG = this.DR_REG_PMU_BASE + 444;
          this.PMU_ANA_0P1A_EN_CUR_LIM_0 = 1 << 27;
          this.PMU_EXT_LDO_P0_0P1A_REG = this.DR_REG_PMU_BASE + 440;
          this.PMU_0P1A_TARGET0_0 = 255 << 23;
          this.PMU_0P1A_FORCE_TIEH_SEL_0 = 1 << 7;
          this.PMU_DATE_REG = this.DR_REG_PMU_BASE + 1020;
          this.PMU_DATE_FLASH_FORCE_ON = 3;
          this.UARTDEV_BUF_NO_USB_OTG = 5;
          this.UARTDEV_BUF_NO_USB_JTAG_SERIAL = 6;
          this.DR_REG_LP_WDT_BASE = 1343315968;
          this.RTC_CNTL_WDTCONFIG0_REG = this.DR_REG_LP_WDT_BASE + 0;
          this.RTC_CNTL_WDTCONFIG1_REG = this.DR_REG_LP_WDT_BASE + 4;
          this.RTC_CNTL_WDTWPROTECT_REG = this.DR_REG_LP_WDT_BASE + 24;
          this.RTC_CNTL_WDT_WKEY = 1356348065;
          this.RTC_CNTL_SWD_CONF_REG = this.DR_REG_LP_WDT_BASE + 28;
          this.RTC_CNTL_SWD_AUTO_FEED_EN = 1 << 18;
          this.RTC_CNTL_SWD_WPROTECT_REG = this.DR_REG_LP_WDT_BASE + 32;
          this.RTC_CNTL_SWD_WKEY = 1356348065;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1073741824, 1275068416, "DROM"],
            [1341128704, 1341784064, "DRAM"],
            [1341128704, 1341784064, "BYTE_ACCESSIBLE"],
            [1337982976, 1338114048, "DROM_MASK"],
            [1337982976, 1338114048, "IROM_MASK"],
            [1073741824, 1275068416, "IROM"],
            [1341128704, 1341784064, "IRAM"],
            [1343258624, 1343291392, "RTC_IRAM"],
            [1343258624, 1343291392, "RTC_DRAM"],
            [1611653120, 1611661312, "MEM_INTERNAL2"]
          ];
          this.UF2_FAMILY_ID = 1026592404;
          this.EFUSE_MAX_KEY = 5;
          this.KEY_PURPOSES = {
            0: "USER/EMPTY",
            1: "ECDSA_KEY",
            2: "XTS_AES_256_KEY_1",
            3: "XTS_AES_256_KEY_2",
            4: "XTS_AES_128_KEY",
            5: "HMAC_DOWN_ALL",
            6: "HMAC_DOWN_JTAG",
            7: "HMAC_DOWN_DIGITAL_SIGNATURE",
            8: "HMAC_UP",
            9: "SECURE_BOOT_DIGEST0",
            10: "SECURE_BOOT_DIGEST1",
            11: "SECURE_BOOT_DIGEST2",
            12: "KM_INIT_KEY"
          };
        }
        async getPkgVersion(loader) {
          const numWord = 2;
          const addr = this.EFUSE_BLOCK1_ADDR + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          return registerValue >> 20 & 7;
        }
        async getMinorChipVersion(loader) {
          const numWord = 2;
          const addr = this.EFUSE_BLOCK1_ADDR + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          return registerValue >> 0 & 15;
        }
        async getMajorChipVersion(loader) {
          const numWord = 2;
          const addr = this.EFUSE_BLOCK1_ADDR + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          return (registerValue >> 23 & 1) << 2 | registerValue >> 4 & 3;
        }
        async getChipRevision(loader) {
          const major = await this.getMajorChipVersion(loader);
          const minor = await this.getMinorChipVersion(loader);
          return major * 100 + minor;
        }
        async getStubJsonPath(loader) {
          const chipRevision = await this.getChipRevision(loader);
          if (chipRevision < 300) {
            return "./targets/stub_flasher/esp32p4-rev1.json";
          } else {
            return "./targets/stub_flasher/esp32p4.json";
          }
        }
        async getChipDescription(loader) {
          const pkgVersion = await this.getPkgVersion(loader);
          const chipNameMap = {
            0: "ESP32-P4"
          };
          const chipName = chipNameMap[pkgVersion] || "Unknown ESP32-P4";
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          return `${chipName} (revision v${majorRev}.${minorRev})`;
        }
        async getChipFeatures(loader) {
          return ["High-Performance MCU"];
        }
        async getCrystalFreq(loader) {
          return 40;
        }
        async getFlashVoltage(loader) {
          return;
        }
        async overrideVddsdio(loader) {
          loader.debug("VDD_SDIO overrides are not supported for ESP32-P4");
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        async getFlashCryptConfig(loader) {
          return;
        }
        async getSecureBootEnabled(loader) {
          const registerValue = await loader.readReg(this.EFUSE_SECURE_BOOT_EN_REG);
          return (registerValue & this.EFUSE_SECURE_BOOT_EN_MASK) !== 0;
        }
        /**
         * Get the UARTDEV_BUF_NO address based on chip revision
         * Variable .bss.UartDev.buff_uart_no in ROM .bss which indicates the port in use.
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         * @returns {number} The UARTDEV_BUF_NO address.
         */
        async getUartdevBufNo(loader) {
          const BUF_UART_NO_OFFSET = 24;
          const chipRev = await this.getChipRevision(loader);
          const BSS_UART_DEV_ADDR = chipRev < 300 ? 1341390512 : 1341914800;
          return BSS_UART_DEV_ADDR + BUF_UART_NO_OFFSET;
        }
        /**
         * Check the UARTDEV_BUF_NO register to see if USB-OTG console is being used
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         * @returns {boolean} True if USB-OTG console is being used, false otherwise.
         */
        async usesUsbOtg(loader) {
          const uartBufNoAddr = await this.getUartdevBufNo(loader);
          const uartNo = await loader.readReg(uartBufNoAddr) & 255;
          return uartNo === this.UARTDEV_BUF_NO_USB_OTG;
        }
        /**
         * Check the UARTDEV_BUF_NO register to see if USB-JTAG/Serial is being used
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         * @returns {boolean} True if USB-JTAG/Serial is being used, false otherwise.
         */
        async usesUsbJtagSerial(loader) {
          if (loader.secureDownloadMode) {
            return false;
          }
          const uartBufNoAddr = await this.getUartdevBufNo(loader);
          const uartNo = await loader.readReg(uartBufNoAddr) & 255;
          return uartNo === this.UARTDEV_BUF_NO_USB_JTAG_SERIAL;
        }
        async getKeyBlockPurpose(loader, keyBlock) {
          if (keyBlock < 0 || keyBlock > this.EFUSE_MAX_KEY) {
            loader.debug(`Valid key block numbers must be in range 0-${this.EFUSE_MAX_KEY}`);
            return;
          }
          const regShiftDictionary = [
            [this.EFUSE_PURPOSE_KEY0_REG, this.EFUSE_PURPOSE_KEY0_SHIFT],
            [this.EFUSE_PURPOSE_KEY1_REG, this.EFUSE_PURPOSE_KEY1_SHIFT],
            [this.EFUSE_PURPOSE_KEY2_REG, this.EFUSE_PURPOSE_KEY2_SHIFT],
            [this.EFUSE_PURPOSE_KEY3_REG, this.EFUSE_PURPOSE_KEY3_SHIFT],
            [this.EFUSE_PURPOSE_KEY4_REG, this.EFUSE_PURPOSE_KEY4_SHIFT],
            [this.EFUSE_PURPOSE_KEY5_REG, this.EFUSE_PURPOSE_KEY5_SHIFT]
          ];
          const [reg, shift] = regShiftDictionary[keyBlock];
          const registerValue = await loader.readReg(reg);
          return registerValue >> shift & 15;
        }
        async isFlashEncryptionKeyValid(loader) {
          const purposes = [];
          for (let i2 = 0; i2 <= this.EFUSE_MAX_KEY; i2++) {
            const purpose = await this.getKeyBlockPurpose(loader, i2);
            purposes.push(purpose);
          }
          if (purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES128_KEY)) {
            return true;
          }
          if (purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES256_KEY_1) && purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES256_KEY_2)) {
            return true;
          }
          const registerValue = await loader.readReg(this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG);
          return (registerValue >> this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT & this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY) !== 0;
        }
        /**
         * Function to be executed after chip connection
         * Sets ESP_RAM_BLOCK if USB OTG is used and disables watchdogs if needed
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         */
        async postConnect(loader) {
          if (await loader.usesUsbOtg()) {
            loader.ESP_RAM_BLOCK = this.USB_RAM_BLOCK;
          }
          if (!loader.IS_STUB) {
            await this.disableWatchdogs(loader);
          }
          if (!loader.secureDownloadMode) {
            await this.powerOnFlash(loader);
          }
        }
        /**
         * Disable watchdogs when USB-JTAG/Serial is used
         * The RTC WDT and SWD watchdog are not reset and can reset the board during flashing
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         */
        async disableWatchdogs(loader) {
          if (await this.usesUsbJtagSerial(loader)) {
            await loader.writeReg(this.RTC_CNTL_WDTWPROTECT_REG, this.RTC_CNTL_WDT_WKEY);
            await loader.writeReg(this.RTC_CNTL_WDTCONFIG0_REG, 0);
            await loader.writeReg(this.RTC_CNTL_WDTWPROTECT_REG, 0);
            await loader.writeReg(this.RTC_CNTL_SWD_WPROTECT_REG, this.RTC_CNTL_SWD_WKEY);
            const swdConfReg = await loader.readReg(this.RTC_CNTL_SWD_CONF_REG);
            await loader.writeReg(this.RTC_CNTL_SWD_CONF_REG, swdConfReg | this.RTC_CNTL_SWD_AUTO_FEED_EN);
            await loader.writeReg(this.RTC_CNTL_SWD_WPROTECT_REG, 0);
          }
        }
        /**
         * Check SPI connection pin numbers
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         * @param {number[]} spiConnection - The SPI connection pin numbers.
         */
        checkSpiConnection(loader, spiConnection) {
          if (!spiConnection.every((pin) => pin >= 0 && pin <= 54)) {
            throw new Error("SPI Pin numbers must be in the range 0-54.");
          }
          if (spiConnection.some((pin) => pin === 24 || pin === 25)) {
            loader.debug("GPIO pins 24 and 25 are used by USB-Serial/JTAG, consider using other pins for SPI flash connection.");
          }
        }
        /**
         * Reset the chip using watchdog
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         */
        async watchdogReset(loader) {
          loader.info("Hard resetting with a watchdog...");
          await loader.writeReg(this.RTC_CNTL_WDTWPROTECT_REG, this.RTC_CNTL_WDT_WKEY);
          await loader.writeReg(this.RTC_CNTL_WDTCONFIG1_REG, 2e3);
          await loader.writeReg(this.RTC_CNTL_WDTCONFIG0_REG, 1 << 31 | 5 << 28 | 1 << 8 | 2);
          await loader.writeReg(this.RTC_CNTL_WDTWPROTECT_REG, 0);
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
        /**
         * Power on the flash chip by setting the appropriate registers
         * Required for ECO6+ when default flash voltage changed from 1.8V to 3.3V
         * @param {ESPLoader} loader - Loader class to communicate with chip.
         */
        async powerOnFlash(loader) {
          if (loader.secureDownloadMode) {
            throw new Error("Powering on flash in secure download mode is not allowed.");
          }
          const chipRev = await this.getChipRevision(loader);
          if (chipRev !== 301 && chipRev !== 302) {
            return;
          }
          if (chipRev === 302) {
            const efuseRepeatData1 = await loader.readReg(this.EFUSE_RD_REPEAT_DATA1_REG);
            if (efuseRepeatData1 & this.EFUSE_DOWNLOAD_MODE_XPD_ON_MASK) {
              const date = await loader.readReg(this.PMU_DATE_REG);
              if ((date & this.PMU_DATE_FLASH_FORCE_ON) === this.PMU_DATE_FLASH_FORCE_ON) {
                await loader.writeReg(this.PMU_DATE_REG, date & ~this.PMU_DATE_FLASH_FORCE_ON);
              }
              return;
            }
          }
          await loader.writeReg(this.LP_SYSTEM_REG_ANA_XPD_PAD_GROUP_REG, 1);
          await new Promise((resolve) => setTimeout(resolve, 10));
          let regValue = await loader.readReg(this.PMU_EXT_LDO_P0_0P1A_ANA_REG);
          await loader.writeReg(this.PMU_EXT_LDO_P0_0P1A_ANA_REG, regValue | this.PMU_ANA_0P1A_EN_CUR_LIM_0);
          regValue = await loader.readReg(this.PMU_EXT_LDO_P0_0P1A_REG);
          await loader.writeReg(this.PMU_EXT_LDO_P0_0P1A_REG, regValue | this.PMU_0P1A_FORCE_TIEH_SEL_0);
          regValue = await loader.readReg(this.PMU_DATE_REG);
          await loader.writeReg(this.PMU_DATE_REG, regValue | this.PMU_DATE_FLASH_FORCE_ON);
          await new Promise((resolve) => setTimeout(resolve, 1));
          regValue = await loader.readReg(this.PMU_EXT_LDO_P0_0P1A_ANA_REG);
          await loader.writeReg(this.PMU_EXT_LDO_P0_0P1A_ANA_REG, regValue & ~this.PMU_ANA_0P1A_EN_CUR_LIM_0);
          regValue = await loader.readReg(this.PMU_EXT_LDO_P0_0P1A_REG);
          await loader.writeReg(this.PMU_EXT_LDO_P0_0P1A_REG, regValue & ~this.PMU_0P1A_TARGET0_0);
          regValue = await loader.readReg(this.PMU_EXT_LDO_P0_0P1A_REG);
          await loader.writeReg(this.PMU_EXT_LDO_P0_0P1A_REG, regValue | 128);
          regValue = await loader.readReg(this.PMU_EXT_LDO_P0_0P1A_REG);
          await loader.writeReg(this.PMU_EXT_LDO_P0_0P1A_REG, regValue & ~this.PMU_0P1A_FORCE_TIEH_SEL_0);
          await new Promise((resolve) => setTimeout(resolve, 2));
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32s2.js
  var esp32s2_exports2 = {};
  __export(esp32s2_exports2, {
    ESP32S2ROM: () => ESP32S2ROM
  });
  var ESP32S2ROM;
  var init_esp32s22 = __esm({
    "node_modules/esptool-js/lib/targets/esp32s2.js"() {
      init_esp322();
      ESP32S2ROM = class extends ESP32ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-S2";
          this.IMAGE_CHIP_ID = 2;
          this.IROM_MAP_START = 1074266112;
          this.IROM_MAP_END = 1085800448;
          this.DROM_MAP_START = 1056964608;
          this.DROM_MAP_END = 1061093376;
          this.CHIP_DETECT_MAGIC_VALUE = [1990];
          this.SPI_REG_BASE = 1061167104;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.SPI_ADDR_REG_MSB = false;
          this.MAC_EFUSE_REG = 1061265476;
          this.UART_CLKDIV_REG = 1061158932;
          this.SUPPORTS_ENCRYPTED_FLASH = true;
          this.FLASH_ENCRYPTED_WRITE_ALIGN = 16;
          this.EFUSE_BASE = 1061265408;
          this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.EFUSE_BLOCK2_ADDR = this.EFUSE_BASE + 92;
          this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY0_SHIFT = 24;
          this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
          this.EFUSE_PURPOSE_KEY1_SHIFT = 28;
          this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY2_SHIFT = 0;
          this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY3_SHIFT = 4;
          this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY4_SHIFT = 8;
          this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 56;
          this.EFUSE_PURPOSE_KEY5_SHIFT = 12;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
          this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 19;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_BASE + 52;
          this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 18;
          this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 56;
          this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 20;
          this.EFUSE_RD_REPEAT_DATA3_REG = this.EFUSE_BASE + 60;
          this.EFUSE_RD_REPEAT_DATA3_REG_FLASH_TYPE_MASK = 1 << 9;
          this.PURPOSE_VAL_XTS_AES256_KEY_1 = 2;
          this.PURPOSE_VAL_XTS_AES256_KEY_2 = 3;
          this.PURPOSE_VAL_XTS_AES128_KEY = 4;
          this.UARTDEV_BUF_NO = 1073741076;
          this.UARTDEV_BUF_NO_USB_OTG = 2;
          this.USB_RAM_BLOCK = 2048;
          this.GPIO_STRAP_REG = 1061175352;
          this.GPIO_STRAP_SPI_BOOT_MASK = 1 << 3;
          this.GPIO_STRAP_VDDSPI_MASK = 1 << 4;
          this.RTC_CNTL_OPTION1_REG = 1061191976;
          this.RTC_CNTL_FORCE_DOWNLOAD_BOOT_MASK = 1;
          this.RTCCNTL_BASE_REG = 1061191680;
          this.RTC_CNTL_WDTCONFIG0_REG = this.RTCCNTL_BASE_REG + 148;
          this.RTC_CNTL_WDTCONFIG1_REG = this.RTCCNTL_BASE_REG + 152;
          this.RTC_CNTL_WDTWPROTECT_REG = this.RTCCNTL_BASE_REG + 172;
          this.RTC_CNTL_WDT_WKEY = 1356348065;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1056964608, 1073217536, "DROM"],
            [1062207488, 1073217536, "EXTRAM_DATA"],
            [1073340416, 1073348608, "RTC_DRAM"],
            [1073340416, 1073741824, "BYTE_ACCESSIBLE"],
            [1073340416, 1074208768, "MEM_INTERNAL"],
            [1073414144, 1073741824, "DRAM"],
            [1073741824, 1073848576, "IROM_MASK"],
            [1073872896, 1074200576, "IRAM"],
            [1074200576, 1074208768, "RTC_IRAM"],
            [1074266112, 1082130432, "IROM"],
            [1342177280, 1342185472, "RTC_DATA"]
          ];
          this.EFUSE_VDD_SPI_REG = this.EFUSE_BASE + 52;
          this.VDD_SPI_XPD = 1 << 4;
          this.VDD_SPI_TIEH = 1 << 5;
          this.VDD_SPI_FORCE = 1 << 6;
          this.UF2_FAMILY_ID = 3218951918;
          this.EFUSE_MAX_KEY = 5;
          this.KEY_PURPOSES = {
            0: "USER/EMPTY",
            1: "RESERVED",
            2: "XTS_AES_256_KEY_1",
            3: "XTS_AES_256_KEY_2",
            4: "XTS_AES_128_KEY",
            5: "HMAC_DOWN_ALL",
            6: "HMAC_DOWN_JTAG",
            7: "HMAC_DOWN_DIGITAL_SIGNATURE",
            8: "HMAC_UP",
            9: "SECURE_BOOT_DIGEST0",
            10: "SECURE_BOOT_DIGEST1",
            11: "SECURE_BOOT_DIGEST2"
          };
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612856;
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 4096;
        }
        async getPkgVersion(loader) {
          const numWord = 4;
          const addr = this.EFUSE_BLOCK1_ADDR + 4 * numWord;
          const word = await loader.readReg(addr);
          const pkgVersion = word >> 0 & 15;
          return pkgVersion;
        }
        async getMinorChipVersion(loader) {
          const hiNumWord = 3;
          const hi = await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * hiNumWord) >> 20 & 1;
          const lowNumWord = 4;
          const low = await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * lowNumWord) >> 4 & 7;
          return (hi << 3) + low;
        }
        async getMajorChipVersion(loader) {
          const numWord = 3;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 18 & 3;
        }
        async getFlashVersion(loader) {
          const numWord = 3;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 21 & 15;
        }
        async getChipDescription(loader) {
          const chipDesc = {
            0: "ESP32-S2",
            1: "ESP32-S2FH2",
            2: "ESP32-S2FH4",
            102: "ESP32-S2FNR2",
            100: "ESP32-S2R2"
          };
          const chipIndex = await this.getFlashCap(loader) + await this.getPsramCap(loader) * 100;
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          return `${chipDesc[chipIndex] || "unknown ESP32-S2"} (revision v${majorRev}.${minorRev})`;
        }
        async getFlashCap(loader) {
          return await this.getFlashVersion(loader);
        }
        async getPsramVersion(loader) {
          const numWord = 3;
          const addr = this.EFUSE_BLOCK1_ADDR + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const psramCap = registerValue >> 28 & 15;
          return psramCap;
        }
        async getPsramCap(loader) {
          return await this.getPsramVersion(loader);
        }
        async getBlock2Version(loader) {
          const numWord = 4;
          const addr = this.EFUSE_BLOCK2_ADDR + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const block2Ver = registerValue >> 4 & 7;
          return block2Ver;
        }
        async getChipFeatures(loader) {
          const features = ["Wi-Fi"];
          const flashMap = {
            0: "No Embedded Flash",
            1: "Embedded Flash 2MB",
            2: "Embedded Flash 4MB"
          };
          const flashCap = await this.getFlashCap(loader);
          const flashDescription = flashMap[flashCap] || "Unknown Embedded Flash";
          features.push(flashDescription);
          const psramMap = {
            0: "No Embedded Flash",
            1: "Embedded PSRAM 2MB",
            2: "Embedded PSRAM 4MB"
          };
          const psramCap = await this.getPsramCap(loader);
          const psramDescription = psramMap[psramCap] || "Unknown Embedded PSRAM";
          features.push(psramDescription);
          const block2VersionMap = {
            0: "No calibration in BLK2 of efuse",
            1: "ADC and temperature sensor calibration in BLK2 of efuse V1",
            2: "ADC and temperature sensor calibration in BLK2 of efuse V2"
          };
          const block2Ver = await this.getBlock2Version(loader);
          const block2VersionDescription = block2VersionMap[block2Ver] || "Unknown Calibration in BLK2";
          features.push(block2VersionDescription);
          return features;
        }
        async getCrystalFreq(loader) {
          return 40;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
        async usingUsbOtg(loader) {
          const uartNo = await loader.readReg(this.UARTDEV_BUF_NO) & 255;
          return uartNo === this.UARTDEV_BUF_NO_USB_OTG;
        }
        async postConnect(loader) {
          if (await loader.usesUsbOtg()) {
            loader.ESP_RAM_BLOCK = this.USB_RAM_BLOCK;
          }
        }
      };
    }
  });

  // node_modules/esptool-js/lib/targets/esp32s3.js
  var esp32s3_exports2 = {};
  __export(esp32s3_exports2, {
    ESP32S3ROM: () => ESP32S3ROM
  });
  var ESP32S3ROM;
  var init_esp32s32 = __esm({
    "node_modules/esptool-js/lib/targets/esp32s3.js"() {
      init_esp322();
      ESP32S3ROM = class extends ESP32ROM {
        constructor() {
          super(...arguments);
          this.CHIP_NAME = "ESP32-S3";
          this.IMAGE_CHIP_ID = 9;
          this.USES_MAGIC_VALUE = false;
          this.EFUSE_BASE = 1610641408;
          this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
          this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
          this.EFUSE_BLOCK2_ADDR = this.EFUSE_BASE + 92;
          this.UART_CLKDIV_REG = 1610612756;
          this.UART_CLKDIV_MASK = 1048575;
          this.UART_DATE_REG_ADDR = 1610612864;
          this.FLASH_WRITE_SIZE = 1024;
          this.BOOTLOADER_FLASH_OFFSET = 0;
          this.SPI_REG_BASE = 1610620928;
          this.SPI_USR_OFFS = 24;
          this.SPI_USR1_OFFS = 28;
          this.SPI_USR2_OFFS = 32;
          this.SPI_MOSI_DLEN_OFFS = 36;
          this.SPI_MISO_DLEN_OFFS = 40;
          this.SPI_W0_OFFS = 88;
          this.USB_RAM_BLOCK = 2048;
          this.UARTDEV_BUF_NO_USB = 3;
          this.UARTDEV_BUF_NO = 1070526796;
          this.IROM_MAP_START = 1107296256;
          this.IROM_MAP_END = 1140850688;
          this.MEMORY_MAP = [
            [0, 65536, "PADDING"],
            [1006632960, 1023410176, "DROM"],
            [1023410176, 1040187392, "EXTRAM_DATA"],
            [1611653120, 1611661312, "RTC_DRAM"],
            [1070104576, 1070596096, "BYTE_ACCESSIBLE"],
            [1070104576, 1077813248, "MEM_INTERNAL"],
            [1070104576, 1070596096, "DRAM"],
            [1073741824, 1073848576, "IROM_MASK"],
            [1077346304, 1077805056, "IRAM"],
            [1611653120, 1611661312, "RTC_IRAM"],
            [1107296256, 1115684864, "IROM"],
            [1342177280, 1342185472, "RTC_DATA"]
          ];
        }
        async getChipDescription(loader) {
          const majorRev = await this.getMajorChipVersion(loader);
          const minorRev = await this.getMinorChipVersion(loader);
          const pkgVersion = await this.getPkgVersion(loader);
          const chipName = {
            0: "ESP32-S3 (QFN56)",
            1: "ESP32-S3-PICO-1 (LGA56)"
          };
          return `${chipName[pkgVersion] || "unknown ESP32-S3"} (revision v${majorRev}.${minorRev})`;
        }
        async getPkgVersion(loader) {
          const numWord = 3;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 21 & 7;
        }
        async getRawMinorChipVersion(loader) {
          const hiNumWord = 5;
          const hi = await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * hiNumWord) >> 23 & 1;
          const lowNumWord = 3;
          const low = await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * lowNumWord) >> 18 & 7;
          return (hi << 3) + low;
        }
        async getMinorChipVersion(loader) {
          const minorRaw = await this.getRawMinorChipVersion(loader);
          if (await this.isEco0(loader, minorRaw)) {
            return 0;
          }
          return this.getRawMinorChipVersion(loader);
        }
        async getRawMajorChipVersion(loader) {
          const numWord = 5;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 24 & 3;
        }
        async getMajorChipVersion(loader) {
          const minorRaw = await this.getRawMinorChipVersion(loader);
          if (await this.isEco0(loader, minorRaw)) {
            return 0;
          }
          return this.getRawMajorChipVersion(loader);
        }
        async getBlkVersionMajor(loader) {
          const numWord = 4;
          return await loader.readReg(this.EFUSE_BLOCK2_ADDR + 4 * numWord) >> 0 & 3;
        }
        async getBlkVersionMinor(loader) {
          const numWord = 3;
          return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 24 & 7;
        }
        async isEco0(loader, minorRaw) {
          return (minorRaw & 7) === 0 && await this.getBlkVersionMajor(loader) === 1 && await this.getBlkVersionMinor(loader) === 1;
        }
        async getFlashCap(loader) {
          const numWord = 3;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const flashCap = registerValue >> 27 & 7;
          return flashCap;
        }
        async getFlashVendor(loader) {
          const numWord = 4;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const vendorId = registerValue >> 0 & 7;
          const vendorMap = {
            1: "XMC",
            2: "GD",
            3: "FM",
            4: "TT",
            5: "BY"
          };
          return vendorMap[vendorId] || "";
        }
        async getPsramCap(loader) {
          const numWord = 4;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const psramCap = registerValue >> 3 & 3;
          return psramCap;
        }
        async getPsramVendor(loader) {
          const numWord = 4;
          const block1Addr = this.EFUSE_BASE + 68;
          const addr = block1Addr + 4 * numWord;
          const registerValue = await loader.readReg(addr);
          const vendorId = registerValue >> 7 & 3;
          const vendorMap = {
            1: "AP_3v3",
            2: "AP_1v8"
          };
          return vendorMap[vendorId] || "";
        }
        async getChipFeatures(loader) {
          const features = ["Wi-Fi", "BLE"];
          const flashMap = {
            0: null,
            1: "Embedded Flash 8MB",
            2: "Embedded Flash 4MB"
          };
          const flashCap = await this.getFlashCap(loader);
          const flashVendor = await this.getFlashVendor(loader);
          const flash = flashMap[flashCap];
          const flashDescription = flash !== void 0 ? flash : "Unknown Embedded Flash";
          if (flash !== null) {
            features.push(`${flashDescription} (${flashVendor})`);
          }
          const psramMap = {
            0: null,
            1: "Embedded PSRAM 8MB",
            2: "Embedded PSRAM 2MB"
          };
          const psramCap = await this.getPsramCap(loader);
          const psramVendor = await this.getPsramVendor(loader);
          const psram = psramMap[psramCap];
          const psramDescription = psram !== void 0 ? psram : "Unknown Embedded PSRAM";
          if (psram !== null) {
            features.push(`${psramDescription} (${psramVendor})`);
          }
          return features;
        }
        async getCrystalFreq(loader) {
          return 40;
        }
        _d2h(d2) {
          const h3 = (+d2).toString(16);
          return h3.length === 1 ? "0" + h3 : h3;
        }
        async postConnect(loader) {
          if (await loader.usesUsbOtg()) {
            loader.ESP_RAM_BLOCK = this.USB_RAM_BLOCK;
          }
        }
        async usesUsbJtagSerial(loader) {
          const bufNo = await loader.readReg(this.UARTDEV_BUF_NO) & 255;
          return bufNo === this.UARTDEV_BUF_NO_USB;
        }
        async readMac(loader) {
          let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
          mac0 = mac0 >>> 0;
          let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
          mac1 = mac1 >>> 0 & 65535;
          const mac = new Uint8Array(6);
          mac[0] = mac1 >> 8 & 255;
          mac[1] = mac1 & 255;
          mac[2] = mac0 >> 24 & 255;
          mac[3] = mac0 >> 16 & 255;
          mac[4] = mac0 >> 8 & 255;
          mac[5] = mac0 & 255;
          return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
        }
        getEraseSize(offset, size2) {
          return size2;
        }
      };
    }
  });

  // src/web/desktop-download.js
  var releaseRoot = "https://github.com/suoyousheng-bot/sugarat-releases/releases/download/";
  var versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-rc(?:\.(?:0|[1-9]\d*))+)?$/;
  async function latestMacDownload(signal) {
    const response = await fetch("/downloads/desktop.json", {
      credentials: "omit",
      signal: AbortSignal.any([signal, AbortSignal.timeout(15e3)])
    });
    if (!response.ok) throw new Error("Desktop release manifest lookup failed");
    const release = await response.json();
    if (release === null) return null;
    const { version, macArm64Url } = release;
    if (typeof version !== "string" || !versionPattern.test(version) || macArm64Url !== `${releaseRoot}v${version}/Sugarat-${version}-mac-arm64.dmg`) {
      throw new Error("Invalid desktop release manifest");
    }
    return { version, url: macArm64Url };
  }

  // src/web/firmware-kind.js
  var launcherProject = "SDGOODS_LAUNCHER";
  var launcherUsbOnly = "The launcher installs only over a USB cable; download codes do not apply. Once installed, it updates itself.";
  function isFullFirmware(row) {
    return ["factory", "full", "merged"].includes(String(row?.firmware_type || "").trim().toLowerCase());
  }
  function isLauncherPlay(play) {
    return play.publishedVersion?.appProject === launcherProject || play.raw?.product_key?.toLowerCase() === "sugarat_launcher" || play.raw?.name === "Sugarat_Launcher";
  }
  function installerAction(active3, play) {
    if (!active3) return "open";
    if (active3.busy) return "show-active";
    return String(active3.play.id) === String(play.id) && active3.play.publishedVersion.id === play.publishedVersion.id ? "show-active" : "replace";
  }
  function playLocation(currentUrl, playId2) {
    const url = new URL(currentUrl);
    if (url.pathname === "/playground/community.html" || url.pathname === "/playground/my-plays.html") url.searchParams.set("play", String(playId2));
    return url.href;
  }

  // src/web/platform-account.js
  var current = { status: "signed-out", account: null };
  var checking;
  var active;
  var popup;
  var timer;
  var listeners = /* @__PURE__ */ new Set();
  var accountState = () => current;
  function onAccount(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
  function publish(value) {
    const changed = current.status !== value.status || current.account !== value.account;
    current = value;
    (globalThis.document?.querySelectorAll("[data-platform-signin]") || []).forEach((button) => {
      const label = value.status === "signed-in" ? "Sugarat account \u2713" : "Sign in to Sugarat";
      button.setAttribute("aria-label", label);
      button.title = label;
      if (!button.classList.contains("platform-signin-icon")) button.textContent = label;
    });
    if (changed) {
      for (const listener of listeners) listener(value);
      globalThis.window?.dispatchEvent(new Event("sugarat:account"));
    }
  }
  async function accountRequest(body) {
    const response = await fetch("/api/sugarat-account", { method: body ? "POST" : "GET", credentials: "same-origin", cache: "no-store", redirect: "error", headers: body ? { "Content-Type": "application/json" } : {}, ...body ? { body: JSON.stringify(body) } : {} });
    const value = await response.json();
    if (!response.ok) {
      const error = new Error(value.error?.message || "Sign-in service unavailable.");
      error.code = value.error?.code;
      throw error;
    }
    return value;
  }
  function refreshAccount() {
    if (checking) return checking;
    checking = accountRequest().then((value) => {
      publish(value);
      return value;
    }).catch((error) => {
      if (error.code === "AUTH_REQUIRED") publish({ status: "signed-out", account: null });
      throw error;
    }).finally(() => {
      checking = null;
    });
    return checking;
  }
  function requireSignIn() {
    publish({ status: "signed-out", account: null });
  }
  function openSignIn() {
    if (active?.isConnected) {
      active.showModal();
      return;
    }
    const dialog = document.createElement("dialog");
    active = dialog;
    dialog.className = "live-dialog live-platform-account";
    dialog.setAttribute("aria-label", "Sugarat account");
    const signedIn = current.status === "signed-in";
    dialog.innerHTML = `<button class="live-dialog-close" aria-label="Close account dialog">\xD7</button><div class="live-dialog-body"><p class="dev-eyebrow">SUGARAT / DEOTALAND</p><h2>${signedIn ? "Your Sugarat account." : "Connect your account."}</h2><p>${signedIn ? "Your account is connected to the same firmware community as Sugarat IDE." : "Sign in to manage your plays or publish firmware. You can browse public plays without an account."}</p><div class="dev-actions"><button class="dev-button dev-cream" data-account-action>${signedIn ? "Sign out" : "Continue to authorization"}</button><button class="dev-button dev-border" data-cancel hidden>Cancel authorization</button></div><p role="status" data-account-status></p><a data-account-fallback target="_blank" rel="noopener" hidden>Open authorization page</a>${signedIn ? '<a class="dev-button dev-border" href="/playground/my-plays.html">My plays</a>' : ""}</div>`;
    document.body.append(dialog);
    dialog.showModal();
    let running = false, deadline;
    const status = dialog.querySelector("[data-account-status]"), action = dialog.querySelector("[data-account-action]"), cancel = dialog.querySelector("[data-cancel]");
    async function stop(cancelRemote = true) {
      clearTimeout(timer);
      if (running && cancelRemote) await accountRequest({ action: "cancel" }).catch(() => {
      });
      running = false;
      popup?.close();
      popup = null;
    }
    dialog.querySelector(".live-dialog-close").onclick = () => dialog.close();
    dialog.addEventListener("close", () => {
      void stop();
      dialog.remove();
      if (active === dialog) active = null;
    }, { once: true });
    cancel.onclick = async () => {
      await stop();
      status.textContent = "Authorization cancelled. You can try again.";
      action.disabled = false;
      cancel.hidden = true;
    };
    action.onclick = async () => {
      action.disabled = true;
      if (signedIn) {
        try {
          await accountRequest({ action: "sign-out" });
          publish({ status: "signed-out", account: null });
          try {
            localStorage.setItem("sugarat.account.changed", String(Date.now()));
          } catch {
          }
          dialog.close();
        } catch (error) {
          status.textContent = error.message;
          action.disabled = false;
        }
        return;
      }
      popup = window.open("about:blank", "sugarat-authorization", "popup,width=680,height=780");
      if (popup) {
        popup.opener = null;
        popup.document.title = "Connecting to Sugarat\u2026";
      }
      status.textContent = "Opening the platform authorization page\u2026";
      try {
        const value = await accountRequest({ action: "start" });
        if (!dialog.isConnected) {
          await accountRequest({ action: "cancel" });
          popup?.close();
          return;
        }
        const target = new URL(value.authorizeUrl);
        if (target.protocol !== "https:") throw new Error("Invalid authorization page.");
        running = true;
        cancel.hidden = false;
        deadline = Date.now() + 3e5;
        if (popup) popup.location.replace(target.href);
        else {
          const fallback = dialog.querySelector("[data-account-fallback]");
          fallback.href = target.href;
          fallback.hidden = false;
        }
        status.textContent = "Complete sign-in and authorization in the platform window. This page will update automatically.";
        const poll = async () => {
          if (!running || !dialog.isConnected) return;
          try {
            const state = await refreshAccount();
            if (state.status === "signed-in") {
              await stop(false);
              try {
                localStorage.setItem("sugarat.account.changed", String(Date.now()));
              } catch {
              }
              dialog.close();
              return;
            }
          } catch {
          }
          if (Date.now() >= deadline) {
            await stop();
            status.textContent = "Authorization was not completed. Start a new sign-in to try again.";
            action.disabled = false;
            cancel.hidden = true;
            return;
          }
          timer = setTimeout(poll, 1800);
        };
        timer = setTimeout(poll, 1200);
      } catch (error) {
        popup?.close();
        status.textContent = error.message;
        action.disabled = false;
      }
    };
  }
  function initPlatformAccount({ headerButton = true } = {}) {
    const header = headerButton && (document.querySelector(".pg-header") || document.querySelector("header"));
    if (header && !header.querySelector("[data-platform-signin]")) {
      const button = document.createElement("button");
      button.className = "platform-signin";
      button.dataset.platformSignin = "";
      button.textContent = "Sign in to Sugarat";
      const tools = header.querySelector(".sa-tools");
      if (tools) {
        button.classList.add("platform-signin-icon");
        button.setAttribute("aria-label", "Sign in to Sugarat");
        button.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>';
        tools.prepend(button);
      } else header.append(button);
    }
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-platform-signin]")) openSignIn();
    });
    window.addEventListener("focus", () => {
      void refreshAccount().catch(() => {
      });
    });
    window.addEventListener("storage", (event) => {
      if (event.key === "sugarat.account.changed") void refreshAccount().catch(() => {
      });
    });
    void refreshAccount().catch(() => {
    });
  }

  // src/web/platform-client.js
  async function bot(operation, signal) {
    const response = await fetch("/api/sugarat-community", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([...signal ? [signal] : [], AbortSignal.timeout(6e4)]),
      headers: { "Content-Type": "application/json", "X-Sugarat-Account": accountState().account || "" },
      body: JSON.stringify(operation)
    });
    const body = await response.json();
    if (!response.ok) {
      const error = new Error(body.error?.message || "The community request failed.");
      error.code = body.error?.code;
      if (response.status === 401) {
        requireSignIn();
      }
      if (response.status === 409) void refreshAccount().catch(() => {
      });
      throw error;
    }
    return body.data;
  }
  var readBot = (path, signal) => bot({ method: "GET", path }, signal);
  var writeBot = (action, fields, signal) => bot({ method: "POST", action, ...fields }, signal);
  async function productPage(query = {}, signal) {
    const q2 = new URLSearchParams({ scope: query.scope || "all", page: query.page || "1", page_size: query.pageSize || "20" });
    if (query.q) q2.set("keyword", query.q);
    if (query.categoryId) q2.set("category_id", query.categoryId);
    const result = await readBot("/api/firmware/products?" + q2, signal);
    if (!Array.isArray(result?.items) || !Number.isSafeInteger(result.total) || !Number.isSafeInteger(result.page_size) || result.page_size < 1) throw new Error("Invalid community page.");
    return result;
  }
  var versions = async (id, signal) => (await readBot(`/api/firmware/list?product_id=${id}&page=1&page_size=100`, signal)).items;
  function checkedStorage(value) {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !["draft-user.s3.us-east-2.amazonaws.com", "bot.sugarat.ai", "pub-e9213ff7ca1945e29da8264df7d7b5df.r2.dev", "48badfe5cd1e197e14f288aa45ef8b04.r2.cloudflarestorage.com"].includes(url.hostname)) throw new Error("Unrecognized firmware storage service.");
    return url.href;
  }
  async function putUpload(url, bytes, type, signal) {
    const response = await fetch(checkedStorage(url), { method: "PUT", body: bytes, headers: { "Content-Type": type }, credentials: "omit", mode: "cors", redirect: "error", referrerPolicy: "no-referrer", signal });
    if (!response.ok) throw new Error(`Storage upload failed (${response.status}). The version has not been submitted.`);
  }

  // src/web/firmware-validation.js
  var import_buffer = __toESM(require_buffer(), 1);

  // node_modules/@noble/hashes/_u64.js
  var fromNumH = (n) => n / 2 ** 32 | 0;
  var fromNumL = (n) => n >>> 0;
  function setU64FromNum(view, byteOffset, n, isLE) {
    const h3 = fromNumH(n);
    const l3 = fromNumL(n);
    view.setUint32(byteOffset, isLE ? l3 : h3, isLE);
    view.setUint32(byteOffset + 4, isLE ? h3 : l3, isLE);
  }

  // node_modules/@noble/hashes/utils.js
  function isBytes(a2) {
    return a2 instanceof Uint8Array || ArrayBuffer.isView(a2) && a2.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a2 && a2.BYTES_PER_ELEMENT === 1;
  }
  var atitle = (title) => title ? `"${title}" ` : "";
  function anumber(n, title = "") {
    if (typeof n !== "number")
      throw new TypeError(atitle(title) + "expected number, got " + typeof n);
    if (!Number.isSafeInteger(n) || n < 0)
      throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
    return n;
  }
  function abytes(value, length, title = "") {
    if (isBytes(value) && (length === void 0 || value.length === length))
      return value;
    if (length !== void 0)
      anumber(length, "length");
    const bytes = isBytes(value);
    const ofLen = length !== void 0 ? ` of length ${length}` : "";
    const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
    const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
    if (!bytes)
      throw new TypeError(message);
    throw new RangeError(message);
  }
  var aobject = (value, label) => {
    if (value === null || typeof value !== "object" || Array.isArray(value))
      throw new TypeError((label === "object" ? "" : `"${label}" `) + "expected object, got type=" + typeof value);
  };
  var aopts = (value, label) => {
    aobject(value, label);
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null)
      throw new TypeError(`"${label}" expected plain object`);
    if (Object.hasOwn(value, "__proto__"))
      throw new TypeError(`"${label}.__proto__" is not allowed`);
  };
  function aexists(instance, checkFinished = true) {
    if (instance.destroyed)
      throw new Error("hash was destroyed");
    if (checkFinished && instance.finished)
      throw new Error("digest() was already called");
  }
  function aoutput(out, instance) {
    abytes(out, void 0, "output");
    const min = instance.outputLen;
    if (!(out.length >= min)) {
      throw new RangeError('"output" expected length >= ' + min);
    }
  }
  function clean(...arrays) {
    for (let i2 = 0; i2 < arrays.length; i2++) {
      arrays[i2].fill(0);
    }
  }
  function createView(arr) {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  function rotr(word, shift) {
    return word << 32 - shift | word >>> shift;
  }
  function rotl(word, shift) {
    return word << shift | word >>> 32 - shift >>> 0;
  }
  function checkOpts(defaults, opts, title = "opts") {
    aopts(defaults, "defaults");
    if (opts !== void 0)
      aopts(opts, title);
    const merged = Object.assign(/* @__PURE__ */ Object.create(null), defaults, opts);
    return merged;
  }
  function createHasher(hashCons, info = {}) {
    if (typeof hashCons !== "function")
      throw new TypeError('"hashCons" expected function, got type=' + typeof hashCons);
    info = checkOpts({}, info, "info");
    const hashC = (msg, opts) => hashCons(opts).update(msg).digest();
    const tmp = hashCons(void 0);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.canXOF = tmp.canXOF;
    hashC.create = (opts) => hashCons(opts);
    Object.assign(hashC, info);
    return Object.freeze(hashC);
  }
  var oidNist = (suffix) => ({
    // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
    // Larger suffix values would need base-128 OID encoding and a different length byte.
    oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
  });

  // node_modules/@noble/hashes/_md.js
  function Chi(a2, b2, c2) {
    return a2 & b2 ^ ~a2 & c2;
  }
  function Maj(a2, b2, c2) {
    return a2 & b2 ^ a2 & c2 ^ b2 & c2;
  }
  var HashMD = class {
    blockLen;
    outputLen;
    canXOF = false;
    padOffset;
    isLE;
    // For partial updates less than block size
    buffer;
    view;
    finished = false;
    length = 0;
    pos = 0;
    destroyed = false;
    constructor(blockLen, outputLen, padOffset, isLE) {
      this.blockLen = blockLen;
      this.outputLen = outputLen;
      this.padOffset = padOffset;
      this.isLE = isLE;
      this.buffer = new Uint8Array(blockLen);
      this.view = createView(this.buffer);
    }
    update(data) {
      aexists(this);
      abytes(data);
      const { view, buffer, blockLen } = this;
      const len = data.length;
      let processed = false;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        if (take === blockLen) {
          const dataView = createView(data);
          for (; blockLen <= len - pos; pos += blockLen)
            this.process(dataView, pos);
          processed = true;
          continue;
        }
        buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
        this.pos += take;
        pos += take;
        if (this.pos === blockLen) {
          this.process(view, 0);
          this.pos = 0;
          processed = true;
        }
      }
      this.length += data.length;
      if (processed)
        this.roundClean();
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const { buffer, view, blockLen, isLE } = this;
      let { pos } = this;
      buffer[pos++] = 128;
      buffer.fill(0, pos);
      if (this.padOffset > blockLen - pos) {
        this.process(view, 0);
        buffer.fill(0);
      }
      setU64FromNum(view, blockLen - 8, this.length * 8, isLE);
      this.process(view, 0);
      this.roundClean();
      const oview = out === buffer ? view : createView(out);
      const len = this.outputLen;
      const outLen = len / 4;
      const state = this.get();
      if (len % 4 || outLen > state.length)
        throw new Error("invalid outputLen");
      for (let i2 = 0; i2 < outLen; i2++)
        oview.setUint32(4 * i2, state[i2], isLE);
    }
    digest() {
      const { buffer, outputLen } = this;
      this.digestInto(buffer);
      const res = buffer.slice(0, outputLen);
      this.destroy();
      return res;
    }
    _cloneIntoMeta(to) {
      const { buffer, length, finished, destroyed, pos } = this;
      to.destroyed = destroyed;
      to.finished = finished;
      to.length = length;
      to.pos = pos;
      if (pos)
        to.buffer.set(buffer);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
  };
  var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);

  // node_modules/@noble/hashes/sha2.js
  var SHA256_K = /* @__PURE__ */ Uint32Array.from([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
  var SHA2_32B = class extends HashMD {
    // We cannot use array here since array allows indexing by variable
    // which means optimizer/compiler cannot use registers.
    // Numeric initializers matter: starting the fields as `undefined` changes
    // V8's field representation and makes sha256 3x slower (measured).
    A = 0;
    B = 0;
    C = 0;
    D = 0;
    E = 0;
    F = 0;
    G = 0;
    H = 0;
    constructor(outputLen, IV) {
      super(64, outputLen, 8, false);
      this.A = IV[0] | 0;
      this.B = IV[1] | 0;
      this.C = IV[2] | 0;
      this.D = IV[3] | 0;
      this.E = IV[4] | 0;
      this.F = IV[5] | 0;
      this.G = IV[6] | 0;
      this.H = IV[7] | 0;
    }
    get() {
      const { A, B: B2, C: C2, D: D2, E: E2, F: F2, G: G2, H } = this;
      return [A, B2, C2, D2, E2, F2, G2, H];
    }
    // prettier-ignore
    set(A, B2, C2, D2, E2, F2, G2, H) {
      this.A = A | 0;
      this.B = B2 | 0;
      this.C = C2 | 0;
      this.D = D2 | 0;
      this.E = E2 | 0;
      this.F = F2 | 0;
      this.G = G2 | 0;
      this.H = H | 0;
    }
    _cloneInto(to) {
      (to ||= new this.constructor()).set(...this.get());
      return this._cloneIntoMeta(to);
    }
    process(view, offset) {
      for (let i2 = 0; i2 < 16; i2++, offset += 4)
        SHA256_W[i2] = view.getUint32(offset, false);
      for (let i2 = 16; i2 < 64; i2++) {
        const W15 = SHA256_W[i2 - 15];
        const W2 = SHA256_W[i2 - 2];
        const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
        const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
        SHA256_W[i2] = s1 + SHA256_W[i2 - 7] + s0 + SHA256_W[i2 - 16] | 0;
      }
      let { A, B: B2, C: C2, D: D2, E: E2, F: F2, G: G2, H } = this;
      for (let i2 = 0; i2 < 64; i2++) {
        const sigma1 = rotr(E2, 6) ^ rotr(E2, 11) ^ rotr(E2, 25);
        const T1 = H + sigma1 + Chi(E2, F2, G2) + SHA256_K[i2] + SHA256_W[i2] | 0;
        const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
        const T2 = sigma0 + Maj(A, B2, C2) | 0;
        H = G2;
        G2 = F2;
        F2 = E2;
        E2 = D2 + T1 | 0;
        D2 = C2;
        C2 = B2;
        B2 = A;
        A = T1 + T2 | 0;
      }
      A = A + this.A | 0;
      B2 = B2 + this.B | 0;
      C2 = C2 + this.C | 0;
      D2 = D2 + this.D | 0;
      E2 = E2 + this.E | 0;
      F2 = F2 + this.F | 0;
      G2 = G2 + this.G | 0;
      H = H + this.H | 0;
      this.set(A, B2, C2, D2, E2, F2, G2, H);
    }
    roundClean() {
      clean(SHA256_W);
    }
    destroy() {
      this.destroyed = true;
      this.set(0, 0, 0, 0, 0, 0, 0, 0);
      clean(this.buffer);
    }
  };
  var _SHA256 = class extends SHA2_32B {
    constructor() {
      super(32, SHA256_IV);
    }
  };
  var sha256 = /* @__PURE__ */ createHasher(
    () => new _SHA256(),
    /* @__PURE__ */ oidNist(1)
  );

  // node_modules/@noble/hashes/legacy.js
  var SHA1_IV = /* @__PURE__ */ Uint32Array.from([
    1732584193,
    4023233417,
    2562383102,
    271733878,
    3285377520
  ]);
  var p32 = /* @__PURE__ */ Math.pow(2, 32);
  var K = /* @__PURE__ */ Array.from({ length: 64 }, (_2, i2) => Math.floor(p32 * Math.abs(Math.sin(i2 + 1))));
  var MD5_IV = /* @__PURE__ */ SHA1_IV.slice(0, 4);
  var MD5_W = /* @__PURE__ */ new Uint32Array(16);
  var MD5_SHIFTS = /* @__PURE__ */ (() => {
    const S = [
      [7, 12, 17, 22],
      [5, 9, 14, 20],
      [4, 11, 16, 23],
      [6, 10, 15, 21]
    ];
    return Uint8Array.from({ length: 64 }, (_2, i2) => S[Math.floor(i2 / 16)][i2 % 4]);
  })();
  var _MD5 = class extends HashMD {
    A = MD5_IV[0] | 0;
    B = MD5_IV[1] | 0;
    C = MD5_IV[2] | 0;
    D = MD5_IV[3] | 0;
    constructor() {
      super(64, 16, 8, true);
    }
    get() {
      const { A, B: B2, C: C2, D: D2 } = this;
      return [A, B2, C2, D2];
    }
    set(A, B2, C2, D2) {
      this.A = A | 0;
      this.B = B2 | 0;
      this.C = C2 | 0;
      this.D = D2 | 0;
    }
    _cloneInto(to) {
      (to ||= new this.constructor()).set(...this.get());
      return this._cloneIntoMeta(to);
    }
    process(view, offset) {
      for (let i2 = 0; i2 < 16; i2++, offset += 4)
        MD5_W[i2] = view.getUint32(offset, true);
      let { A, B: B2, C: C2, D: D2 } = this;
      for (let i2 = 0; i2 < 64; i2++) {
        let F2, g2;
        if (i2 < 16) {
          F2 = Chi(B2, C2, D2);
          g2 = i2;
        } else if (i2 < 32) {
          F2 = Chi(D2, B2, C2);
          g2 = (5 * i2 + 1) % 16;
        } else if (i2 < 48) {
          F2 = B2 ^ C2 ^ D2;
          g2 = (3 * i2 + 5) % 16;
        } else {
          F2 = C2 ^ (B2 | ~D2);
          g2 = 7 * i2 % 16;
        }
        F2 = F2 + A + K[i2] + MD5_W[g2];
        A = D2;
        D2 = C2;
        C2 = B2;
        B2 = B2 + rotl(F2, MD5_SHIFTS[i2]);
      }
      A = A + this.A | 0;
      B2 = B2 + this.B | 0;
      C2 = C2 + this.C | 0;
      D2 = D2 + this.D | 0;
      this.set(A, B2, C2, D2);
    }
    roundClean() {
      clean(MD5_W);
    }
    destroy() {
      this.destroyed = true;
      this.set(0, 0, 0, 0);
      clean(this.buffer);
    }
  };
  var md5 = /* @__PURE__ */ createHasher(() => new _MD5());

  // src/web/firmware-validation.js
  var hex = (bytes) => import_buffer.Buffer.from(bytes).toString("hex");
  var sha = (bytes) => hex(sha256(bytes));
  var md5hex = (bytes) => hex(md5(bytes));
  var same = (a2, b2) => a2.length === b2.length && a2.every((value, at2) => value === b2[at2]);
  function crc32(bytes) {
    let crc = 4294967295;
    for (const byte of bytes) {
      crc ^= byte;
      for (let i2 = 0; i2 < 8; i2++) crc = crc >>> 1 ^ (crc & 1 ? 3988292384 : 0);
    }
    return (crc ^ 4294967295) >>> 0;
  }
  function applicationIdentity(input) {
    const bytes = import_buffer.Buffer.from(input);
    if (bytes.length < 288 || bytes[0] !== 233 || bytes.readUInt16LE(12) !== 9 || bytes.readUInt32LE(32) !== 2882360370) throw new Error("Not a complete ESP32-S3 application image.");
    const text2 = (at2) => bytes.subarray(at2, at2 + 32).toString("utf8").replace(/\0.*$/su, "");
    const project = text2(80), version = text2(48);
    if (!/^[A-Za-z0-9_.-]{1,32}$/.test(project) || ["wifi", "device", "push", "launcher"].includes(project.toLowerCase()) || !version) throw new Error("Invalid application identity.");
    return { project, version };
  }
  function expectedApplicationVersion(release) {
    if (release.bot && typeof release.buildVersion === "string") return release.buildVersion;
    if (!release.bot && release.id === 9 && release.version === "0.1.1" && release.product?.id === 1 && release.hardwareRevision?.id === 1 && release.firmware.sha256 === "ba14a3d58a817f8f5402f4f7f29c216b1acefebcd2e9ed4f1d04df5672124d30") return "0.1.0";
    return release.version;
  }
  function validateApplication(input, release, { allowLauncher = false } = {}) {
    const bytes = import_buffer.Buffer.from(input), identity = applicationIdentity(bytes), file = release.firmware;
    const expectedVersion = expectedApplicationVersion(release);
    if (bytes.length !== file.sizeBytes || sha(bytes) !== file.sha256 || identity.version !== expectedVersion || !release.bot && expectedVersion !== release.version && identity.project !== "sugarat_radio") throw new Error("Firmware does not match this published release.");
    const segments = bytes[1];
    if (segments < 1 || segments > 16 || bytes[23] !== 1) throw new Error("Invalid application segments.");
    let end = 24, checksum2 = 239;
    for (let i2 = 0; i2 < segments; i2++) {
      if (end + 8 > bytes.length) throw new Error("Truncated application.");
      const start = end + 8;
      end = start + bytes.readUInt32LE(end + 4);
      if (end > bytes.length) throw new Error("Truncated application segment.");
      for (let at2 = start; at2 < end; at2++) checksum2 ^= bytes[at2];
    }
    end = Math.ceil((end + 1) / 16) * 16;
    if (end + 32 !== bytes.length || bytes[end - 1] !== checksum2 || !same(sha256(bytes.subarray(0, end)), bytes.subarray(end))) throw new Error("Application integrity check failed.");
    if (identity.project === launcherProject && !allowLauncher) {
      const error = new Error(`This file is the Sugarat launcher (v${identity.version}), not a community application. Install it from the Sugarat launcher listing. No firmware write was started.`);
      error.code = "LAUNCHER_NOT_APPLICATION";
      throw error;
    }
    return identity;
  }

  // src/web/radio-demo.js
  var radioDemoId = "local-radio";
  var radioBase = "/assets/firmware/radio-demo/";
  var radioFiles = [
    {
      "name": "sugarat-radio-bootloader.bin",
      "offset": 0,
      "bytes": 20832,
      "sha256": "cedfe3e2c3f84d6a72dd4adab81a94ed68e972b5e5ae551b5c05b216c74e6a67"
    },
    {
      "name": "sugarat-radio-partition-table.bin",
      "offset": 32768,
      "bytes": 3072,
      "sha256": "e8b064efc3ae6db5da285f6393f21876584b0157eeeb86803aa6f4c5e64d1bd0"
    },
    {
      "name": "sugarat-radio-sugarat_radio.bin",
      "offset": 65536,
      "bytes": 3384016,
      "sha256": "53c9271cbb0562f6763642c2b969d61c0eacf608d43b789e9125af3705ec78f7"
    },
    {
      "name": "sugarat-radio-ota_data_initial.bin",
      "offset": 16715776,
      "bytes": 8192,
      "sha256": "7d2c7ac4888bfd75cd5f56e8d61f69595121183afc81556c876732fd3782c62f"
    }
  ];
  var app = radioFiles.find((file) => file.offset === 65536);
  var radioDemo = {
    id: radioDemoId,
    demo: true,
    title: "Sugarat Radio",
    summary: "Local test listing \xB7 real radio firmware for the Sugarat V1 round badge.",
    author: { nickname: "Sugarat" },
    category: { id: "music", name: "Music" },
    compatibleDevices: [{ id: 1, name: "Sugarat V1 \xB7 32 MiB Flash" }],
    latestVersion: { id: 1, version: "0.1.0" },
    downloadCount: 0,
    heatScore: 0,
    featured: false,
    coverUrl: radioBase + "cover.webp",
    license: "apache",
    sourceUrl: "https://github.com/suoyousheng-bot/sugarat-hardware-kit",
    content: `## A real radio build for browser installation tests
This is a local test listing, not a published community release. The BIN is the actual Sugarat Radio v0.1.0 application, with matching bootloader, partition table and OTA data. It includes 13 radio skins, Wi-Fi setup and internet radio playback.

The listing appears only when the community service is unavailable or contains no published plays. It is hidden when real community data is available.

Use single-application installation. This replaces the current firmware and resets device settings. Back up your badge first if needed.

## License and notices
Download the original [license](${radioBase}LICENSE), [notices](${radioBase}NOTICE), [licensing notes](${radioBase}LICENSING.md) and [trademark notice](${radioBase}TRADEMARK.md).`,
    requirements: "Sugarat V1 ESP32-S3 round badge with 32 MiB Flash. Desktop Chrome or Edge over HTTPS or localhost, plus a USB data cable. After installation, configure 2.4 GHz Wi-Fi on the badge. This build does not target OJBadge or Waveshare boards.",
    testing: "Packaged application size, SHA-256, ESP32-S3 image integrity and version checked locally. This exact packaged build has not been flashed through this website or accepted for screen, touch, Wi-Fi or audio operation in this task.",
    publishedVersion: {
      id: 1,
      version: "0.1.0",
      product: { id: 1, name: "Sugarat round badge" },
      hardwareRevision: { id: 1, name: "Sugarat V1" },
      releaseNotes: "Temporary local test listing with real firmware. Single application only; not reviewed for multi-application installation.",
      firmware: { filename: app.name, sizeBytes: app.bytes, sha256: app.sha256 }
    }
  };
  function isRadioDemo(play) {
    const release = play?.publishedVersion, file = release?.firmware;
    return play?.id === radioDemoId && play.demo === true && release?.id === 1 && release.version === "0.1.0" && release.product?.id === 1 && release.hardwareRevision?.id === 1 && file?.filename === app.name && file.sizeBytes === app.bytes && file.sha256 === app.sha256;
  }

  // src/web/community-client.js
  var repository = "https://github.com/suoyousheng-bot/sugarat-hardware-kit";
  var kitEntry = `${repository}/blob/main/AGENTS.md`;
  var handoff = `Read ${kitEntry} and get the complete kit from the main branch: git clone --branch main --single-branch ${repository}.git. For an existing checkout, verify the repository and branch first, preserve uncommitted changes, and clone main into a new directory if the checkout differs. Follow its Skill to develop an application for my Sugarat ESP32-S3 round badge based on the requirements I describe next. Check my existing project and environment, preserve my code, obtain my authorization before resetting the device or overwriting firmware, and report compilation, flashing and physical verification separately.`;
  var esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  var firmwareDownloadUrl = checkedStorage;
  var products = /* @__PURE__ */ new Map();
  onAccount(() => products.clear());
  var validId = (value) => /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));
  var brandDeviceText = (value) => typeof value === "string" ? value.replace(
    /(?<![\w@./-])(?:(an)\s+)?(?:Sugarat(?:\s*\/\s*|\s+or\s+|\s+))?SDGOODS(?=\s+(?:V1|ESP32-S3|round(?:-screen)?|badges?|devices?)\b)/gi,
    (_2, article) => article ? `${article[0]} Sugarat` : "Sugarat"
  ) : "";
  var safeUrl = (value) => {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  };
  function endpoint({ action, playId: playId2, versionId }) {
    if (action === "options") return "/api/product-categories/all";
    if (action === "package" && validId(versionId)) return `/api/firmware/${versionId}/download-url`;
    if (action === "detail" && validId(playId2)) return `/api/firmware/list?product_id=${playId2}&page=1&page_size=100`;
    throw new Error("Unsupported community operation.");
  }
  async function api(params, signal) {
    const data = await readBot(endpoint(params), signal);
    return params.action === "options" ? { categories: data.map((c2) => ({ id: String(c2.id), name: c2.name })) } : data;
  }
  function projectProduct(product) {
    if (!validId(product?.id) || typeof product.name !== "string" || product.description != null && typeof product.description !== "string") throw new Error("Invalid community product.");
    products.set(product.id, product);
    const play = product.extra_info?.play || {};
    const game = play.web_game;
    const gameUrl = product.is_official === true && typeof game?.controller === "string" && /^[a-z0-9_-]{2,64}$/.test(game.controller) ? safeUrl(game.url) : "";
    return {
      bot: true,
      id: product.id,
      title: product.name,
      summary: brandDeviceText(product.description) || "",
      raw: product,
      author: { nickname: product.is_official ? "Sugarat official" : `Creator #${product.user_id}` },
      category: { id: String(product.category_id || ""), name: product.category_name || "Uncategorized" },
      compatibleDevices: [{ id: product.hardware_id, name: brandDeviceText(product.hardware_name).replace(/^SDGOODS$/i, "Sugarat") || "Sugarat" }],
      latestVersion: null,
      versionCount: product.firmware_count,
      downloadCount: product.download_count,
      heatScore: 0,
      featured: play.featured === true,
      listed: play.listed !== false,
      coverUrl: safeUrl(product.icon_url),
      content: brandDeviceText(play.content) || "",
      requirements: brandDeviceText(play.requirements) || "",
      testing: brandDeviceText(play.testing) || "",
      license: play.license || "",
      sourceUrl: play.source_url || null,
      webGameUrl: gameUrl.startsWith("https://") ? gameUrl : null,
      canManage: product.can_manage_product === true,
      canUpload: product.can_upload_firmware === true
    };
  }
  function validateCard(item) {
    if (!item || !validId(item.id) && !isRadioDemo(item) || typeof item.title !== "string") throw new Error("Invalid community play.");
    return item;
  }
  function validateDetail(item, playId2) {
    validateCard(item);
    const file = item.publishedVersion?.firmware;
    if (String(item.id) !== String(playId2) || !file || !Number.isSafeInteger(file.sizeBytes) || file.sizeBytes < 288 || file.sizeBytes > 16646144 || typeof file.filename !== "string" || !(file.sha256 === null && item.bot && /^[a-f0-9]{32}$/.test(file.md5) || /^[a-f0-9]{64}$/.test(file.sha256))) throw new Error("The community returned invalid release metadata.");
    return item;
  }
  function communityVersions(rows, productId, launcher = false) {
    return rows.filter((row) => row.product_id === Number(productId) && (!launcher || !isFullFirmware(row)) && row.is_published && (row.is_official || row.review_status === "approved" || row.can_manage)).sort((a2, b2) => b2.version_code - a2.version_code || b2.id - a2.id);
  }
  async function list(query = {}, signal) {
    if (!/^[1-9]\d*$/.test(query.pageSize || "20") || Number(query.pageSize || 20) > 50) throw new Error("Invalid page size.");
    const page = await productPage(query, signal);
    const shown = page.items.filter((product) => query.scope === "mine" || product.extra_info?.play?.listed !== false);
    const items = shown.map((product) => {
      const card2 = projectProduct(product);
      const launcher = isLauncherPlay(card2);
      const latest = product.latest_firmware;
      const versionCount = query.scope === "mine" ? product.firmware_count : product.public_firmware_count;
      const published = product.public_firmware_count > 0 && ["official", "community"].includes(latest?.source);
      const latestVersion = published && validId(latest.id) && typeof latest.version === "string" && (!launcher || !isFullFirmware(latest)) ? { id: latest.id, version: latest.version } : null;
      const code = latestVersion && !launcher ? latest.download_code : null;
      return {
        ...card2,
        versionCount: Number.isSafeInteger(versionCount) && versionCount >= 0 ? versionCount : 0,
        latestVersion,
        downloadCode: typeof code === "string" && /^[0-9]{6}$/.test(code) ? code : null
      };
    });
    return { items, total: page.total - (page.items.length - shown.length), page: page.page, pageSize: page.page_size, hasMore: page.page * page.page_size < page.total };
  }
  async function detail(playId2, signal) {
    if (signal?.aborted) throw signal.reason;
    if (playId2 === radioDemoId) return structuredClone(radioDemo);
    if (!validId(playId2)) throw new Error("Invalid play.");
    const rows = await versions(playId2, signal);
    let product = products.get(Number(playId2));
    if (!product) {
      const key = rows[0]?.product_key;
      if (!key) throw new Error("This play has no visible versions. Open it from My plays.");
      product = (await productPage({ q: key, pageSize: "100" }, signal)).items.find((row) => row.id === Number(playId2));
    }
    if (!product) throw new Error("This play is not visible on Sugarat.");
    const releases = communityVersions(rows, playId2, isLauncherPlay({ raw: product })).map((row) => ({
      bot: true,
      id: row.id,
      appProject: row.extra_info?.app_project || null,
      versionCode: row.version_code,
      firmwareType: row.firmware_type,
      flashAddress: row.flash_address,
      isPublic: row.is_public,
      version: row.version,
      releaseNotes: row.changelog,
      publishedAt: row.created_at,
      official: row.is_official,
      reviewStatus: row.review_status,
      canManage: row.can_manage,
      downloadCode: isLauncherPlay({ raw: product }) ? null : row.download_code,
      // The bot platform identifies Sugarat hardware. This is the website installer's explicit target configuration, not a bot product/revision ID.
      product: { id: 1, name: "Sugarat round badge" },
      hardwareRevision: { id: 1, name: "Sugarat V1 \xB7 32 MiB (confirm on device)" },
      firmware: { filename: row.file_name, sizeBytes: row.file_size, md5: row.file_md5, sha256: row.extra_info?.sha256 || null }
    }));
    return { ...projectProduct(product), releases, allVersions: rows, versionCount: releases.length, latestVersion: releases[0] ? { id: releases[0].id, version: releases[0].version } : null, publishedVersion: releases[0] || null };
  }
  var publicRelease = (row) => row.isPublic && (row.official || row.reviewStatus === "approved");
  async function latestLauncherDetail(signal) {
    const product = (await productPage({ q: "sugarat_launcher", pageSize: "100" }, signal)).items.map(projectProduct).find(isLauncherPlay);
    if (!product) throw new Error("The Sugarat launcher is not published in the community.");
    const fresh = await detail(product.id, signal), release = fresh.releases.find(publicRelease);
    if (!release) throw new Error("No public Sugarat launcher version is available.");
    fresh.publishedVersion = release;
    return fresh;
  }
  async function latestLauncher(signal, progress) {
    const play = await latestLauncherDetail(signal), bytes = await getPackage(play, signal, progress, { allowLauncherDownload: true });
    const identity = applicationIdentity(bytes);
    if (identity.project !== launcherProject) throw new Error("The community launcher download is not the Sugarat launcher.");
    return { bytes, identity, release: play.publishedVersion };
  }
  async function assertLatestLauncher(selected, signal) {
    const latest = (await latestLauncherDetail(signal)).publishedVersion;
    if (latest.id !== selected.id || latest.version !== selected.version || latest.firmware.md5 !== selected.firmware.md5 || latest.firmware.sizeBytes !== selected.firmware.sizeBytes)
      throw new Error("A newer Sugarat launcher was published. Reconnect to review the installation again.");
  }
  function coverUrl(play) {
    return isRadioDemo(play) ? play.coverUrl : safeUrl(play.coverUrl);
  }
  function cover(play, square = false) {
    return `<div class="live-cover${square ? " live-cover-square" : ""}"><div class="live-bezel">${play.coverUrl ? `<img src="${esc(coverUrl(play))}" referrerpolicy="no-referrer" alt="${esc(play.title)} screen capture" width="360" height="360" loading="lazy">` : '<span class="live-no-cover">No cover provided</span>'}</div></div>`;
  }
  async function getPackage(play, signal, progress = () => {
  }, options = {}) {
    validateDetail(play, play.id);
    const release = play.publishedVersion, file = release.firmware;
    const downloadSignal = AbortSignal.any([...signal ? [signal] : [], AbortSignal.timeout(6e4)]);
    options = { ...options, play };
    if (isRadioDemo(play)) return downloadFirmware(radioBase + file.filename, file, downloadSignal, progress, void 0, options);
    const latest = await detail(play.id, downloadSignal);
    const current2 = latest.releases.find((row) => row.id === release.id);
    if (!current2 || current2.version !== release.version || current2.firmware.md5 !== file.md5 || current2.firmware.sha256 && current2.firmware.sha256 !== file.sha256 || current2.firmware.sizeBytes !== file.sizeBytes || current2.firmware.filename !== file.filename) throw new Error("This release changed. Reopen the play details.");
    const grant = await api({ action: "package", versionId: release.id }, downloadSignal);
    if (grant.id !== release.id || grant.file_size !== file.sizeBytes || grant.file_md5 !== file.md5 || grant.file_name !== file.filename) throw new Error("Download does not match the selected version.");
    return downloadFirmware(firmwareDownloadUrl(grant.download_url), file, downloadSignal, progress, release, options);
  }
  async function downloadFirmware(url, file, signal, progress, release, options = {}) {
    const response = await fetch(url, { signal, mode: "cors", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
    if (!response.ok || !response.body) throw new Error("File service did not return a file.");
    if (Number(response.headers.get("Content-Length")) > file.sizeBytes) {
      await response.body.cancel();
      throw new Error("The file exceeds its published size.");
    }
    const reader = response.body.getReader(), chunks = [];
    let count = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        count += value.byteLength;
        if (count > file.sizeBytes) throw new Error("The file exceeds its published size.");
        chunks.push(value);
        progress(count, file.sizeBytes);
      }
    } finally {
      await reader.cancel();
      reader.releaseLock();
    }
    const bytes = new Uint8Array(count);
    let at2 = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, at2);
      at2 += chunk.length;
    }
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), (b2) => b2.toString(16).padStart(2, "0")).join("");
    if (bytes.length !== file.sizeBytes || file.sha256 && hash !== file.sha256 || file.md5 && md5hex(bytes) !== file.md5) throw new Error("Downloaded firmware failed its SHA-256 check.");
    if (!file.sha256) file.sha256 = hash;
    if (release?.bot) release.buildVersion = applicationIdentity(bytes).version;
    if (release) validateApplication(bytes, release, { allowLauncher: options.allowLauncherDownload === true });
    return bytes;
  }
  async function copyPrompt(text2, status, fallback) {
    try {
      await navigator.clipboard.writeText(text2);
      status.textContent = "Prompt copied. Paste it into your Agent, then describe what you want to build.";
    } catch {
      status.textContent = "Automatic copy is unavailable. Select and copy the prompt below.";
      if (fallback) {
        fallback.hidden = false;
        fallback.value = text2;
        fallback.focus();
        fallback.select();
      }
    }
  }

  // src/web/platform-editor.js
  var waitingForEditor = false;
  var licenses = [["mit", "MIT"], ["apache", "Apache 2.0"], ["personal", "Personal use"]];
  async function inspectUpload(file) {
    if (!file || file.size < 288 || file.size > 16646144 || !/^[^/\\]{1,200}\.bin$/i.test(file.name)) throw new Error("Choose an ESP32-S3 application BIN, up to 15.875 MiB.");
    const bytes = new Uint8Array(await file.arrayBuffer()), identity = applicationIdentity(bytes), hash = sha(bytes);
    validateApplication(bytes, { version: identity.version, firmware: { sizeBytes: bytes.length, sha256: hash } });
    const match = /^(\d{1,4})\.(\d{1,2})\.(\d{1,2})(?:[-+][0-9A-Za-z.+-]*)?$/.exec(identity.version);
    if (!match) throw new Error("Set the firmware PROJECT_VER to MAJOR.MINOR.PATCH and rebuild.");
    return { bytes, project: identity.project, version: identity.version, versionCode: Number(match[1]) * 1e4 + Number(match[2]) * 100 + Number(match[3]), sha256: hash, md5: md5hex(bytes) };
  }
  async function cropCover(file) {
    if (!file || file.size > 10485760 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a PNG, JPEG or WebP cover up to 10 MiB.");
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 300;
      const context = canvas.getContext("2d"), side2 = Math.min(bitmap.width, bitmap.height);
      context.fillStyle = "#fff";
      context.fillRect(0, 0, 300, 300);
      context.drawImage(bitmap, (bitmap.width - side2) / 2, (bitmap.height - side2) / 2, side2, side2, 0, 0, 300, 300);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
      if (!blob) throw new Error("Could not prepare the cover.");
      return blob;
    } finally {
      bitmap.close();
    }
  }
  async function openEditor(product) {
    try {
      await refreshAccount();
    } catch {
    }
    if (accountState().status !== "signed-in") {
      if (!waitingForEditor && !product) {
        waitingForEditor = true;
        const off = onAccount((value) => {
          if (value.status === "signed-in") {
            waitingForEditor = false;
            off();
            void openEditor();
          }
        });
      }
      openSignIn();
      return;
    }
    const raw = product?.raw || product, play = raw?.extra_info?.play || {}, account = accountState().account;
    let productId = raw?.id, originalKey = raw?.product_key, busy = false, uncertain = false;
    const input = (name, label, value, max, required = true, textarea = false) => `<label>${label}${textarea ? `<textarea name="${name}" maxlength="${max}" ${required ? "required" : ""} rows="${max > 2e3 ? 6 : 3}">${esc(value || "")}</textarea>` : `<input name="${name}" maxlength="${max}" value="${esc(value || "")}" ${required ? "required" : ""}>`}</label>`;
    const dialog = modal(`<div class="live-dialog-body"><p class="dev-eyebrow">MY PLAYS / SUGARAT PLATFORM</p><h2>${productId ? "Edit your play." : "Share a new play."}</h2><p>One play, multiple firmware versions. Public releases enter platform review.</p><form class="platform-play-form">${input("title", "Title \xB7 up to 100 characters", raw?.name, 100)}${input("summary", "Summary \xB7 up to 500 characters", raw?.description, 500, true, true)}<label>Category<select name="category" required><option value="">Loading categories\u2026</option></select></label>${input("content", "About this play \xB7 Markdown", play.content, 2e4, true, true)}${input("requirements", "Hardware and setup requirements", play.requirements, 2e3, true, true)}${input("testing", "Testing \xB7 describe only what was verified", play.testing, 2e3, true, true)}<label>License<select name="license">${licenses.map(([v, label]) => `<option value="${v}" ${play.license === v ? "selected" : ""}>${label}</option>`).join("")}</select></label>${input("tags", "Tags \xB7 comma-separated, up to 5", (play.tags || []).join(", "), 104, false)}${input("source", "Source repository \xB7 HTTPS, optional", play.source_url, 2048, false)}<label>Cover \xB7 centered 300 \xD7 300 JPEG<input name="cover" type="file" accept="image/png,image/jpeg,image/webp" ${raw?.icon_url ? "" : "required"}></label>${raw?.icon_url ? "<p>Leave the cover empty to keep the current image.</p>" : ""}<hr><h3>${productId ? "Add a new version (optional)" : "First firmware version"}</h3><label>Application BIN \xB7 ESP32-S3<input name="firmware" type="file" accept=".bin" ${productId ? "" : "required"}></label><p data-image-facts role="status">The embedded firmware identity, version, checksum and digest are checked before upload.</p>${input("changelog", "Release notes \xB7 required when uploading a BIN", "", 2e3, false, true)}<label class="platform-check"><input name="public" type="checkbox"> Submit this version for public review</label><button class="dev-button dev-dark" type="submit">${productId ? "Save changes" : "Create play & upload version"}</button><p role="status" data-save-status></p></form>${productId ? '<section class="platform-versions"><h3>All versions & review status</h3><div data-versions>Loading versions\u2026</div></section><button class="dev-button dev-border" data-delete-play>Delete this play</button><div data-delete-confirm hidden><p>This permanently deletes the play and its platform records. Continue?</p><button class="dev-button dev-dark" data-confirm-delete>Delete permanently</button><button class="dev-button dev-border" data-cancel-delete>Keep this play</button></div>' : ""}</div>`, "platform-editor");
    const controller = new AbortController(), form = dialog.querySelector("form"), status = dialog.querySelector("[data-save-status]"), close = dialog.querySelector(".live-dialog-close");
    dialog.addEventListener("cancel", (event) => {
      if (busy) event.preventDefault();
    });
    dialog.addEventListener("click", (event) => {
      if (busy && event.target === dialog) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    dialog.addEventListener("close", () => controller.abort(), { once: true });
    const signal = controller.signal;
    const guard = () => {
      if (accountState().account !== account) throw new Error("Your account changed. Close this editor and reopen it.");
      if (uncertain) throw new Error("Refresh My plays to check the previous save before retrying.");
    };
    const mutate = async (action, data) => {
      guard();
      return writeBot(action, data, signal);
    };
    readBot("/api/product-categories/all", signal).then((rows) => {
      form.elements.category.innerHTML = '<option value="">Choose a category</option>' + rows.map((c2) => `<option value="${esc(c2.id)}" ${c2.id === raw?.category_id ? "selected" : ""}>${esc(c2.name)}</option>`).join("");
    }).catch((error) => {
      if (!signal.aborted) status.textContent = error.message;
    });
    async function loadVersions() {
      const host = dialog.querySelector("[data-versions]");
      if (!host) return;
      try {
        const rows = await versions(productId, signal);
        host.innerHTML = rows.length ? rows.map((row) => `<div class="platform-version"><strong>v${esc(row.version)}</strong><span>${esc(row.is_official ? "Official" : row.review_status)} \xB7 ${row.is_published ? "Published" : "Unpublished"}${!isLauncherPlay({ raw }) && row.download_code ? ` \xB7 Code ${esc(row.download_code)}` : ""}</span>${row.review_remark ? `<p>${esc(row.review_remark)}</p>` : ""}${row.can_manage && !row.is_public ? `<button type="button" class="dev-button dev-border" data-request-public="${esc(row.id)}">Submit for review</button>` : ""}</div>`).join("") : "<p>No versions uploaded yet.</p>";
      } catch (error) {
        if (!signal.aborted) host.textContent = error.message;
      }
    }
    if (productId) void loadVersions();
    dialog.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-request-public]");
      if (!button || busy) return;
      button.disabled = true;
      try {
        await mutate("request-public", { firmwareId: Number(button.dataset.requestPublic) });
        await loadVersions();
      } catch (error) {
        status.textContent = error.message;
        button.disabled = false;
      }
    });
    if (productId) {
      const confirmation = dialog.querySelector("[data-delete-confirm]");
      dialog.querySelector("[data-delete-play]").onclick = () => {
        confirmation.hidden = false;
      };
      dialog.querySelector("[data-cancel-delete]").onclick = () => {
        confirmation.hidden = true;
      };
      dialog.querySelector("[data-confirm-delete]").onclick = async () => {
        if (busy) return;
        busy = true;
        close.disabled = true;
        try {
          await mutate("delete-product", { productId });
          window.dispatchEvent(new Event("sugarat:plays-changed"));
          dialog.close();
        } catch (error) {
          status.textContent = error.message;
        } finally {
          busy = false;
          close.disabled = false;
        }
      };
    }
    form.elements.firmware.onchange = async () => {
      const host = dialog.querySelector("[data-image-facts]");
      try {
        const facts = await inspectUpload(form.elements.firmware.files[0]);
        host.textContent = `${facts.project} \xB7 v${facts.version} \xB7 ${facts.bytes.length.toLocaleString()} bytes \xB7 SHA-256 ${facts.sha256}`;
      } catch (error) {
        host.textContent = error.message;
      }
    };
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (busy || !form.reportValidity()) return;
      busy = true;
      close.disabled = true;
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      let creatingProduct = false, submittingFirmware = false;
      try {
        guard();
        const values = new FormData(form), file = form.elements.firmware.files[0], cover2 = form.elements.cover.files[0];
        const tags = String(values.get("tags")).split(",").map((v) => v.trim()).filter(Boolean);
        if (tags.length > 5 || tags.some((v) => v.length > 20)) throw new Error("Use up to 5 tags, each up to 20 characters.");
        const facts = file ? await inspectUpload(file) : null;
        if (facts && !String(values.get("changelog")).trim()) throw new Error("Add release notes before uploading a version.");
        if (facts && productId) {
          const existing = await versions(productId, signal);
          if (existing.some((v) => v.version_code >= facts.versionCode)) throw new Error("The BIN version must be newer than every existing version.");
        }
        let coverReceipt;
        if (cover2) {
          status.textContent = "Preparing and uploading the cover\u2026";
          const image = await cropCover(cover2);
          const grant = await mutate("cover-grant", { body: { filename: "cover.jpg", file_size: image.size } });
          await putUpload(grant.url, image, "image/jpeg", signal);
          coverReceipt = grant.receipt;
        }
        status.textContent = "Saving the play\u2026";
        creatingProduct = !productId;
        const saved = await mutate("save-product", { productId, body: {
          name: values.get("title"),
          description: values.get("summary"),
          category_id: Number(values.get("category")),
          originalKey,
          coverReceipt,
          extra_info: { play: { content: values.get("content"), requirements: values.get("requirements"), testing: values.get("testing"), license: values.get("license"), tags, source_url: values.get("source") || null } }
        } });
        productId = saved.id;
        originalKey = saved.product_key;
        creatingProduct = false;
        if (facts) {
          status.textContent = "Uploading the checked application BIN\u2026";
          const grant = await mutate("firmware-grant", { body: { product_id: productId, filename: file.name, file_size: facts.bytes.length } });
          await putUpload(grant.url, facts.bytes, "application/octet-stream", signal);
          status.textContent = "Registering the firmware version\u2026";
          submittingFirmware = true;
          const uploaded = await mutate("create-firmware", { body: { receipt: grant.receipt, project: facts.project, version: facts.version, md5: facts.md5, sha256: facts.sha256, changelog: values.get("changelog"), isPublic: values.get("public") === "on" } });
          submittingFirmware = false;
          status.textContent = `Play ${productId} saved. Firmware v${facts.version}: ${uploaded.review_status || "private"}.`;
        } else status.textContent = `Play ${productId} saved.`;
        form.elements.firmware.value = "";
        form.elements.cover.required = false;
        window.dispatchEvent(new Event("sugarat:plays-changed"));
        await loadVersions();
        const done = document.createElement("a");
        done.className = "dev-button dev-border";
        done.href = "/playground/my-plays.html";
        done.textContent = "View My plays";
        status.after(done);
      } catch (error) {
        uncertain = creatingProduct || submittingFirmware;
        status.textContent = `${error.message}${productId ? ` Play ID: ${productId}.` : ""}${uncertain ? " The save may have reached the platform. Refresh My plays before retrying." : ""}`;
      } finally {
        busy = false;
        close.disabled = false;
        submit.disabled = uncertain;
      }
    };
  }

  // src/web/browser-compatibility.js
  function serialCompatibility({ secureContext = globalThis.isSecureContext, serial = globalThis.navigator?.serial, userAgent = globalThis.navigator?.userAgent || "" } = {}) {
    const hasSerial = typeof serial?.requestPort === "function";
    const safari = /Safari\//.test(userAgent) && !/Chrome\/|Chromium\/|Edg\/|OPR\//.test(userAgent);
    if (!secureContext) return { supported: false, hasSerial, title: "Open a secure page to install.", message: "USB installation needs HTTPS or localhost. Open this page on the same computer as your badge using desktop Chrome or Edge." };
    if (!hasSerial) return { supported: false, hasSerial, title: safari ? "Safari cannot install firmware." : "USB installation is unavailable in this browser.", message: "Safari on Mac does not support Web Serial. Copy this page link and open it in desktop Chrome or Edge on the computer connected to your badge. You can still browse plays and download the BIN here." };
    return { supported: true, hasSerial, title: "Your browser supports USB installation.", message: "Connect your badge with a USB data cable. Keep this page open and close other tools using its serial port." };
  }
  function browserNotice(playId2) {
    const state = serialCompatibility();
    return `<aside class="live-browser-notice ${state.supported ? "is-supported" : ""}" role="note"><strong>${esc(state.title)}</strong><p>${esc(state.message)}</p>${state.supported ? "" : `<button type="button" class="dev-button dev-border" data-copy-install-link${playId2 == null ? "" : ` data-link-play="${esc(playId2)}"`}>Copy link for Chrome / Edge</button><input class="live-install-url" aria-label="Installation page link" type="text" readonly hidden><p class="live-browser-status" role="status"></p>`}</aside>`;
  }

  // node_modules/marked/lib/marked.esm.js
  function j() {
    return { async: false, breaks: false, extensions: null, gfm: true, hooks: null, pedantic: false, renderer: null, silent: false, tokenizer: null, walkTokens: null };
  }
  var y = j();
  function ie(l3) {
    y = l3;
  }
  var D = { exec: () => null };
  function B(l3) {
    let e2 = [];
    return (t) => {
      let n = Math.max(0, Math.min(3, t - 1)), s = e2[n];
      return s || (s = l3(n), e2[n] = s), s;
    };
  }
  function h(l3, e2 = "") {
    let t = typeof l3 == "string" ? l3 : l3.source, n = { replace: (s, i2) => {
      let r = typeof i2 == "string" ? i2 : i2.source;
      return r = r.replace(T.caret, "$1"), t = t.replace(s, r), n;
    }, getRegex: () => new RegExp(t, e2) };
    return n;
  }
  var we = ((l3 = "") => {
    try {
      return !!new RegExp("(?<=1)(?<!1)" + l3);
    } catch {
      return false;
    }
  })();
  var T = { codeRemoveIndent: /^(?: {0,3}\t| {1,4})/gm, listInterruptsParagraph: /^ {0,3}(?:[*+-]|1[.)])[ \t]+[^ \t\n]/, outputLinkReplace: /\\([\[\]])/g, indentCodeCompensation: /^(\s+)(?:```)/, beginningSpace: /^\s+/, endingHash: /#$/, startingSpaceChar: /^ /, endingSpaceChar: / $/, endingSpaceTabChar: /[ \t]$/, nonSpaceChar: /[^ ]/, newLineCharGlobal: /\n/g, tabCharGlobal: /\t/g, leadingSpaceTab: /^[ \t]+/, multipleSpaceGlobal: /\s+/g, blankLine: /^[ \t]*$/, doubleBlankLine: /\n[ \t]*\n[ \t]*$/, blockquoteStart: /^ {0,3}>/, blockquoteSetextReplace: /\n {0,3}((?:=+|-+)[ \t]*)(?=\n|$)/g, blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm, blockquoteMarkerWhitespace: /^( {0,3}>)([ \t]+)/gm, listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g, listIsTask: /^\[[ xX]\][ \t]+\S/, listReplaceTask: /^\[[ xX]\][ \t]+/, listTaskCheckbox: /\[[ xX]\]/, anyLine: /\n.*\n/, hrefBrackets: /^<(.*)>$/, tableDelimiter: /[:|]/, tableAlignChars: /^\||\| *$/g, tableRowBlankLine: /\n[ \t]*$/, tableAlignRight: /^ *-+: *$/, tableAlignCenter: /^ *:-+: *$/, tableAlignLeft: /^ *:-+ *$/, startATag: /^<a /i, endATag: /^<\/a>/i, startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i, endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i, startAngleBracket: /^</, endAngleBracket: />$/, pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/, unicodeAlphaNumeric: /[\p{L}\p{N}]/u, numericCharacterReference: /&#(?:(\d{1,7})|[Xx]([A-Fa-f0-9]{1,6}));/, numericCharacterReferenceOrAmpersand: /&#(?:(\d{1,7})|[Xx]([A-Fa-f0-9]{1,6}));|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g, escapeTest: /[&<>"']/, escapeReplace: /[&<>"']/g, escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/, escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g, caret: /(^|[^\[])\^/g, percentDecode: /%25/g, findPipe: /\|/g, splitPipe: / \|/, slashPipe: /\\\|/g, carriageReturn: /\r\n|\r/g, spaceLine: /^ +$/gm, notSpaceStart: /^\S*/, endingNewline: /\n$/, listItemRegex: (l3) => new RegExp(`^( {0,3}${l3})((?:[	 ][^\\n]*)?(?:\\n|$))`), nextBulletRegex: B((l3) => new RegExp(`^ {0,${l3}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`)), hrRegex: B((l3) => new RegExp(`^ {0,${l3}}((?:-[ 	]*){3,}|(?:_[ 	]*){3,}|(?:\\*[ 	]*){3,})(?:\\n+|$)`)), fencesBeginRegex: B((l3) => new RegExp(`^ {0,${l3}}(?:\`\`\`|~~~)`)), headingBeginRegex: B((l3) => new RegExp(`^ {0,${l3}}#{1,6}(?:\\s|$)`)), pedanticHeadingBeginRegex: B((l3) => new RegExp(`^ {0,${l3}}#`)), htmlBeginRegex: B((l3) => new RegExp(`^ {0,${l3}}(?:</?(?:${K2})(?: +|$|/?>)|<(?:(?:script|pre|style|textarea)(?:[\\s>]|$)|!--)|<\\?|<![A-Za-z]|<!\\[CDATA\\[)`, "i")), blockquoteBeginRegex: B((l3) => new RegExp(`^ {0,${l3}}>`)), nestedContainerMarkers: /^(?: {0,3}(?:(?:[*+-]|\d{1,9}[.)])[ \t]+|>[ \t]?))+/ };
  var He = /^(?:[ \t]*(?:\n|$))+/;
  var je = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
  var Ge = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}(?:(?=`)\1`*|(?=~)\1~*) *(?=\n|$)|$)/;
  var W = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
  var Ne = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
  var ae = / {0,3}(?:[*+-]|\d{1,9}[.)])/;
  var Pe = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |fences|blockquote|heading|hr|html|table))+?)\n {0,3}(=+|-+)[ \t]*(?:\n+|$)/;
  var ye = h(Pe).replace(/bull/g, ae).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}(?:\s|$)/).replace(/hr/g, / {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
  var Fe = h(Pe).replace(/bull/g, ae).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}(?:\s|$)/).replace(/hr/g, / {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
  var le = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table|[ \t]+\n)[^\n]+)*)/;
  var Qe = /^[^\n]+/;
  var ue = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\\n]|\n(?![ \t]*\n))+/;
  var Ue = h(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", ue).replace("title", /(?:"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\\n]|\n(?!\n))*'|\((?:\\[\s\S]|[^()\\])*\))/).getRegex();
  var We = h(/^(bull)([ \t][^\n]*?)?(?:\n|$)/).replace(/bull/g, ae).getRegex();
  var K2 = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
  var pe = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
  var Ke = h("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n*|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>[^\\n]*\\n*|$)|<![A-Z][\\s\\S]*?(?:>[^\\n]*\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>[^\\n]*\\n*|$)|</?(tag)(?:[ \\t]+|\\n|/?>|$)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!(?:script|pre|style|textarea)(?![a-z0-9-]))([a-z][a-z0-9-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</[a-z][a-z0-9-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", pe).replace("tag", K2).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
  var Se = (l3) => h(le).replace("hr", W).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", l3).replace("html", " {0,3}(?:</?(?:tag)(?: +|\\n|/?>)|<(?:(?:script|pre|style|textarea)(?:[\\s>]|$)|!--)|<\\?|<![A-Za-z]|<!\\[CDATA\\[)").replace("tag", K2).getRegex();
  var Xe = Se(/ {0,3}(?:[*+-]|1[.)])[ \t]+[^ \t\n]/);
  var Ve = Se(/ {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|\n|$)/);
  var Je = h(/^( {0,3}> ?(?:(?![ \t]*(?:\n|$))(paragraph)|[^\n]*)(?:\n|$))+/).replace("paragraph", Ve).getRegex();
  var ce = { blockquote: Je, code: je, def: Ue, fences: Ge, heading: Ne, hr: W, html: Ke, lheading: ye, list: We, newline: He, paragraph: Xe, table: D, text: Qe };
  var Re = h("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", W).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]").replace("html", " {0,3}(?:</?(?:tag)(?: +|\\n|/?>)|<(?:(?:script|pre|style|textarea)(?:[\\s>]|$)|!--)|<\\?|<![A-Za-z]|<!\\[CDATA\\[)").replace("tag", K2).getRegex();
  var Ye = { ...ce, lheading: Fe, table: Re, paragraph: h(le).replace("hr", W).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", Re).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", " {0,3}(?:[*+-]|1[.)])[ \\t]+[^ \\t\\n]").replace("html", " {0,3}(?:</?(?:tag)(?: +|\\n|/?>)|<(?:(?:script|pre|style|textarea)(?:[\\s>]|$)|!--)|<\\?|<![A-Za-z]|<!\\[CDATA\\[)").replace("tag", K2).getRegex() };
  var et = { ...ce, html: h(`^ *(?:comment(?: *\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1>(?: *\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?>(?: *\\n{2,}|\\s*$))`).replace("comment", pe).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(), def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/, heading: /^(#{1,6})(.*)(?:\n+|$)/, fences: D, lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/, paragraph: h(le).replace("hr", W).replace("heading", ` *#{1,6} *[^
]`).replace("lheading", ye).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex() };
  var tt = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
  var nt = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
  var _e = /^( {2,}|\\)\n(?!\s*$)[ \t]*/;
  var rt = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
  var $ = /[\p{P}\p{S}]/u;
  var G = /[\s\p{P}\p{S}]/u;
  var X = /[^\s\p{P}\p{S}]/u;
  var st = h(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, G).getRegex();
  var it = /[\p{Pi}\p{Ps}"']/u;
  var $e = /(?!~)[\p{P}\p{S}]/u;
  var ot = /(?!~)[\s\p{P}\p{S}]/u;
  var at = /(?:[^\s\p{P}\p{S}]|~)/u;
  var lt = h(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", we ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )[^<>]*?>/).getRegex();
  var Le = /^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/;
  var ut = h(Le, "u").replace(/punct/g, $).getRegex();
  var pt = h(Le, "u").replace(/punct/g, $e).getRegex();
  var ct = /^(?:\*+(?:((?!\*)(?!openQuote)punct)|([^\s*]))?)|^_+(?:((?!_)(?!openQuote)punct)|([^\s_]))?/;
  var ht = h(ct, "u").replace(/openQuote/g, it).replace(/punct/g, $).getRegex();
  var Ce = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
  var dt = h(Ce, "gu").replace(/notPunctSpace/g, X).replace(/punctSpace/g, G).replace(/punct/g, $).getRegex();
  var gt = h(Ce, "gu").replace(/notPunctSpace/g, at).replace(/punctSpace/g, ot).replace(/punct/g, $e).getRegex();
  var kt = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)[\\s](\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|(?:(?!\\*)punct|notPunctSpace)(\\*+)(?!\\*)(?=notPunctSpace)";
  var ft = h(kt, "gu").replace(/notPunctSpace/g, X).replace(/punctSpace/g, G).replace(/punct/g, $).getRegex();
  var mt = h("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, X).replace(/punctSpace/g, G).replace(/punct/g, $).getRegex();
  var xt = "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)[\\s](_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)|(?:(?!_)punct|notPunctSpace)(_+)(?!_)(?=notPunctSpace)";
  var bt = h(xt, "gu").replace(/notPunctSpace/g, X).replace(/punctSpace/g, G).replace(/punct/g, $).getRegex();
  var Rt = h(/^~~?(?:((?!~)punct)|[^\s~])/, "u").replace(/punct/g, $).getRegex();
  var Tt = "^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)";
  var Ot = h(Tt, "gu").replace(/notPunctSpace/g, X).replace(/punctSpace/g, G).replace(/punct/g, $).getRegex();
  var wt = h(/\\(punct)/, "gu").replace(/punct/g, $).getRegex();
  var Pt = h(/(`+)(?:[^`]|[^`][\s\S]*?[^`])\1(?!`)|`+|\\(punct)/, "gu").replace(/punct/g, $).getRegex();
  var yt = h(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
  var St = h(pe).replace("(?:-->|$)", "-->").getRegex();
  var _t = h("^comment|^</[a-zA-Z][a-zA-Z0-9-]*\\s*>|^<[a-zA-Z][a-zA-Z0-9-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", St).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
  var Ie = /\[(?:\\[\s\S]|[^\[\]\\])*\]/;
  var re = h(/(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/).replace("brackets", Ie).getRegex();
  var $t = h(/^!?\[(label)\]\([ \t\n]*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?[ \t\n]*\)/).replace("label", re).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]+|(?=\))/).replace("title", /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\((?:\\[\s\S]|[^)\\])*\)/).getRegex();
  var Lt = h(/^!?\[(label)\]\[(ref)\]/).replace("label", re).replace("ref", ue).getRegex();
  var Ct = h(/^!?\[(ref)\](?:\[\])?/).replace("ref", ue).getRegex();
  var Te = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\]){1,999}/;
  var It = h(/(?:[^\[\]\\`]*(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\]))){0,999}?[^\[\]\\`]*?/).replace("brackets", Ie).getRegex();
  var At = h("reflink|nolink(?!\\()", "g").replace("reflink", h(/^!?\[(label)\]\[(ref)\]/).replace("label", It).replace("ref", Te).getRegex()).replace("nolink", h(/^!?\[(ref)\](?:\[\])?/).replace("ref", Te).getRegex()).getRegex();
  var Oe = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/;
  var Et = /[A-Za-z0-9._+-]+@[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/;
  var zt = h(/(?:mailto:email|xmpp:email(?:\/[A-Za-z0-9@.]+)?)/).replace(/email/g, Et).getRegex();
  var he = { _backpedal: D, anyPunctuation: wt, anyPunctuationOutsideCode: Pt, autolink: yt, blockSkip: lt, br: _e, code: nt, del: D, delLDelim: D, delRDelim: D, emStrongLDelim: ut, emStrongRDelimAst: dt, emStrongRDelimUnd: mt, escape: tt, link: $t, nolink: Ct, punctuation: st, reflink: Lt, reflinkSearch: At, tag: _t, text: rt, url: D };
  var Mt = { ...he, emStrongLDelim: ht, emStrongRDelimAst: ft, emStrongRDelimUnd: bt, link: h(/^!?\[(label)\]\((.*?)\)/).replace("label", re).getRegex(), reflink: h(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", re).getRegex() };
  var oe = { ...he, emStrongRDelimAst: gt, emStrongLDelim: pt, delLDelim: Rt, delRDelim: Ot, url: h(/^emailProtocol|^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("emailProtocol", zt).replace("protocol", Oe).replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/).getRegex(), _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/, del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/, text: h(/^(?:[^a-zA-Z0-9](?=emailProtocol)|(`+|~+|[^`~])(?:(?=[`~])|(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|wwwStart|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9](?=emailProtocol)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@))))/).replace("protocol", Oe).replace(/emailProtocol/g, /(?:mailto|xmpp):/).replace("wwwStart", we ? "(?<![^\\s*_~(])www\\." : "www\\.").getRegex() };
  var Bt = { ...oe, br: h(_e).replace("{2,}", "*").getRegex(), text: h(oe.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex() };
  var V = { normal: ce, gfm: Ye, pedantic: et };
  var N = { normal: he, gfm: oe, breaks: Bt, pedantic: Mt };
  var Dt = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var Ae = (l3) => Dt[l3];
  function P(l3, e2) {
    if (e2) {
      if (T.escapeTest.test(l3)) return l3.replace(T.escapeReplace, Ae);
    } else if (T.escapeTestNoEncode.test(l3)) return l3.replace(T.escapeReplaceNoEncode, Ae);
    return l3;
  }
  function Ee(l3) {
    return T.numericCharacterReference.test(l3) ? l3.replace(T.numericCharacterReferenceOrAmpersand, (e2, t, n) => {
      if (t === void 0 && n === void 0) return "&amp;";
      let s = t === void 0 ? Number.parseInt(n, 16) : Number.parseInt(t, 10);
      return s === 0 || s > 1114111 || s >= 55296 && s <= 57343 ? "\uFFFD" : s === 38 ? "&amp;" : String.fromCodePoint(s);
    }) : l3;
  }
  function de(l3) {
    try {
      l3 = encodeURI(l3).replace(T.percentDecode, "%");
    } catch {
      return null;
    }
    return l3;
  }
  function ge(l3, e2) {
    let t = l3.replace(T.findPipe, (i2, r, o) => {
      let a2 = false, p = r;
      for (; --p >= 0 && o[p] === "\\"; ) a2 = !a2;
      return a2 ? "|" : " |";
    }), n = t.split(T.splitPipe), s = 0;
    if (n[0].trim() || n.shift(), n.length > 0 && !n.at(-1)?.trim() && n.pop(), e2) if (n.length > e2) n.splice(e2);
    else for (; n.length < e2; ) n.push("");
    for (; s < n.length; s++) n[s] = n[s].trim().replace(T.slashPipe, "|");
    return n;
  }
  function L(l3, e2, t) {
    let n = l3.length;
    if (n === 0) return "";
    let s = 0;
    for (; s < n; ) {
      let i2 = l3.charAt(n - s - 1);
      if (i2 === e2 && !t) s++;
      else if (i2 !== e2 && t) s++;
      else break;
    }
    return l3.slice(0, n - s);
  }
  function ke(l3) {
    let e2 = l3.split(`
`), t = e2.length - 1;
    for (; t >= 0 && T.blankLine.test(e2[t]); ) t--;
    return e2.length - t <= 2 ? l3 : e2.slice(0, t + 1).join(`
`);
  }
  function Q(l3) {
    return l3.trim().replace(T.multipleSpaceGlobal, " ").toLowerCase().toUpperCase().toLowerCase();
  }
  function fe(l3, e2) {
    if (l3.indexOf(e2[0]) === -1 && l3.indexOf(e2[1]) === -1) return -1;
    let t = 0;
    for (let n = 0; n < l3.length; n++) if (l3[n] === "\\") n++;
    else if (l3[n] === e2[0]) t++;
    else if (l3[n] === e2[1] && (t--, t < 0)) return n;
    return t > 0 ? -2 : -1;
  }
  var F = /* @__PURE__ */ new WeakMap();
  function me(l3) {
    let e2 = { "*": -1, _: -1 }, t = -1, n = l3.length;
    for (let s = 0; s < n; s++) {
      let i2 = l3[s];
      if (i2 !== "*" && i2 !== "_" && i2 !== "~") continue;
      let r = s === 0 ? `
` : l3[s - 1], o = s + 1;
      for (; o < n && l3[o] === i2; ) o++;
      r !== " " && r !== "	" && r !== `
` && r !== "\r" && r !== "\f" && (i2 === "~" ? t = s : e2[i2] = s), s = o - 1;
    }
    return { maskedSrc: l3, lastPossibleEmStrongCloserIndex: e2, lastPossibleDelCloserIndex: t };
  }
  function ze(l3, e2) {
    let t = me(e2), n = F.get(l3);
    n ? n.push(t) : F.set(l3, [t]);
  }
  function Me(l3) {
    let e2 = F.get(l3);
    e2 && (e2.pop(), e2.length === 0 && F.delete(l3));
  }
  function Be(l3, e2, t) {
    let n = F.get(l3)?.at(-1);
    return n && n.maskedSrc === e2 ? n.lastPossibleEmStrongCloserIndex[t] : me(e2).lastPossibleEmStrongCloserIndex[t];
  }
  function De(l3, e2) {
    let t = F.get(l3)?.at(-1);
    return t && t.maskedSrc === e2 ? t.lastPossibleDelCloserIndex : me(e2).lastPossibleDelCloserIndex;
  }
  function J(l3, e2 = 0) {
    let t = e2, n = "";
    for (let s of l3) if (s === "	") {
      let i2 = 4 - t % 4;
      n += " ".repeat(i2), t += i2;
    } else n += s, t++;
    return n;
  }
  function qe(l3, e2, t, n, s) {
    let i2 = e2.href, r = e2.title || null, o = l3[1].replace(s.other.outputLinkReplace, "$1"), a2 = l3[0].charAt(0) === "!", p = n.state.inLink, c2 = n.state.linkEmitted, u = n.state.inRawBlock;
    n.state.inLink = true, n.state.linkEmitted = false;
    let d2 = n.inlineTokens(o), k = n.state.linkEmitted;
    if (n.state.linkEmitted = c2, n.state.inLink = p, !a2) {
      if (k) {
        n.state.inRawBlock = u;
        return;
      }
      n.state.linkEmitted = true;
    }
    return { type: a2 ? "image" : "link", raw: t, href: i2, title: r, text: o, tokens: d2 };
  }
  function qt(l3, e2, t) {
    let n = l3.match(t.other.indentCodeCompensation);
    if (n === null) return e2;
    let s = n[1];
    return e2.split(`
`).map((i2) => {
      let r = i2.match(t.other.beginningSpace);
      if (r === null) return i2;
      let [o] = r;
      return i2.slice(Math.min(o.length, s.length));
    }).join(`
`);
  }
  function ve(l3, e2, t, n) {
    if (!e2.includes("<")) return false;
    for (let s = 0; s < e2.length; s++) {
      if (e2[s] === "\\") {
        s++;
        continue;
      }
      if (e2[s] === "`") {
        let o = n.inline.code.exec(e2.slice(s));
        if (o) {
          s += o[0].length - 1;
          continue;
        }
      }
      if (e2[s] !== "<") continue;
      let i2 = l3.slice(t + s), r = n.inline.tag.exec(i2) || n.inline.autolink.exec(i2);
      if (r) {
        if (r[0].length > e2.length - s) return true;
        s += r[0].length - 1;
      }
    }
    return false;
  }
  var _ = class {
    options;
    rules;
    lexer;
    constructor(e2) {
      this.options = e2 || y;
    }
    space(e2) {
      let t = this.rules.block.newline.exec(e2);
      if (t && t[0].length > 0) return { type: "space", raw: t[0] };
    }
    code(e2) {
      let t = this.rules.block.code.exec(e2);
      if (t) {
        let n = this.options.pedantic ? t[0] : ke(t[0]), s = n.replace(this.rules.other.codeRemoveIndent, "");
        return { type: "code", raw: n, codeBlockStyle: "indented", text: s };
      }
    }
    fences(e2) {
      let t = this.rules.block.fences.exec(e2);
      if (t) {
        let n = t[0], s = qt(n, t[3] || "", this.rules);
        return { type: "code", raw: n, lang: t[2] ? t[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : t[2], text: s };
      }
    }
    heading(e2) {
      let t = this.rules.block.heading.exec(e2);
      if (t) {
        let n = t[2].trim();
        if (this.rules.other.endingHash.test(n)) {
          let s = L(n, "#");
          (this.options.pedantic || !s || this.rules.other.endingSpaceTabChar.test(s)) && (n = s.trim());
        }
        return { type: "heading", raw: L(t[0], `
`), depth: t[1].length, text: n, tokens: this.lexer.inline(n) };
      }
    }
    hr(e2) {
      let t = this.rules.block.hr.exec(e2);
      if (t) return { type: "hr", raw: L(t[0], `
`) };
    }
    blockquote(e2) {
      let t = this.rules.block.blockquote.exec(e2);
      if (t) {
        let n = L(t[0], `
`).split(`
`), s = "", i2 = "", r = [];
        for (; n.length > 0; ) {
          let o = false, a2 = [], p;
          for (p = 0; p < n.length; p++) if (this.rules.other.blockquoteStart.test(n[p])) a2.push(n[p]), o = true;
          else if (!o) a2.push(n[p]);
          else break;
          n = n.slice(p);
          let c2 = a2.join(`
`), u = c2.replace(this.rules.other.blockquoteMarkerWhitespace, (g2, b2, f2) => b2 + J(f2, b2.length)).replace(this.rules.other.blockquoteSetextReplace, `
    $1`).replace(this.rules.other.blockquoteSetextReplace2, "");
          s = s ? `${s}
${c2}` : c2, i2 = i2 ? `${i2}
${u}` : u;
          let d2 = this.lexer.state.top;
          if (this.lexer.state.top = true, this.lexer.blockTokens(u, r, true), this.lexer.state.top = d2, n.length === 0) break;
          let k = r.at(-1);
          if (k?.type === "code" || k?.type === "heading" || k?.type === "hr" || k?.type === "html" || k?.type === "table") break;
          if (k?.type === "blockquote") {
            let g2 = k, b2 = n.join(`
`), f2 = g2.raw + `
` + b2.replace(this.rules.other.blockquoteSetextReplace2, ""), m = this.blockquote(f2);
            r[r.length - 1] = m;
            let S = f2.substring(m.raw.length).replace(/^\n/, ""), R = S ? S.split(`
`).length : 0, A = R ? n.slice(0, -R) : n;
            if (A.length > 0 && (s = `${s}
${A.join(`
`)}`), i2 = i2.substring(0, i2.length - g2.text.length) + m.text, n = n.slice(A.length), n.length > 0 && this.rules.other.blockquoteStart.test(n[0])) continue;
            break;
          } else if (k?.type === "list") {
            let g2 = k, b2 = g2.raw + `
` + n.join(`
`), f2 = this.list(b2);
            r[r.length - 1] = f2;
            let m = f2.raw.length > g2.raw.length ? b2.slice(g2.raw.length + 1, f2.raw.length).split(`
`).length : 0;
            if (m > 0) {
              let S = n.slice(0, m).join(`
`);
              s = `${s}
${S}`, i2 = `${i2}
${S}`;
            }
            n = n.slice(m);
            continue;
          }
        }
        return { type: "blockquote", raw: s, tokens: r, text: i2 };
      }
    }
    list(e2) {
      let t = this.rules.block.list.exec(e2);
      if (t) {
        if (!this.options.pedantic && this.lexer.state.lastToken?.type === "text" && !this.rules.other.listInterruptsParagraph.test(e2)) return;
        let n = e2, s = () => n.length - e2.length, i2 = t[1].trim(), r = i2.length > 1, o = { type: "list", raw: "", ordered: r, start: r ? +i2.slice(0, -1) : "", loose: false, items: [] };
        i2 = r ? `\\d{1,9}\\${i2.slice(-1)}` : `\\${i2}`, this.options.pedantic && (i2 = r ? i2 : "[*+-]");
        let a2 = this.rules.other.listItemRegex(i2), p = false;
        for (; e2; ) {
          let u = false, d2 = "";
          if (!(t = a2.exec(e2)) || this.rules.block.hr.test(e2)) break;
          let k = s();
          e2 = e2.substring(t[0].length);
          let g2 = t[2].split(`
`, 1)[0], b2 = t[1].length, f2 = this.options.pedantic ? J(g2, b2) : g2.replace(this.rules.other.leadingSpaceTab, (v) => J(v, b2)), m = e2.split(`
`, 1)[0], S = !f2.trim(), R = 0;
          if (this.options.pedantic ? (R = 2, d2 = f2.trimStart()) : S ? R = b2 + 1 : (R = f2.search(this.rules.other.nonSpaceChar), R = R > 4 ? 1 : R, d2 = f2.slice(R), R += b2), S && this.rules.other.blankLine.test(m) && (e2 = e2.substring(m.length + 1), u = true), !u) {
            let v = this.rules.other.nextBulletRegex(R), U = this.rules.other.hrRegex(R), ee = this.rules.other.fencesBeginRegex(R), te = this.options.pedantic ? this.rules.other.pedanticHeadingBeginRegex(R) : this.rules.other.headingBeginRegex(R), M = this.rules.other.htmlBeginRegex(R), ne = this.rules.other.blockquoteBeginRegex(R), Z = false;
            for (; e2; ) {
              let xe = e2.split(`
`, 1)[0], H;
              if (m = xe, this.options.pedantic ? (m = m.replace(this.rules.other.listReplaceNesting, "  "), H = m) : H = m.replace(this.rules.other.leadingSpaceTab, (be) => J(be)), ee.test(m) || te.test(m) || M.test(m) || ne.test(m) || v.test(m) || U.test(m)) break;
              if (H.search(this.rules.other.nonSpaceChar) >= R || !m.trim()) d2 += `
` + H.slice(R), Z = false;
              else {
                if (S || f2.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || ee.test(f2) || te.test(f2) || M.test(f2) || U.test(f2)) break;
                if (!this.options.pedantic && !Z) {
                  let se = f2.replace(this.rules.other.nestedContainerMarkers, "");
                  if (this.rules.block.fences.test(se) || this.rules.block.heading.test(se) || this.rules.block.hr.test(se)) break;
                }
                let Ze = !this.options.pedantic && /^ {0,3}(?:=+|-+) *$/.test(m) && this.rules.block.lheading.test(`${f2}
${m}`) ? `    ${H.replace(/^ {0,3}/, "")}` : m;
                d2 += `
` + Ze, Z = true;
              }
              S = !m.trim(), e2 = e2.substring(xe.length + 1), f2 = H.slice(R);
            }
          }
          let A = n.slice(k, s());
          o.loose || (p ? o.loose = true : this.rules.other.doubleBlankLine.test(A) && (p = true)), o.items.push({ type: "list_item", raw: A, task: !!this.options.gfm && this.rules.other.listIsTask.test(d2), loose: false, text: d2, tokens: [] });
        }
        let c2 = o.items.at(-1);
        if (c2) c2.raw = c2.raw.trimEnd(), c2.text = c2.text.trimEnd();
        else return;
        o.raw = n.slice(0, s()).trimEnd();
        for (let u of o.items) if (this.lexer.state.top = false, u.tokens = this.lexer.blockTokens(u.text, []), !o.loose) {
          let d2 = u.tokens.filter((g2) => g2.type === "space"), k = d2.length > 0 && d2.some((g2) => this.rules.other.anyLine.test(g2.raw));
          o.loose = k;
        }
        for (let u of o.items) {
          let d2 = u.tokens[0];
          if (u.task && (d2?.type === "text" || d2?.type === "paragraph")) {
            u.text = u.text.replace(this.rules.other.listReplaceTask, ""), d2.raw = d2.raw.replace(this.rules.other.listReplaceTask, ""), d2.text = d2.text.replace(this.rules.other.listReplaceTask, "");
            for (let g2 = this.lexer.inlineQueue.length - 1; g2 >= 0; g2--) if (this.rules.other.listIsTask.test(this.lexer.inlineQueue[g2].src)) {
              this.lexer.inlineQueue[g2].src = this.lexer.inlineQueue[g2].src.replace(this.rules.other.listReplaceTask, "");
              break;
            }
            let k = this.rules.other.listTaskCheckbox.exec(u.raw);
            if (k) {
              let g2 = { type: "checkbox", raw: k[0] + " ", checked: k[0] !== "[ ]" };
              u.checked = g2.checked, o.loose ? u.tokens[0] && ["paragraph", "text"].includes(u.tokens[0].type) && "tokens" in u.tokens[0] && u.tokens[0].tokens ? (u.tokens[0].raw = g2.raw + u.tokens[0].raw, u.tokens[0].text = g2.raw + u.tokens[0].text, u.tokens[0].tokens.unshift(g2)) : u.tokens.unshift({ type: "paragraph", raw: g2.raw, text: g2.raw, tokens: [g2] }) : u.tokens.unshift(g2);
            }
          } else u.task && (u.task = false);
        }
        if (o.loose) for (let u of o.items) {
          u.loose = true;
          for (let d2 of u.tokens) d2.type === "text" && (d2.type = "paragraph");
        }
        return o;
      }
    }
    html(e2) {
      let t = this.rules.block.html.exec(e2);
      if (t) {
        let n = ke(t[0]);
        return { type: "html", block: true, raw: n, pre: t[1] === "pre" || t[1] === "script" || t[1] === "style", text: n };
      }
    }
    def(e2) {
      let t = this.rules.block.def.exec(e2);
      if (t) {
        if (!this.rules.other.startAngleBracket.test(t[2]) && fe(t[2], "()") !== -1) return;
        let n = Q(t[1]), s = t[2] ? t[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "", i2 = t[3] ? t[3].substring(1, t[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : t[3];
        return { type: "def", tag: n, raw: L(t[0], `
`), href: s, title: i2 };
      }
    }
    table(e2) {
      let t = this.rules.block.table.exec(e2);
      if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
      let n = ge(t[1]), s = t[2].replace(this.rules.other.tableAlignChars, "").split("|"), i2 = t[3]?.trim() ? t[3].replace(this.rules.other.tableRowBlankLine, "").split(`
`) : [], r = { type: "table", raw: L(t[0], `
`), header: [], align: [], rows: [] };
      if (n.length === s.length) {
        for (let o of s) this.rules.other.tableAlignRight.test(o) ? r.align.push("right") : this.rules.other.tableAlignCenter.test(o) ? r.align.push("center") : this.rules.other.tableAlignLeft.test(o) ? r.align.push("left") : r.align.push(null);
        for (let o = 0; o < n.length; o++) r.header.push({ text: n[o], tokens: this.lexer.inline(n[o]), header: true, align: r.align[o] });
        for (let o of i2) r.rows.push(ge(o, r.header.length).map((a2, p) => ({ text: a2, tokens: this.lexer.inline(a2), header: false, align: r.align[p] })));
        return r;
      }
    }
    lheading(e2) {
      let t = this.rules.block.lheading.exec(e2);
      if (t) {
        let n = t[1].trim();
        return { type: "heading", raw: L(t[0], `
`), depth: t[2].charAt(0) === "=" ? 1 : 2, text: n, tokens: this.lexer.inline(n) };
      }
    }
    paragraph(e2) {
      let t = this.rules.block.paragraph.exec(e2);
      if (t) {
        let n = t[1].charAt(t[1].length - 1) === `
` ? t[1].slice(0, -1) : t[1];
        return { type: "paragraph", raw: t[0], text: n, tokens: this.lexer.inline(n) };
      }
    }
    text(e2) {
      let t = this.rules.block.text.exec(e2);
      if (t) return { type: "text", raw: t[0], text: t[0], tokens: this.lexer.inline(t[0]) };
    }
    escape(e2) {
      let t = this.rules.inline.escape.exec(e2);
      if (t) return { type: "escape", raw: t[0], text: t[1] };
    }
    tag(e2) {
      let t = this.rules.inline.tag.exec(e2);
      if (t) return !this.lexer.state.inLink && this.rules.other.startATag.test(t[0]) ? this.lexer.state.inLink = true : this.lexer.state.inLink && this.rules.other.endATag.test(t[0]) && (this.lexer.state.inLink = false), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(t[0]) ? this.lexer.state.inRawBlock = true : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(t[0]) && (this.lexer.state.inRawBlock = false), { type: "html", raw: t[0], inLink: this.lexer.state.inLink, inRawBlock: this.lexer.state.inRawBlock, block: false, text: t[0] };
    }
    link(e2) {
      if (this.lexer.state.linkParenPossible === false) return;
      let t = this.rules.inline.link.exec(e2);
      if (t) {
        let n = t[0].charAt(0) === "!" ? 2 : 1;
        if (!this.options.pedantic && ve(e2, t[1], n, this.rules)) return;
        let s = t[2].trim();
        if (!this.options.pedantic && this.rules.other.startAngleBracket.test(s)) {
          if (!this.rules.other.endAngleBracket.test(s)) return;
          let a2 = L(s.slice(0, -1), "\\");
          if ((s.length - a2.length) % 2 === 0) return;
        } else {
          let a2 = fe(t[2], "()");
          if (a2 === -2) return;
          if (a2 > -1) {
            let c2 = (t[0].indexOf("!") === 0 ? 5 : 4) + t[1].length + a2;
            t[2] = t[2].substring(0, a2), t[0] = t[0].substring(0, c2).trim(), t[3] = "";
          }
        }
        let i2 = L(t[0].slice(0, -1), "\\");
        if ((t[0].length - i2.length) % 2 === 0) return;
        let r = t[2], o = "";
        if (this.options.pedantic) {
          let a2 = this.rules.other.pedanticHrefTitle.exec(r);
          a2 && (r = a2[1], o = a2[3]);
        } else o = t[3] ? t[3].slice(1, -1) : "";
        return r = r.trim(), this.rules.other.startAngleBracket.test(r) && (this.options.pedantic && !this.rules.other.endAngleBracket.test(s) ? r = r.slice(1) : r = r.slice(1, -1)), qe(t, { href: r && r.replace(this.rules.inline.anyPunctuation, "$1"), title: o && o.replace(this.rules.inline.anyPunctuation, "$1") }, t[0], this.lexer, this.rules);
      }
    }
    reflink(e2, t) {
      let n;
      if ((n = this.rules.inline.reflink.exec(e2)) || (n = this.rules.inline.nolink.exec(e2))) {
        let s = n[0].charAt(0) === "!" ? 2 : 1;
        if (!this.options.pedantic && ve(e2, n[1], s, this.rules)) return;
        let i2 = t[Q(n[2] || n[1])];
        if (!i2) {
          let r = n[0].charAt(0);
          return { type: "text", raw: r, text: r };
        }
        return qe(n, i2, n[0], this.lexer, this.rules);
      }
    }
    emStrong(e2, t, n = "") {
      let s = this.rules.inline.emStrongLDelim.exec(e2);
      if (!s || !s[1] && !s[2] && !s[3] && !s[4]) return;
      let i2 = s[0][0], r = n === i2, o = t.length - e2.length, a2 = o;
      for (; !this.options.pedantic && a2 > 0 && t[a2 - 1] === i2; ) a2--;
      let p = [...t.slice(Math.max(0, a2 - 2), a2)].at(-1) ?? "", c2 = p === "*" || p === "_" || !!this.rules.inline.punctuation.exec(p);
      a2 < o && (n = p);
      let u = a2 < o ? c2 : n === "*" || n === "_" || !!this.rules.inline.punctuation.exec(n);
      if (s[4] && n.match(this.rules.other.unicodeAlphaNumeric)) return;
      let d2 = s[1] || s[3] || "";
      if (!d2 || !n || u) {
        let k = [...s[0]].length - 1, g2, b2, f2 = k, m = 0, S = o - a2 + k, R = !this.options.pedantic && !!p.trim() && (!!d2 || i2 === "*" && !c2);
        if (i2 !== "*" && i2 !== "_") return;
        let A = i2 === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd, v = Be(this, t, i2), U = t.length - e2.length + k;
        if (v < U) return;
        t = t.slice(-1 * e2.length + k);
        let ee = v - U;
        for (A.lastIndex = 0; (s = A.exec(t)) !== null && !(s.index > ee); ) {
          if (g2 = s[1] || s[2] || s[3] || s[4] || s[5] || s[6], !g2) continue;
          if (b2 = [...g2].length, s[3] || s[4]) {
            f2 += b2;
            continue;
          } else if (s[5] || s[6] || R) {
            if (r && (s[5] || s[6])) break;
            if (S % 3 && !((S + b2) % 3)) {
              m += b2;
              continue;
            }
          }
          if (f2 -= b2, f2 > 0) continue;
          b2 = Math.min(b2, b2 + f2 + m);
          let te = [...s[0]][0].length, M = e2.slice(0, k + s.index + te + b2);
          if (Math.min(k, b2) % 2) {
            let Z = M.slice(1, -1);
            return { type: "em", raw: M, text: Z, tokens: this.lexer.inlineTokens(Z) };
          }
          let ne = M.slice(2, -2);
          return { type: "strong", raw: M, text: ne, tokens: this.lexer.inlineTokens(ne) };
        }
      }
    }
    codespan(e2) {
      let t = this.rules.inline.code.exec(e2);
      if (t) {
        let n = t[2].replace(this.rules.other.newLineCharGlobal, " "), s = this.rules.other.nonSpaceChar.test(n), i2 = this.rules.other.startingSpaceChar.test(n) && this.rules.other.endingSpaceChar.test(n);
        return s && i2 && (n = n.substring(1, n.length - 1)), { type: "codespan", raw: t[0], text: n };
      }
    }
    br(e2) {
      let t = this.rules.inline.br.exec(e2);
      if (t) return { type: "br", raw: t[0] };
    }
    del(e2, t, n = "") {
      let s = this.rules.inline.delLDelim.exec(e2);
      if (!s) return;
      if (!(s[1] || "") || !n || this.rules.inline.punctuation.exec(n)) {
        let r = [...s[0]].length - 1, o, a2, p = r, c2 = this.rules.inline.delRDelim, u = De(this, t), d2 = t.length - e2.length + r;
        if (u < d2) return;
        t = t.slice(-1 * e2.length + r);
        let k = u - d2;
        for (c2.lastIndex = 0; (s = c2.exec(t)) !== null && !(s.index > k); ) {
          if (o = s[1] || s[2] || s[3] || s[4] || s[5] || s[6], !o || (a2 = [...o].length, a2 !== r)) continue;
          if (s[3] || s[4]) {
            p += a2;
            continue;
          }
          if (p -= a2, p > 0) continue;
          a2 = Math.min(a2, a2 + p);
          let g2 = [...s[0]][0].length, b2 = e2.slice(0, r + s.index + g2 + a2), f2 = b2.slice(r, -r);
          return { type: "del", raw: b2, text: f2, tokens: this.lexer.inlineTokens(f2) };
        }
      }
    }
    autolink(e2) {
      let t = this.rules.inline.autolink.exec(e2);
      if (t) {
        let n, s;
        return t[2] === "@" ? (n = t[1], s = "mailto:" + n) : (n = t[1], s = n), { type: "link", raw: t[0], text: n, href: s, autolink: true, tokens: [{ type: "text", raw: n, text: n }] };
      }
    }
    url(e2) {
      let t;
      if (t = this.rules.inline.url.exec(e2)) {
        let n, s;
        if (t[2] === "@") n = t[0], s = "mailto:" + n;
        else {
          let i2;
          do
            i2 = t[0], t[0] = this.rules.inline._backpedal.exec(t[0])?.[0] ?? "";
          while (i2 !== t[0]);
          n = t[0], t[1] === "www." ? s = "http://" + t[0] : s = t[0];
        }
        return { type: "link", raw: t[0], text: n, href: s, autolink: true, tokens: [{ type: "text", raw: n, text: n }] };
      }
    }
    inlineText(e2) {
      let t = this.rules.inline.text.exec(e2);
      if (t) {
        let n = this.lexer.state.inRawBlock;
        return { type: "text", raw: t[0], text: n ? t[0] : Ee(t[0]), escaped: n };
      }
    }
  };
  var O = class l {
    tokens;
    options;
    state;
    inlineQueue;
    tokenizer;
    constructor(e2) {
      this.tokens = [], this.tokens.links = /* @__PURE__ */ Object.create(null), this.options = e2 || y, this.options.tokenizer = this.options.tokenizer || new _(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = { inLink: false, inRawBlock: false, linkEmitted: false, linkParenPossible: true, top: true };
      let t = { other: T, block: V.normal, inline: N.normal };
      this.options.pedantic ? (t.block = V.pedantic, t.inline = N.pedantic) : this.options.gfm && (t.block = V.gfm, this.options.breaks ? t.inline = N.breaks : t.inline = N.gfm), this.tokenizer.rules = t;
    }
    static get rules() {
      return { block: V, inline: N };
    }
    static lex(e2, t) {
      return new l(t).lex(e2);
    }
    static lexInline(e2, t) {
      return new l(t).inlineTokens(e2);
    }
    lex(e2) {
      e2 = e2.replace(T.carriageReturn, `
`), this.blockTokens(e2, this.tokens);
      for (let t = 0; t < this.inlineQueue.length; t++) {
        let n = this.inlineQueue[t];
        this.state.inRawBlock = false, this.inlineTokens(n.src, n.tokens);
      }
      return this.inlineQueue = [], this.tokens;
    }
    blockTokens(e2, t = [], n = false) {
      this.tokenizer.lexer = this;
      let s = this.state.lastToken;
      this.options.pedantic && (e2 = e2.replace(T.tabCharGlobal, "    ").replace(T.spaceLine, ""));
      let i2 = 1 / 0;
      for (; e2; ) {
        if (e2.length < i2) i2 = e2.length;
        else {
          this.infiniteLoopError(e2.charCodeAt(0));
          break;
        }
        this.state.lastToken = t.at(-1);
        let r;
        if (this.options.extensions?.block?.some((a2) => (r = a2.call({ lexer: this }, e2, t)) ? (e2 = e2.substring(r.raw.length), t.push(r), true) : false)) continue;
        if (r = this.tokenizer.space(e2)) {
          e2 = e2.substring(r.raw.length);
          let a2 = t.at(-1);
          r.raw.length === 1 && a2 !== void 0 ? a2.raw += `
` : t.push(r);
          continue;
        }
        if (r = this.tokenizer.code(e2)) {
          e2 = e2.substring(r.raw.length);
          let a2 = t.at(-1);
          a2?.type === "paragraph" || a2?.type === "text" ? (a2.raw += (a2.raw.endsWith(`
`) ? "" : `
`) + r.raw, a2.text += `
` + r.text, this.inlineQueue.at(-1).src = a2.text) : t.push(r);
          continue;
        }
        if (r = this.tokenizer.fences(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.heading(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.hr(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.blockquote(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.list(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.html(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.def(e2)) {
          e2 = e2.substring(r.raw.length);
          let a2 = t.at(-1);
          a2?.type === "paragraph" || a2?.type === "text" ? (a2.raw += (a2.raw.endsWith(`
`) ? "" : `
`) + r.raw, a2.text += `
` + r.raw, this.inlineQueue.at(-1).src = a2.text) : (this.tokens.links[r.tag] || (this.tokens.links[r.tag] = { href: r.href, title: r.title }), t.push(r));
          continue;
        }
        if (r = this.tokenizer.table(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        if (r = this.tokenizer.lheading(e2)) {
          e2 = e2.substring(r.raw.length), t.push(r);
          continue;
        }
        let o = e2;
        if (this.options.extensions?.startBlock) {
          let a2 = 1 / 0, p = e2.slice(1), c2;
          this.options.extensions.startBlock.forEach((u) => {
            c2 = u.call({ lexer: this }, p), typeof c2 == "number" && c2 >= 0 && (a2 = Math.min(a2, c2));
          }), a2 < 1 / 0 && a2 >= 0 && (o = e2.substring(0, a2 + 1));
        }
        if (this.state.top && (r = this.tokenizer.paragraph(o))) {
          let a2 = t.at(-1);
          n && a2?.type === "paragraph" ? (a2.raw += (a2.raw.endsWith(`
`) ? "" : `
`) + r.raw, a2.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = a2.text) : t.push(r), n = o.length !== e2.length, e2 = e2.substring(r.raw.length);
          continue;
        }
        if (r = this.tokenizer.text(e2)) {
          e2 = e2.substring(r.raw.length);
          let a2 = t.at(-1);
          a2?.type === "text" ? (a2.raw += (a2.raw.endsWith(`
`) ? "" : `
`) + r.raw, a2.text += `
` + r.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = a2.text) : t.push(r);
          continue;
        }
        if (e2) {
          this.infiniteLoopError(e2.charCodeAt(0));
          break;
        }
      }
      return this.state.top = true, this.state.lastToken = s, t;
    }
    inline(e2, t = []) {
      return this.inlineQueue.push({ src: e2, tokens: t }), t;
    }
    linkInText(e2) {
      if (!e2.includes("[")) return false;
      let t = this.tokenizer.rules.inline.link;
      for (let n of e2.matchAll(this.tokenizer.rules.inline.blockSkip)) if (t.test(n[0]) && e2.charAt(n.index - 1) !== "!") return true;
      for (let n of e2.matchAll(this.tokenizer.rules.inline.reflinkSearch)) {
        let s = n[0], i2 = s.lastIndexOf("[");
        if (!(s.charAt(0) === "!" || !Object.hasOwn(this.tokens.links, Q(s.slice(i2 + 1, -1)))) && !(i2 > 1 && this.linkInText(s.slice(1, i2 - 1)))) return true;
      }
      return false;
    }
    inlineTokens(e2, t = []) {
      this.tokenizer.lexer = this;
      let n = this.state.linkParenPossible;
      this.state.linkParenPossible = n && e2.includes(")");
      try {
        return this.#e(e2, t);
      } finally {
        this.state.linkParenPossible = n;
      }
    }
    #e(e2, t) {
      let n = e2.includes("*") || e2.includes("_") || e2.includes("~") || this.options.hooks?.emStrongMask || this.tokenizer.emStrong !== _.prototype.emStrong || this.tokenizer.del !== _.prototype.del ? this.#r(e2) : e2;
      ze(this.tokenizer, n);
      try {
        return this.#t(e2, n, t);
      } finally {
        Me(this.tokenizer);
      }
    }
    #t(e2, t, n) {
      let s = false, i2 = "", r = 1 / 0;
      for (; e2; ) {
        if (e2.length < r) r = e2.length;
        else {
          this.infiniteLoopError(e2.charCodeAt(0));
          break;
        }
        s || (i2 = ""), s = false;
        let o;
        if (this.options.extensions?.inline?.some((p) => (o = p.call({ lexer: this }, e2, n)) ? (e2 = e2.substring(o.raw.length), n.push(o), true) : false)) continue;
        if (o = this.tokenizer.escape(e2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.tag(e2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.link(e2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.reflink(e2, this.tokens.links)) {
          e2 = e2.substring(o.raw.length);
          let p = n.at(-1);
          o.type === "text" && p?.type === "text" ? (p.raw += o.raw, p.text += o.text) : n.push(o);
          continue;
        }
        if (o = this.tokenizer.emStrong(e2, t, i2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.codespan(e2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.br(e2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.del(e2, t, i2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (o = this.tokenizer.autolink(e2)) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        if (!this.state.inLink && (o = this.tokenizer.url(e2))) {
          e2 = e2.substring(o.raw.length), n.push(o);
          continue;
        }
        let a2 = e2;
        if (this.options.extensions?.startInline) {
          let p = 1 / 0, c2 = e2.slice(1), u;
          this.options.extensions.startInline.forEach((d2) => {
            u = d2.call({ lexer: this }, c2), typeof u == "number" && u >= 0 && (p = Math.min(p, u));
          }), p < 1 / 0 && p >= 0 && (a2 = e2.substring(0, p + 1));
        }
        if (o = this.tokenizer.inlineText(a2)) {
          e2 = e2.substring(o.raw.length), o.raw.slice(-1) !== "_" && (i2 = o.raw.slice(-1)), s = true;
          let p = n.at(-1);
          p?.type === "text" ? (p.raw += o.raw, p.text += o.text) : n.push(o);
          continue;
        }
        if (e2) {
          this.infiniteLoopError(e2.charCodeAt(0));
          break;
        }
      }
      return n;
    }
    #n(e2) {
      let { blockSkip: t, tag: n, autolink: s } = this.tokenizer.rules.inline, i2 = "", r = 0, o;
      for (t.lastIndex = 0; o = t.exec(e2); ) {
        let a2 = o.index + (o[2] ? o[2].length : 0), p = o.index + o[0].length;
        if (e2.charAt(a2) === "<") {
          let c2 = e2.slice(a2), u = n.exec(c2) || s.exec(c2);
          if (!u) {
            t.lastIndex = a2 + 1;
            continue;
          }
          p = a2 + u[0].length, t.lastIndex = p;
        }
        i2 += e2.slice(r, a2) + "[" + "a".repeat(p - a2 - 2) + "]", r = p;
      }
      return i2 + e2.slice(r);
    }
    #r(e2) {
      let t = e2;
      if (this.tokens.links && e2.includes("[")) {
        let n = this.tokenizer.rules.inline.reflinkSearch, s = (i2) => {
          let r = i2.lastIndexOf("[");
          if (!Object.hasOwn(this.tokens.links, Q(i2.slice(r + 1, -1)))) return i2;
          if (r > 1 && i2.charAt(0) !== "!") {
            let o = i2.slice(1, r - 1);
            if (this.linkInText(o)) return "[" + o.replace(n, s) + "][" + "a".repeat(i2.length - r - 2) + "]";
          }
          return "[" + "a".repeat(i2.length - 2) + "]";
        };
        t = t.replace(n, s);
      }
      return t = t.replace(this.tokenizer.rules.inline.anyPunctuationOutsideCode, (n, s, i2) => i2 ? "+".repeat(n.length) : s ? s + n.slice(s.length, -s.length).replace(/`/g, "+") + s : n), t = this.#n(t), t = this.options.hooks?.emStrongMask?.call({ lexer: this }, t) ?? t, t;
    }
    infiniteLoopError(e2) {
      let t = "Infinite loop on byte: " + e2;
      if (this.options.silent) console.error(t);
      else throw new Error(t);
    }
  };
  var C = class {
    options;
    parser;
    constructor(e2) {
      this.options = e2 || y;
    }
    space(e2) {
      return "";
    }
    code({ text: e2, lang: t, escaped: n }) {
      let s = (t || "").match(T.notSpaceStart)?.[0], i2 = e2 ? e2.replace(T.endingNewline, "") + `
` : "";
      return s ? '<pre><code class="language-' + P(s) + '">' + (n ? i2 : P(i2, true)) + `</code></pre>
` : "<pre><code>" + (n ? i2 : P(i2, true)) + `</code></pre>
`;
    }
    blockquote({ tokens: e2 }) {
      return `<blockquote>
${this.parser.parse(e2)}</blockquote>
`;
    }
    html({ text: e2 }) {
      return e2;
    }
    def(e2) {
      return "";
    }
    heading({ tokens: e2, depth: t }) {
      return `<h${t}>${this.parser.parseInline(e2)}</h${t}>
`;
    }
    hr(e2) {
      return `<hr>
`;
    }
    list(e2) {
      let t = e2.ordered, n = e2.start, s = "";
      for (let o = 0; o < e2.items.length; o++) {
        let a2 = e2.items[o];
        s += this.listitem(a2);
      }
      let i2 = t ? "ol" : "ul", r = t && n !== 1 ? ' start="' + n + '"' : "";
      return "<" + i2 + r + `>
` + s + "</" + i2 + `>
`;
    }
    listitem(e2) {
      return `<li>${this.parser.parse(e2.tokens)}</li>
`;
    }
    checkbox({ checked: e2 }) {
      return "<input " + (e2 ? 'checked="" ' : "") + 'disabled="" type="checkbox"> ';
    }
    paragraph({ tokens: e2 }) {
      return `<p>${this.parser.parseInline(e2)}</p>
`;
    }
    table(e2) {
      let t = "", n = "";
      for (let i2 = 0; i2 < e2.header.length; i2++) n += this.tablecell(e2.header[i2]);
      t += this.tablerow({ text: n });
      let s = "";
      for (let i2 = 0; i2 < e2.rows.length; i2++) {
        let r = e2.rows[i2];
        n = "";
        for (let o = 0; o < r.length; o++) n += this.tablecell(r[o]);
        s += this.tablerow({ text: n });
      }
      return s && (s = `<tbody>${s}</tbody>`), `<table>
<thead>
` + t + `</thead>
` + s + `</table>
`;
    }
    tablerow({ text: e2 }) {
      return `<tr>
${e2}</tr>
`;
    }
    tablecell(e2) {
      let t = this.parser.parseInline(e2.tokens), n = e2.header ? "th" : "td";
      return (e2.align ? `<${n} align="${e2.align}">` : `<${n}>`) + t + `</${n}>
`;
    }
    strong({ tokens: e2 }) {
      return `<strong>${this.parser.parseInline(e2)}</strong>`;
    }
    em({ tokens: e2 }) {
      return `<em>${this.parser.parseInline(e2)}</em>`;
    }
    codespan({ text: e2 }) {
      return `<code>${P(e2, true)}</code>`;
    }
    br(e2) {
      return "<br>";
    }
    del({ tokens: e2 }) {
      return `<del>${this.parser.parseInline(e2)}</del>`;
    }
    link({ href: e2, title: t, text: n, tokens: s, autolink: i2 }) {
      let r = i2 ? P(n, true) : this.parser.parseInline(s), o = de(e2);
      if (o === null) return r;
      e2 = P(o, i2);
      let a2 = '<a href="' + e2 + '"';
      return t && (a2 += ' title="' + P(t) + '"'), a2 += ">" + r + "</a>", a2;
    }
    image({ href: e2, title: t, text: n, tokens: s }) {
      s && (n = this.parser.parseInline(s, this.parser.textRenderer));
      let i2 = de(e2);
      if (i2 === null) return P(n);
      e2 = i2;
      let r = `<img src="${P(e2)}" alt="${P(n)}"`;
      return t && (r += ` title="${P(t)}"`), r += ">", r;
    }
    text(e2) {
      return "tokens" in e2 && e2.tokens ? this.parser.parseInline(e2.tokens) : "escaped" in e2 && e2.escaped ? e2.text : P(e2.text);
    }
  };
  var E = class {
    parser;
    strong({ text: e2, tokens: t }) {
      return t ? this.parser.parseInline(t, this) : e2;
    }
    em({ text: e2, tokens: t }) {
      return t ? this.parser.parseInline(t, this) : e2;
    }
    codespan({ text: e2 }) {
      return e2;
    }
    del({ text: e2, tokens: t }) {
      return t ? this.parser.parseInline(t, this) : e2;
    }
    html({ text: e2 }) {
      return e2;
    }
    text({ text: e2 }) {
      return e2;
    }
    link({ text: e2, tokens: t }) {
      return t ? this.parser.parseInline(t, this) : e2;
    }
    image({ text: e2, tokens: t }) {
      return t ? this.parser.parseInline(t, this) : e2;
    }
    br() {
      return `
`;
    }
    checkbox({ raw: e2 }) {
      return e2;
    }
  };
  var w = class l2 {
    options;
    renderer;
    textRenderer;
    constructor(e2) {
      this.options = e2 || y, this.options.renderer = this.options.renderer || new C(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new E(), this.textRenderer.parser = this;
    }
    static parse(e2, t) {
      return new l2(t).parse(e2);
    }
    static parseInline(e2, t) {
      return new l2(t).parseInline(e2);
    }
    parse(e2) {
      this.renderer.parser = this;
      let t = "";
      for (let n = 0; n < e2.length; n++) {
        let s = e2[n];
        if (this.options.extensions?.renderers?.[s.type]) {
          let r = s, o = this.options.extensions.renderers[r.type].call({ parser: this }, r);
          if (o !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "checkbox", "html", "def", "paragraph", "text"].includes(r.type)) {
            t += o === false ? "" : o ?? "";
            continue;
          }
        }
        let i2 = s;
        switch (i2.type) {
          case "space": {
            t += this.renderer.space(i2);
            break;
          }
          case "hr": {
            t += this.renderer.hr(i2);
            break;
          }
          case "heading": {
            t += this.renderer.heading(i2);
            break;
          }
          case "code": {
            t += this.renderer.code(i2);
            break;
          }
          case "table": {
            t += this.renderer.table(i2);
            break;
          }
          case "blockquote": {
            t += this.renderer.blockquote(i2);
            break;
          }
          case "list": {
            t += this.renderer.list(i2);
            break;
          }
          case "checkbox": {
            t += this.renderer.checkbox(i2);
            break;
          }
          case "html": {
            t += this.renderer.html(i2);
            break;
          }
          case "def": {
            t += this.renderer.def(i2);
            break;
          }
          case "paragraph": {
            t += this.renderer.paragraph(i2);
            break;
          }
          case "text": {
            t += this.renderer.text(i2);
            break;
          }
          default: {
            let r = 'Token with "' + i2.type + '" type was not found.';
            if (this.options.silent) return console.error(r), "";
            throw new Error(r);
          }
        }
      }
      return t;
    }
    parseInline(e2, t = this.renderer) {
      this.renderer.parser = this;
      let n = "";
      for (let s = 0; s < e2.length; s++) {
        let i2 = e2[s];
        if (this.options.extensions?.renderers?.[i2.type]) {
          let o = this.options.extensions.renderers[i2.type].call({ parser: this }, i2);
          if (o !== false || !["escape", "html", "link", "image", "checkbox", "strong", "em", "codespan", "br", "del", "text"].includes(i2.type)) {
            n += o === false ? "" : o ?? "";
            continue;
          }
        }
        let r = i2;
        switch (r.type) {
          case "escape": {
            n += t.text(r);
            break;
          }
          case "html": {
            n += t.html(r);
            break;
          }
          case "link": {
            n += t.link(r);
            break;
          }
          case "image": {
            n += t.image(r);
            break;
          }
          case "checkbox": {
            n += t.checkbox(r);
            break;
          }
          case "strong": {
            n += t.strong(r);
            break;
          }
          case "em": {
            n += t.em(r);
            break;
          }
          case "codespan": {
            n += t.codespan(r);
            break;
          }
          case "br": {
            n += t.br(r);
            break;
          }
          case "del": {
            n += t.del(r);
            break;
          }
          case "text": {
            n += t.text(r);
            break;
          }
          default: {
            let o = 'Token with "' + r.type + '" type was not found.';
            if (this.options.silent) return console.error(o), "";
            throw new Error(o);
          }
        }
      }
      return n;
    }
  };
  var I = class {
    options;
    block;
    constructor(e2) {
      this.options = e2 || y;
    }
    static passThroughHooks = /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens", "emStrongMask"]);
    static passThroughHooksRespectAsync = /* @__PURE__ */ new Set(["preprocess", "postprocess", "processAllTokens"]);
    preprocess(e2) {
      return e2;
    }
    postprocess(e2) {
      return e2;
    }
    processAllTokens(e2) {
      return e2;
    }
    emStrongMask(e2) {
      return e2;
    }
    provideLexer(e2 = this.block) {
      return e2 ? O.lex : O.lexInline;
    }
    provideParser(e2 = this.block) {
      return e2 ? w.parse : w.parseInline;
    }
  };
  function z(l3, e2) {
    if (Array.isArray(e2)) for (let t = 0; t < e2.length; t++) l3.push(e2[t]);
    else l3.push(e2);
  }
  var Y = class {
    defaults = j();
    options = this.setOptions;
    parse = this.parseMarkdown(true);
    parseInline = this.parseMarkdown(false);
    Parser = w;
    Renderer = C;
    TextRenderer = E;
    Lexer = O;
    Tokenizer = _;
    Hooks = I;
    constructor(...e2) {
      this.use(...e2);
    }
    walkTokens(e2, t) {
      let n = [];
      for (let s of e2) switch (z(n, t.call(this, s)), s.type) {
        case "table": {
          let i2 = s;
          for (let r of i2.header) z(n, this.walkTokens(r.tokens, t));
          for (let r of i2.rows) for (let o of r) z(n, this.walkTokens(o.tokens, t));
          break;
        }
        case "list": {
          let i2 = s;
          z(n, this.walkTokens(i2.items, t));
          break;
        }
        default: {
          let i2 = s;
          this.defaults.extensions?.childTokens?.[i2.type] ? this.defaults.extensions.childTokens[i2.type].forEach((r) => {
            let o = i2[r].flat(1 / 0);
            z(n, this.walkTokens(o, t));
          }) : i2.tokens && z(n, this.walkTokens(i2.tokens, t));
        }
      }
      return n;
    }
    use(...e2) {
      let t = this.defaults.extensions || { renderers: /* @__PURE__ */ Object.create(null), childTokens: /* @__PURE__ */ Object.create(null) };
      return e2.forEach((n) => {
        let s = { ...n };
        if (s.async = this.defaults.async || s.async || false, n.extensions && (n.extensions.forEach((i2) => {
          if (!i2.name) throw new Error("extension name required");
          if ("renderer" in i2) {
            let r = t.renderers[i2.name];
            r ? t.renderers[i2.name] = function(...o) {
              let a2 = i2.renderer.apply(this, o);
              return a2 === false && (a2 = r.apply(this, o)), a2;
            } : t.renderers[i2.name] = i2.renderer;
          }
          if ("tokenizer" in i2) {
            if (!i2.level || i2.level !== "block" && i2.level !== "inline") throw new Error("extension level must be 'block' or 'inline'");
            let r = t[i2.level];
            r ? r.unshift(i2.tokenizer) : t[i2.level] = [i2.tokenizer], i2.start && (i2.level === "block" ? t.startBlock ? t.startBlock.push(i2.start) : t.startBlock = [i2.start] : i2.level === "inline" && (t.startInline ? t.startInline.push(i2.start) : t.startInline = [i2.start]));
          }
          "childTokens" in i2 && i2.childTokens && (t.childTokens[i2.name] = i2.childTokens);
        }), s.extensions = t), n.renderer) {
          let i2 = this.defaults.renderer || new C(this.defaults);
          for (let r in n.renderer) {
            if (!(r in i2)) throw new Error(`renderer '${r}' does not exist`);
            if (["options", "parser"].includes(r)) continue;
            let o = r, a2 = n.renderer[o], p = i2[o];
            i2[o] = (...c2) => {
              let u = a2.apply(i2, c2);
              return u === false && (u = p.apply(i2, c2)), u === false ? "" : u ?? "";
            };
          }
          s.renderer = i2;
        }
        if (n.tokenizer) {
          let i2 = this.defaults.tokenizer || new _(this.defaults);
          for (let r in n.tokenizer) {
            if (!(r in i2)) throw new Error(`tokenizer '${r}' does not exist`);
            if (["options", "rules", "lexer"].includes(r)) continue;
            let o = r, a2 = n.tokenizer[o], p = i2[o];
            i2[o] = (...c2) => {
              let u = a2.apply(i2, c2);
              return u === false && (u = p.apply(i2, c2)), u;
            };
          }
          s.tokenizer = i2;
        }
        if (n.hooks) {
          let i2 = this.defaults.hooks || new I();
          for (let r in n.hooks) {
            if (!(r in i2)) throw new Error(`hook '${r}' does not exist`);
            if (["options", "block"].includes(r)) continue;
            let o = r, a2 = n.hooks[o], p = i2[o];
            I.passThroughHooks.has(r) ? i2[o] = (c2) => {
              if (i2.options.async && I.passThroughHooksRespectAsync.has(r)) return (async () => {
                let d2 = await a2.call(i2, c2);
                return p.call(i2, d2);
              })();
              let u = a2.call(i2, c2);
              return p.call(i2, u);
            } : i2[o] = (...c2) => {
              if (i2.options.async) return (async () => {
                let d2 = await a2.apply(i2, c2);
                return d2 === false && (d2 = await p.apply(i2, c2)), d2;
              })();
              let u = a2.apply(i2, c2);
              return u === false && (u = p.apply(i2, c2)), u;
            };
          }
          s.hooks = i2;
        }
        if (n.walkTokens) {
          let i2 = this.defaults.walkTokens, r = n.walkTokens;
          s.walkTokens = function(o) {
            let a2 = [];
            return z(a2, r.call(this, o)), i2 && z(a2, i2.call(this, o)), a2;
          };
        }
        this.defaults = { ...this.defaults, ...s };
      }), this;
    }
    setOptions(e2) {
      return this.defaults = { ...this.defaults, ...e2 }, this;
    }
    lexer(e2, t) {
      return O.lex(e2, t ?? this.defaults);
    }
    parser(e2, t) {
      return w.parse(e2, t ?? this.defaults);
    }
    parseMarkdown(e2) {
      return (n, s) => {
        let i2 = { ...s }, r = { ...this.defaults, ...i2 }, o = this.onError(!!r.silent, !!r.async);
        if (this.defaults.async === true && i2.async === false) return o(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
        if (typeof n > "u" || n === null) return o(new Error("marked(): input parameter is undefined or null"));
        if (typeof n != "string") return o(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(n) + ", string expected"));
        if (r.hooks && (r.hooks.options = r, r.hooks.block = e2), r.async) return (async () => {
          let a2 = r.hooks ? await r.hooks.preprocess(n) : n, c2 = await (r.hooks ? await r.hooks.provideLexer(e2) : e2 ? O.lex : O.lexInline)(a2, r), u = r.hooks ? await r.hooks.processAllTokens(c2) : c2;
          r.walkTokens && await Promise.all(this.walkTokens(u, r.walkTokens));
          let k = await (r.hooks ? await r.hooks.provideParser(e2) : e2 ? w.parse : w.parseInline)(u, r);
          return r.hooks ? await r.hooks.postprocess(k) : k;
        })().catch(o);
        try {
          r.hooks && (n = r.hooks.preprocess(n));
          let p = (r.hooks ? r.hooks.provideLexer(e2) : e2 ? O.lex : O.lexInline)(n, r);
          r.hooks && (p = r.hooks.processAllTokens(p)), r.walkTokens && this.walkTokens(p, r.walkTokens);
          let u = (r.hooks ? r.hooks.provideParser(e2) : e2 ? w.parse : w.parseInline)(p, r);
          return r.hooks && (u = r.hooks.postprocess(u)), u;
        } catch (a2) {
          return o(a2);
        }
      };
    }
    onError(e2, t) {
      return (n) => {
        if (n.message += `
Please report this to https://github.com/markedjs/marked.`, e2) {
          let s = "<p>An error occurred:</p><pre>" + P(n.message + "", true) + "</pre>";
          return t ? Promise.resolve(s) : s;
        }
        if (t) return Promise.reject(n);
        throw n;
      };
    }
  };
  var q = new Y();
  function x(l3, e2) {
    return q.parse(l3, e2);
  }
  x.options = x.setOptions = function(l3) {
    return q.setOptions(l3), x.defaults = q.defaults, ie(x.defaults), x;
  };
  x.getDefaults = j;
  x.defaults = y;
  function vt(...l3) {
    return q.use(...l3), x.defaults = q.defaults, ie(x.defaults), x;
  }
  x.use = vt;
  x.walkTokens = function(l3, e2) {
    return q.walkTokens(l3, e2);
  };
  x.parseInline = q.parseInline;
  x.Parser = w;
  x.parser = w.parse;
  x.Renderer = C;
  x.TextRenderer = E;
  x.Lexer = O;
  x.lexer = O.lex;
  x.Tokenizer = _;
  x.Hooks = I;
  x.parse = x;
  var Ln = x.options;
  var Cn = x.setOptions;
  var In = x.walkTokens;
  var An = x.parseInline;
  var zn = w.parse;
  var Mn = O.lex;

  // node_modules/dompurify/dist/purify.es.mjs
  function _OverloadYield(e2, d2) {
    this.v = e2, this.k = d2;
  }
  function _arrayLikeToArray(r, a2) {
    (null == a2 || a2 > r.length) && (a2 = r.length);
    for (var e2 = 0, n = Array(a2); e2 < a2; e2++) n[e2] = r[e2];
    return n;
  }
  function _arrayWithHoles(r) {
    if (Array.isArray(r)) return r;
  }
  function _iterableToArrayLimit(r, l3) {
    var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
    if (null != t) {
      var e2, n, i2, u, a2 = [], f2 = true, o = false;
      try {
        if (i2 = (t = t.call(r)).next, 0 === l3) {
          if (Object(t) !== t) return;
          f2 = false;
        } else for (; !(f2 = (e2 = i2.call(t)).done) && (a2.push(e2.value), a2.length !== l3); f2 = true) ;
      } catch (r2) {
        o = true, n = r2;
      } finally {
        try {
          if (!f2 && null != t.return && (u = t.return(), Object(u) !== u)) return;
        } finally {
          if (o) throw n;
        }
      }
      return a2;
    }
  }
  function _nonIterableRest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  function _slicedToArray(r, e2) {
    return _arrayWithHoles(r) || _iterableToArrayLimit(r, e2) || _unsupportedIterableToArray(r, e2) || _nonIterableRest();
  }
  function _unsupportedIterableToArray(r, a2) {
    if (r) {
      if ("string" == typeof r) return _arrayLikeToArray(r, a2);
      var t = {}.toString.call(r).slice(8, -1);
      return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a2) : void 0;
    }
  }
  function AsyncGenerator(e2) {
    var t, n;
    function resume(t2, n2) {
      try {
        var r = e2[t2](n2), o = r.value, u = o instanceof _OverloadYield;
        Promise.resolve(u ? o.v : o).then(function(n3) {
          if (u) {
            var i2 = "return" === t2 && o.k ? t2 : "next";
            if (!o.k || n3.done) return resume(i2, n3);
            n3 = e2[i2](n3).value;
          }
          settle(!!r.done, n3);
        }, function(e3) {
          resume("throw", e3);
        });
      } catch (e3) {
        settle(2, e3);
      }
    }
    function settle(e3, r) {
      2 === e3 ? t.reject(r) : t.resolve({
        value: r,
        done: e3
      }), (t = t.next) ? resume(t.key, t.arg) : n = null;
    }
    this._invoke = function(e3, r) {
      return new Promise(function(o, u) {
        var i2 = {
          key: e3,
          arg: r,
          resolve: o,
          reject: u,
          next: null
        };
        n ? n = n.next = i2 : (t = n = i2, resume(e3, r));
      });
    }, "function" != typeof e2.return && (this.return = void 0);
  }
  AsyncGenerator.prototype["function" == typeof Symbol && Symbol.asyncIterator || "@@asyncIterator"] = function() {
    return this;
  }, AsyncGenerator.prototype.next = function(e2) {
    return this._invoke("next", e2);
  }, AsyncGenerator.prototype.throw = function(e2) {
    return this._invoke("throw", e2);
  }, AsyncGenerator.prototype.return = function(e2) {
    return this._invoke("return", e2);
  };
  var entries = Object.entries;
  var setPrototypeOf = Object.setPrototypeOf;
  var isFrozen = Object.isFrozen;
  var getPrototypeOf = Object.getPrototypeOf;
  var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  var freeze = Object.freeze;
  var seal = Object.seal;
  var create = Object.create;
  var _ref = typeof Reflect !== "undefined" && Reflect;
  var apply = _ref.apply;
  var construct = _ref.construct;
  if (!freeze) freeze = function freeze2(x2) {
    return x2;
  };
  if (!seal) seal = function seal2(x2) {
    return x2;
  };
  if (!apply) apply = function apply2(func, thisArg) {
    for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
    return func.apply(thisArg, args);
  };
  if (!construct) construct = function construct2(Func) {
    for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) args[_key2 - 1] = arguments[_key2];
    return new Func(...args);
  };
  var arrayForEach = unapply(Array.prototype.forEach);
  Array.prototype.indexOf;
  var arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
  var arrayPop = unapply(Array.prototype.pop);
  var arrayPush = unapply(Array.prototype.push);
  var arraySlice = unapply(Array.prototype.slice);
  var arraySplice = unapply(Array.prototype.splice);
  var arrayIsArray = Array.isArray;
  var setCreate = unconstruct(Set);
  var setAdd = unapply(Set.prototype.add);
  var setHas = unapply(Set.prototype.has);
  var stringToLowerCase = unapply(String.prototype.toLowerCase);
  var stringToString = unapply(String.prototype.toString);
  var stringMatch = unapply(String.prototype.match);
  var stringReplace = unapply(String.prototype.replace);
  var stringIndexOf = unapply(String.prototype.indexOf);
  var stringTrim = unapply(String.prototype.trim);
  var numberToString = unapply(Number.prototype.toString);
  var booleanToString = unapply(Boolean.prototype.toString);
  var bigintToString = typeof BigInt === "undefined" ? null : unapply(BigInt.prototype.toString);
  var symbolToString = typeof Symbol === "undefined" ? null : unapply(Symbol.prototype.toString);
  var objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
  var objectToString = unapply(Object.prototype.toString);
  var regExpTest = unapply(RegExp.prototype.test);
  var typeErrorCreate = unconstruct(TypeError);
  function unapply(func) {
    return function(thisArg) {
      if (thisArg instanceof RegExp) thisArg.lastIndex = 0;
      for (var _len3 = arguments.length, args = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) args[_key3 - 1] = arguments[_key3];
      return apply(func, thisArg, args);
    };
  }
  function unconstruct(Func) {
    return function() {
      for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) args[_key4] = arguments[_key4];
      return construct(Func, args);
    };
  }
  function addToSet(set, array) {
    let transformCaseFunc = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : stringToLowerCase;
    if (setPrototypeOf) setPrototypeOf(set, null);
    if (!arrayIsArray(array)) return set;
    let l3 = array.length;
    while (l3--) {
      let element = array[l3];
      if (typeof element === "string") {
        const lcElement = transformCaseFunc(element);
        if (lcElement !== element) {
          if (!isFrozen(array)) array[l3] = lcElement;
          element = lcElement;
        }
      }
      set[element] = true;
    }
    return set;
  }
  function cleanArray(array) {
    for (let index = 0; index < array.length; index++) if (!objectHasOwnProperty(array, index)) array[index] = null;
    return array;
  }
  function clone(object) {
    const newObject = create(null);
    for (const _ref2 of entries(object)) {
      var _ref3 = _slicedToArray(_ref2, 2);
      const property = _ref3[0];
      const value = _ref3[1];
      if (objectHasOwnProperty(object, property)) {
        if (arrayIsArray(value)) newObject[property] = cleanArray(value);
        else if (value && typeof value === "object" && value.constructor === Object) newObject[property] = clone(value);
        else newObject[property] = value;
      }
    }
    return newObject;
  }
  function stringifyValue(value) {
    switch (typeof value) {
      case "string":
        return value;
      case "number":
        return numberToString(value);
      case "boolean":
        return booleanToString(value);
      case "bigint":
        return bigintToString ? bigintToString(value) : "0";
      case "symbol":
        return symbolToString ? symbolToString(value) : "Symbol()";
      case "undefined":
        return objectToString(value);
      case "function":
      case "object": {
        if (value === null) return objectToString(value);
        const valueAsRecord = value;
        const valueToString = lookupGetter(valueAsRecord, "toString");
        if (typeof valueToString === "function") {
          const stringified = valueToString(valueAsRecord);
          return typeof stringified === "string" ? stringified : objectToString(stringified);
        }
        return objectToString(value);
      }
      default:
        return objectToString(value);
    }
  }
  function lookupGetter(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) {
        if (desc.get) return unapply(desc.get);
        if (typeof desc.value === "function") return unapply(desc.value);
      }
      object = getPrototypeOf(object);
    }
    function fallbackValue() {
      return null;
    }
    return fallbackValue;
  }
  function lookupAccessor(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) return desc.get ? unapply(desc.get) : null;
      object = getPrototypeOf(object);
    }
    return null;
  }
  function isRegex(value) {
    try {
      regExpTest(value, "");
      return true;
    } catch (_unused) {
      return false;
    }
  }
  var html$1 = freeze([
    "a",
    "abbr",
    "acronym",
    "address",
    "area",
    "article",
    "aside",
    "audio",
    "b",
    "bdi",
    "bdo",
    "big",
    "blink",
    "blockquote",
    "body",
    "br",
    "button",
    "canvas",
    "caption",
    "center",
    "cite",
    "code",
    "col",
    "colgroup",
    "content",
    "data",
    "datalist",
    "dd",
    "decorator",
    "del",
    "details",
    "dfn",
    "dialog",
    "dir",
    "div",
    "dl",
    "dt",
    "element",
    "em",
    "fieldset",
    "figcaption",
    "figure",
    "font",
    "footer",
    "form",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "header",
    "hgroup",
    "hr",
    "html",
    "i",
    "img",
    "input",
    "ins",
    "kbd",
    "label",
    "legend",
    "li",
    "main",
    "map",
    "mark",
    "marquee",
    "menu",
    "menuitem",
    "meter",
    "nav",
    "nobr",
    "ol",
    "optgroup",
    "option",
    "output",
    "p",
    "picture",
    "pre",
    "progress",
    "q",
    "rp",
    "rt",
    "ruby",
    "s",
    "samp",
    "search",
    "section",
    "select",
    "shadow",
    "slot",
    "small",
    "source",
    "spacer",
    "span",
    "strike",
    "strong",
    "style",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "template",
    "textarea",
    "tfoot",
    "th",
    "thead",
    "time",
    "tr",
    "track",
    "tt",
    "u",
    "ul",
    "var",
    "video",
    "wbr"
  ]);
  var svg$1 = freeze([
    "svg",
    "a",
    "altglyph",
    "altglyphdef",
    "altglyphitem",
    "animatecolor",
    "animatemotion",
    "animatetransform",
    "circle",
    "clippath",
    "defs",
    "desc",
    "ellipse",
    "enterkeyhint",
    "exportparts",
    "filter",
    "font",
    "g",
    "glyph",
    "glyphref",
    "hkern",
    "image",
    "inputmode",
    "line",
    "lineargradient",
    "marker",
    "mask",
    "metadata",
    "mpath",
    "part",
    "path",
    "pattern",
    "polygon",
    "polyline",
    "radialgradient",
    "rect",
    "stop",
    "style",
    "switch",
    "symbol",
    "text",
    "textpath",
    "title",
    "tref",
    "tspan",
    "view",
    "vkern"
  ]);
  var svgFilters = freeze([
    "feBlend",
    "feColorMatrix",
    "feComponentTransfer",
    "feComposite",
    "feConvolveMatrix",
    "feDiffuseLighting",
    "feDisplacementMap",
    "feDistantLight",
    "feDropShadow",
    "feFlood",
    "feFuncA",
    "feFuncB",
    "feFuncG",
    "feFuncR",
    "feGaussianBlur",
    "feImage",
    "feMerge",
    "feMergeNode",
    "feMorphology",
    "feOffset",
    "fePointLight",
    "feSpecularLighting",
    "feSpotLight",
    "feTile",
    "feTurbulence"
  ]);
  var svgDisallowed = freeze([
    "animate",
    "color-profile",
    "cursor",
    "discard",
    "font-face",
    "font-face-format",
    "font-face-name",
    "font-face-src",
    "font-face-uri",
    "foreignobject",
    "hatch",
    "hatchpath",
    "mesh",
    "meshgradient",
    "meshpatch",
    "meshrow",
    "missing-glyph",
    "script",
    "set",
    "solidcolor",
    "unknown",
    "use"
  ]);
  var mathMl$1 = freeze([
    "math",
    "menclose",
    "merror",
    "mfenced",
    "mfrac",
    "mglyph",
    "mi",
    "mlabeledtr",
    "mmultiscripts",
    "mn",
    "mo",
    "mover",
    "mpadded",
    "mphantom",
    "mroot",
    "mrow",
    "ms",
    "mspace",
    "msqrt",
    "mstyle",
    "msub",
    "msup",
    "msubsup",
    "mtable",
    "mtd",
    "mtext",
    "mtr",
    "munder",
    "munderover",
    "mprescripts"
  ]);
  var mathMlDisallowed = freeze([
    "maction",
    "maligngroup",
    "malignmark",
    "mlongdiv",
    "mscarries",
    "mscarry",
    "msgroup",
    "mstack",
    "msline",
    "msrow",
    "semantics",
    "annotation",
    "annotation-xml",
    "mprescripts",
    "none"
  ]);
  var text = freeze(["#text"]);
  var html = freeze([
    "accept",
    "action",
    "align",
    "alt",
    "autocapitalize",
    "autocomplete",
    "autopictureinpicture",
    "autoplay",
    "background",
    "bgcolor",
    "border",
    "capture",
    "cellpadding",
    "cellspacing",
    "checked",
    "cite",
    "class",
    "clear",
    "color",
    "cols",
    "colspan",
    "command",
    "commandfor",
    "controls",
    "controlslist",
    "coords",
    "crossorigin",
    "datetime",
    "decoding",
    "default",
    "dir",
    "disabled",
    "disablepictureinpicture",
    "disableremoteplayback",
    "download",
    "draggable",
    "enctype",
    "enterkeyhint",
    "exportparts",
    "face",
    "for",
    "headers",
    "height",
    "hidden",
    "high",
    "href",
    "hreflang",
    "id",
    "inert",
    "inputmode",
    "integrity",
    "ismap",
    "kind",
    "label",
    "lang",
    "list",
    "loading",
    "loop",
    "low",
    "max",
    "maxlength",
    "media",
    "method",
    "min",
    "minlength",
    "multiple",
    "muted",
    "name",
    "nonce",
    "noshade",
    "novalidate",
    "nowrap",
    "open",
    "optimum",
    "part",
    "pattern",
    "placeholder",
    "playsinline",
    "popover",
    "popovertarget",
    "popovertargetaction",
    "poster",
    "preload",
    "pubdate",
    "radiogroup",
    "readonly",
    "rel",
    "required",
    "rev",
    "reversed",
    "role",
    "rows",
    "rowspan",
    "spellcheck",
    "scope",
    "selected",
    "shape",
    "size",
    "sizes",
    "slot",
    "span",
    "srclang",
    "start",
    "src",
    "srcset",
    "step",
    "style",
    "summary",
    "tabindex",
    "title",
    "translate",
    "type",
    "usemap",
    "valign",
    "value",
    "width",
    "wrap",
    "xmlns"
  ]);
  var svg = freeze([
    "accent-height",
    "accumulate",
    "additive",
    "alignment-baseline",
    "amplitude",
    "ascent",
    "attributename",
    "attributetype",
    "azimuth",
    "basefrequency",
    "baseline-shift",
    "begin",
    "bias",
    "by",
    "class",
    "clip",
    "clippathunits",
    "clip-path",
    "clip-rule",
    "color",
    "color-interpolation",
    "color-interpolation-filters",
    "color-profile",
    "color-rendering",
    "cx",
    "cy",
    "d",
    "dx",
    "dy",
    "diffuseconstant",
    "direction",
    "display",
    "divisor",
    "dominant-baseline",
    "dur",
    "edgemode",
    "elevation",
    "end",
    "exponent",
    "fill",
    "fill-opacity",
    "fill-rule",
    "filter",
    "filterunits",
    "flood-color",
    "flood-opacity",
    "font-family",
    "font-size",
    "font-size-adjust",
    "font-stretch",
    "font-style",
    "font-variant",
    "font-weight",
    "fx",
    "fy",
    "g1",
    "g2",
    "glyph-name",
    "glyphref",
    "gradientunits",
    "gradienttransform",
    "height",
    "href",
    "id",
    "image-rendering",
    "in",
    "in2",
    "intercept",
    "k",
    "k1",
    "k2",
    "k3",
    "k4",
    "kerning",
    "keypoints",
    "keysplines",
    "keytimes",
    "lang",
    "lengthadjust",
    "letter-spacing",
    "kernelmatrix",
    "kernelunitlength",
    "lighting-color",
    "local",
    "marker-end",
    "marker-mid",
    "marker-start",
    "markerheight",
    "markerunits",
    "markerwidth",
    "maskcontentunits",
    "maskunits",
    "max",
    "mask",
    "mask-type",
    "media",
    "method",
    "mode",
    "min",
    "name",
    "numoctaves",
    "offset",
    "operator",
    "opacity",
    "order",
    "orient",
    "orientation",
    "origin",
    "overflow",
    "paint-order",
    "path",
    "pathlength",
    "patterncontentunits",
    "patterntransform",
    "patternunits",
    "pointer-events",
    "points",
    "preservealpha",
    "preserveaspectratio",
    "primitiveunits",
    "r",
    "rx",
    "ry",
    "radius",
    "refx",
    "refy",
    "repeatcount",
    "repeatdur",
    "restart",
    "result",
    "rotate",
    "scale",
    "seed",
    "shape-rendering",
    "slope",
    "specularconstant",
    "specularexponent",
    "spreadmethod",
    "startoffset",
    "stddeviation",
    "stitchtiles",
    "stop-color",
    "stop-opacity",
    "stroke-dasharray",
    "stroke-dashoffset",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-miterlimit",
    "stroke-opacity",
    "stroke",
    "stroke-width",
    "style",
    "surfacescale",
    "systemlanguage",
    "tabindex",
    "tablevalues",
    "targetx",
    "targety",
    "transform",
    "transform-origin",
    "text-anchor",
    "text-decoration",
    "text-orientation",
    "text-rendering",
    "textlength",
    "type",
    "u1",
    "u2",
    "unicode",
    "values",
    "vector-effect",
    "viewbox",
    "visibility",
    "version",
    "vert-adv-y",
    "vert-origin-x",
    "vert-origin-y",
    "width",
    "word-spacing",
    "wrap",
    "writing-mode",
    "xchannelselector",
    "ychannelselector",
    "x",
    "x1",
    "x2",
    "xmlns",
    "y",
    "y1",
    "y2",
    "z",
    "zoomandpan"
  ]);
  var mathMl = freeze([
    "accent",
    "accentunder",
    "align",
    "bevelled",
    "close",
    "columnalign",
    "columnlines",
    "columnspacing",
    "columnspan",
    "denomalign",
    "depth",
    "dir",
    "display",
    "displaystyle",
    "encoding",
    "fence",
    "frame",
    "height",
    "href",
    "id",
    "largeop",
    "length",
    "linethickness",
    "lquote",
    "lspace",
    "mathbackground",
    "mathcolor",
    "mathsize",
    "mathvariant",
    "maxsize",
    "minsize",
    "movablelimits",
    "notation",
    "numalign",
    "open",
    "rowalign",
    "rowlines",
    "rowspacing",
    "rowspan",
    "rspace",
    "rquote",
    "scriptlevel",
    "scriptminsize",
    "scriptsizemultiplier",
    "selection",
    "separator",
    "separators",
    "stretchy",
    "subscriptshift",
    "supscriptshift",
    "symmetric",
    "voffset",
    "width",
    "xmlns"
  ]);
  var xml = freeze([
    "xlink:href",
    "xml:id",
    "xlink:title",
    "xml:space",
    "xmlns:xlink"
  ]);
  var MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
  var ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
  var TMPLIT_EXPR = seal(/\${[\w\W]*/g);
  var DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);
  var ARIA_ATTR = seal(/^aria-[\-\w]+$/);
  var IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);
  var IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
  var ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);
  var DOCTYPE_NAME = seal(/^html$/i);
  var CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
  var ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
  var COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
  var FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
  var SELF_CLOSING_TAG = seal(/\/>/i);
  var NODE_TYPE = {
    element: 1,
    attribute: 2,
    text: 3,
    cdataSection: 4,
    entityReference: 5,
    entityNode: 6,
    processingInstruction: 7,
    comment: 8,
    document: 9,
    documentType: 10,
    documentFragment: 11,
    notation: 12
  };
  var LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, [
    "style",
    "script",
    "xmp",
    "iframe",
    "noembed",
    "noframes",
    "plaintext",
    "noscript"
  ]));
  var getGlobal = function getGlobal2() {
    return typeof window === "undefined" ? null : window;
  };
  var _createTrustedTypesPolicy = function _createTrustedTypesPolicy2(trustedTypes, purifyHostElement) {
    if (typeof trustedTypes !== "object" || typeof trustedTypes.createPolicy !== "function") return null;
    let suffix = null;
    const ATTR_NAME = "data-tt-policy-suffix";
    if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) suffix = purifyHostElement.getAttribute(ATTR_NAME);
    const policyName = "dompurify" + (suffix ? "#" + suffix : "");
    try {
      return trustedTypes.createPolicy(policyName, {
        createHTML(html2) {
          return html2;
        },
        createScriptURL(scriptUrl) {
          return scriptUrl;
        }
      });
    } catch (_2) {
      console.warn("TrustedTypes policy " + policyName + " could not be created.");
      return null;
    }
  };
  var _createHooksMap = function _createHooksMap2() {
    return {
      afterSanitizeAttributes: [],
      afterSanitizeElements: [],
      afterSanitizeShadowDOM: [],
      beforeSanitizeAttributes: [],
      beforeSanitizeElements: [],
      beforeSanitizeShadowDOM: [],
      uponSanitizeAttribute: [],
      uponSanitizeElement: [],
      uponSanitizeShadowNode: []
    };
  };
  var _resolveSetOption = function _resolveSetOption2(cfg, key, fallback, options) {
    return objectHasOwnProperty(cfg, key) && arrayIsArray(cfg[key]) ? addToSet(options.base ? clone(options.base) : {}, cfg[key], options.transform) : fallback;
  };
  var _resolveObjectOption = function _resolveObjectOption2(cfg, key, makeFallback) {
    const value = objectHasOwnProperty(cfg, key) ? cfg[key] : void 0;
    return value && typeof value === "object" ? clone(value) : makeFallback();
  };
  function createDOMPurify() {
    let window2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : getGlobal();
    const DOMPurify = (root) => createDOMPurify(root);
    DOMPurify.version = "3.4.17";
    DOMPurify.removed = [];
    if (!window2 || !window2.document || window2.document.nodeType !== NODE_TYPE.document || !window2.Element) {
      DOMPurify.isSupported = false;
      return DOMPurify;
    }
    let document2 = window2.document;
    const originalDocument = document2;
    const currentScript = originalDocument.currentScript;
    window2.DocumentFragment;
    const HTMLTemplateElement = window2.HTMLTemplateElement, Node = window2.Node, Element = window2.Element, NodeFilter = window2.NodeFilter;
    window2.NamedNodeMap === void 0 && (window2.NamedNodeMap || window2.MozNamedAttrMap);
    window2.HTMLFormElement;
    const DOMParser = window2.DOMParser, trustedTypes = window2.trustedTypes;
    const ElementPrototype = Element.prototype;
    const cloneNode = lookupGetter(ElementPrototype, "cloneNode");
    const remove = lookupGetter(ElementPrototype, "remove");
    const removeAttributeNode = lookupGetter(ElementPrototype, "removeAttributeNode");
    const getNextSibling = lookupGetter(ElementPrototype, "nextSibling");
    const getChildNodes = lookupGetter(ElementPrototype, "childNodes");
    const getParentNode = lookupGetter(ElementPrototype, "parentNode");
    const getShadowRoot = lookupGetter(ElementPrototype, "shadowRoot");
    const getAttributes = lookupGetter(ElementPrototype, "attributes");
    const getNodeType = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeType") : null;
    const getNodeName = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeName") : null;
    const getOwnerDocument = Node && Node.prototype ? lookupGetter(Node.prototype, "ownerDocument") : null;
    const _readNodeType = function _readNodeType2(node) {
      return getNodeType ? getNodeType(node) : node.nodeType;
    };
    const _readNodeName = function _readNodeName2(node) {
      return getNodeName ? getNodeName(node) : node.nodeName;
    };
    const getNamespaceURI = lookupAccessor(ElementPrototype, "namespaceURI");
    const _readNamespaceURI = function _readNamespaceURI2(element) {
      return getNamespaceURI ? getNamespaceURI(element) : element.namespaceURI;
    };
    if (typeof HTMLTemplateElement === "function") {
      const template = document2.createElement("template");
      if (template.content && template.content.ownerDocument) document2 = template.content.ownerDocument;
    }
    let trustedTypesPolicy;
    let emptyHTML = "";
    let defaultTrustedTypesPolicy;
    let defaultTrustedTypesPolicyResolved = false;
    let IN_TRUSTED_TYPES_POLICY = 0;
    const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy2() {
      if (IN_TRUSTED_TYPES_POLICY > 0) throw typeErrorCreate('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.');
    };
    const _createTrustedHTML = function _createTrustedHTML2(html2) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createHTML(html2);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _createTrustedScriptURL = function _createTrustedScriptURL2(scriptUrl) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy.createScriptURL(scriptUrl);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy2() {
      if (!defaultTrustedTypesPolicyResolved) {
        defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
        defaultTrustedTypesPolicyResolved = true;
      }
      return defaultTrustedTypesPolicy;
    };
    const _document = document2, implementation = _document.implementation, createNodeIterator = _document.createNodeIterator, createDocumentFragment = _document.createDocumentFragment, getElementsByTagName = _document.getElementsByTagName;
    const importNode = originalDocument.importNode;
    let hooks = _createHooksMap();
    DOMPurify.isSupported = typeof entries === "function" && typeof getParentNode === "function" && implementation && implementation.createHTMLDocument !== void 0;
    const MUSTACHE_EXPR$1 = MUSTACHE_EXPR, ERB_EXPR$1 = ERB_EXPR, TMPLIT_EXPR$1 = TMPLIT_EXPR, DATA_ATTR$1 = DATA_ATTR, ARIA_ATTR$1 = ARIA_ATTR, IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA, ATTR_WHITESPACE$1 = ATTR_WHITESPACE, CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
    let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
    let ALLOWED_TAGS = null;
    const DEFAULT_ALLOWED_TAGS = addToSet({}, [
      ...html$1,
      ...svg$1,
      ...svgFilters,
      ...mathMl$1,
      ...text
    ]);
    let ALLOWED_ATTR = null;
    const DEFAULT_ALLOWED_ATTR = addToSet({}, [
      ...html,
      ...svg,
      ...mathMl,
      ...xml
    ]);
    let CUSTOM_ELEMENT_HANDLING = Object.seal(create(null, {
      tagNameCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeNameCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      allowCustomizedBuiltInElements: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: false
      }
    }));
    let FORBID_TAGS = null;
    let FORBID_ATTR = null;
    const EXTRA_ELEMENT_HANDLING = Object.seal(create(null, {
      tagCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      },
      attributeCheck: {
        writable: true,
        configurable: false,
        enumerable: true,
        value: null
      }
    }));
    let ALLOW_ARIA_ATTR = true;
    let ALLOW_DATA_ATTR = true;
    let ALLOW_UNKNOWN_PROTOCOLS = false;
    let ALLOW_SELF_CLOSE_IN_ATTR = true;
    let SAFE_FOR_TEMPLATES = false;
    let SAFE_FOR_XML = true;
    let WHOLE_DOCUMENT = false;
    let SET_CONFIG = false;
    let SET_CONFIG_ALLOWED_TAGS = null;
    let SET_CONFIG_ALLOWED_ATTR = null;
    let FORCE_BODY = false;
    let RETURN_DOM = false;
    let RETURN_DOM_FRAGMENT = false;
    let RETURN_TRUSTED_TYPE = false;
    let SANITIZE_DOM = true;
    let SANITIZE_NAMED_PROPS = false;
    const SANITIZE_NAMED_PROPS_PREFIX = "user-content-";
    let KEEP_CONTENT = true;
    let IN_PLACE = false;
    let IN_PLACE_VISITED = null;
    let USE_PROFILES = {};
    let FORBID_CONTENTS = null;
    const DEFAULT_FORBID_CONTENTS = addToSet({}, [
      "annotation-xml",
      "audio",
      "colgroup",
      "desc",
      "foreignobject",
      "head",
      "iframe",
      "math",
      "mi",
      "mn",
      "mo",
      "ms",
      "mtext",
      "noembed",
      "noframes",
      "noscript",
      "plaintext",
      "script",
      "selectedcontent",
      "style",
      "svg",
      "template",
      "thead",
      "title",
      "video",
      "xmp"
    ]);
    let DATA_URI_TAGS = null;
    const DEFAULT_DATA_URI_TAGS = addToSet({}, [
      "audio",
      "video",
      "img",
      "source",
      "image",
      "track"
    ]);
    let URI_SAFE_ATTRIBUTES = null;
    const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, [
      "alt",
      "class",
      "for",
      "id",
      "label",
      "name",
      "pattern",
      "placeholder",
      "role",
      "summary",
      "title",
      "value",
      "style",
      "xmlns"
    ]);
    const MATHML_NAMESPACE = "http://www.w3.org/1998/Math/MathML";
    const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
    let NAMESPACE = HTML_NAMESPACE;
    let IS_EMPTY_INPUT = false;
    let ALLOWED_NAMESPACES = null;
    const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [
      MATHML_NAMESPACE,
      SVG_NAMESPACE,
      HTML_NAMESPACE
    ], stringToString);
    const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze([
      "mi",
      "mo",
      "mn",
      "ms",
      "mtext"
    ]);
    let MATHML_TEXT_INTEGRATION_POINTS = addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
    const DEFAULT_HTML_INTEGRATION_POINTS = freeze(["annotation-xml"]);
    let HTML_INTEGRATION_POINTS = addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS);
    const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, [
      "title",
      "style",
      "font",
      "a",
      "script"
    ]);
    let PARSER_MEDIA_TYPE = null;
    const SUPPORTED_PARSER_MEDIA_TYPES = ["application/xhtml+xml", "text/html"];
    const DEFAULT_PARSER_MEDIA_TYPE = "text/html";
    let transformCaseFunc = null;
    let CONFIG = null;
    const formElement = document2.createElement("form");
    const isRegexOrFunction = function isRegexOrFunction2(testValue) {
      return testValue instanceof RegExp || testValue instanceof Function;
    };
    const _parseConfig = function _parseConfig2() {
      let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      if (CONFIG && CONFIG === cfg) return;
      if (!cfg || typeof cfg !== "object") cfg = {};
      cfg = clone(cfg);
      PARSER_MEDIA_TYPE = SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg.PARSER_MEDIA_TYPE;
      transformCaseFunc = PARSER_MEDIA_TYPE === "application/xhtml+xml" ? stringToString : stringToLowerCase;
      ALLOWED_TAGS = _resolveSetOption(cfg, "ALLOWED_TAGS", DEFAULT_ALLOWED_TAGS, { transform: transformCaseFunc });
      ALLOWED_ATTR = _resolveSetOption(cfg, "ALLOWED_ATTR", DEFAULT_ALLOWED_ATTR, { transform: transformCaseFunc });
      ALLOWED_NAMESPACES = _resolveSetOption(cfg, "ALLOWED_NAMESPACES", DEFAULT_ALLOWED_NAMESPACES, { transform: stringToString });
      URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg, "ADD_URI_SAFE_ATTR", DEFAULT_URI_SAFE_ATTRIBUTES, {
        transform: transformCaseFunc,
        base: DEFAULT_URI_SAFE_ATTRIBUTES
      });
      DATA_URI_TAGS = _resolveSetOption(cfg, "ADD_DATA_URI_TAGS", DEFAULT_DATA_URI_TAGS, {
        transform: transformCaseFunc,
        base: DEFAULT_DATA_URI_TAGS
      });
      FORBID_CONTENTS = _resolveSetOption(cfg, "FORBID_CONTENTS", DEFAULT_FORBID_CONTENTS, { transform: transformCaseFunc });
      FORBID_TAGS = _resolveSetOption(cfg, "FORBID_TAGS", clone({}), { transform: transformCaseFunc });
      FORBID_ATTR = _resolveSetOption(cfg, "FORBID_ATTR", clone({}), { transform: transformCaseFunc });
      USE_PROFILES = objectHasOwnProperty(cfg, "USE_PROFILES") ? cfg.USE_PROFILES && typeof cfg.USE_PROFILES === "object" ? clone(cfg.USE_PROFILES) : cfg.USE_PROFILES : false;
      ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false;
      ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false;
      ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false;
      ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false;
      SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false;
      SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false;
      WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false;
      RETURN_DOM = cfg.RETURN_DOM || false;
      RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false;
      RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false;
      FORCE_BODY = cfg.FORCE_BODY || false;
      SANITIZE_DOM = cfg.SANITIZE_DOM !== false;
      SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false;
      KEEP_CONTENT = cfg.KEEP_CONTENT !== false;
      IN_PLACE = cfg.IN_PLACE || false;
      IS_ALLOWED_URI$1 = isRegex(cfg.ALLOWED_URI_REGEXP) ? cfg.ALLOWED_URI_REGEXP : IS_ALLOWED_URI;
      NAMESPACE = typeof cfg.NAMESPACE === "string" ? cfg.NAMESPACE : HTML_NAMESPACE;
      MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg, "MATHML_TEXT_INTEGRATION_POINTS", () => addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS));
      HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg, "HTML_INTEGRATION_POINTS", () => addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS));
      const customElementHandling = _resolveObjectOption(cfg, "CUSTOM_ELEMENT_HANDLING", () => create(null));
      CUSTOM_ELEMENT_HANDLING = create(null);
      if (objectHasOwnProperty(customElementHandling, "tagNameCheck") && isRegexOrFunction(customElementHandling.tagNameCheck)) CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck;
      if (objectHasOwnProperty(customElementHandling, "attributeNameCheck") && isRegexOrFunction(customElementHandling.attributeNameCheck)) CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck;
      if (objectHasOwnProperty(customElementHandling, "allowCustomizedBuiltInElements") && typeof customElementHandling.allowCustomizedBuiltInElements === "boolean") CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements;
      seal(CUSTOM_ELEMENT_HANDLING);
      if (SAFE_FOR_TEMPLATES) ALLOW_DATA_ATTR = false;
      if (RETURN_DOM_FRAGMENT) RETURN_DOM = true;
      if (USE_PROFILES) {
        ALLOWED_TAGS = addToSet({}, text);
        ALLOWED_ATTR = create(null);
        if (USE_PROFILES.html === true) {
          addToSet(ALLOWED_TAGS, html$1);
          addToSet(ALLOWED_ATTR, html);
        }
        if (USE_PROFILES.svg === true) {
          addToSet(ALLOWED_TAGS, svg$1);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.svgFilters === true) {
          addToSet(ALLOWED_TAGS, svgFilters);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.mathMl === true) {
          addToSet(ALLOWED_TAGS, mathMl$1);
          addToSet(ALLOWED_ATTR, mathMl);
          addToSet(ALLOWED_ATTR, xml);
        }
      }
      EXTRA_ELEMENT_HANDLING.tagCheck = null;
      EXTRA_ELEMENT_HANDLING.attributeCheck = null;
      if (objectHasOwnProperty(cfg, "ADD_TAGS")) {
        if (typeof cfg.ADD_TAGS === "function") EXTRA_ELEMENT_HANDLING.tagCheck = cfg.ADD_TAGS;
        else if (arrayIsArray(cfg.ADD_TAGS)) {
          if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) ALLOWED_TAGS = clone(ALLOWED_TAGS);
          addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, "ADD_ATTR")) {
        if (typeof cfg.ADD_ATTR === "function") EXTRA_ELEMENT_HANDLING.attributeCheck = cfg.ADD_ATTR;
        else if (arrayIsArray(cfg.ADD_ATTR)) {
          if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) ALLOWED_ATTR = clone(ALLOWED_ATTR);
          addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, "ADD_FORBID_CONTENTS") && arrayIsArray(cfg.ADD_FORBID_CONTENTS)) {
        if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) FORBID_CONTENTS = clone(FORBID_CONTENTS);
        addToSet(FORBID_CONTENTS, cfg.ADD_FORBID_CONTENTS, transformCaseFunc);
      }
      if (KEEP_CONTENT) ALLOWED_TAGS["#text"] = true;
      if (WHOLE_DOCUMENT) addToSet(ALLOWED_TAGS, [
        "html",
        "head",
        "body"
      ]);
      if (ALLOWED_TAGS.table) {
        addToSet(ALLOWED_TAGS, ["tbody"]);
        delete FORBID_TAGS.tbody;
      }
      if (cfg.TRUSTED_TYPES_POLICY) {
        if (typeof cfg.TRUSTED_TYPES_POLICY.createHTML !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
        if (typeof cfg.TRUSTED_TYPES_POLICY.createScriptURL !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
        const previousTrustedTypesPolicy = trustedTypesPolicy;
        trustedTypesPolicy = cfg.TRUSTED_TYPES_POLICY;
        try {
          emptyHTML = _createTrustedHTML("");
        } catch (error) {
          trustedTypesPolicy = previousTrustedTypesPolicy;
          throw error;
        }
      } else if (cfg.TRUSTED_TYPES_POLICY === null) {
        trustedTypesPolicy = void 0;
        emptyHTML = "";
      } else {
        if (trustedTypesPolicy === void 0) trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
        if (trustedTypesPolicy && typeof emptyHTML === "string") emptyHTML = _createTrustedHTML("");
      }
      if (freeze) freeze(cfg);
      CONFIG = cfg;
    };
    const ALL_SVG_TAGS = addToSet({}, [
      ...svg$1,
      ...svgFilters,
      ...svgDisallowed
    ]);
    const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
    const _checkSvgNamespace = function _checkSvgNamespace2(tagName, parent, parentTagName) {
      if (parent.namespaceURI === HTML_NAMESPACE) return tagName === "svg";
      if (parent.namespaceURI === MATHML_NAMESPACE) return tagName === "svg" && (parentTagName === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
      return Boolean(ALL_SVG_TAGS[tagName]);
    };
    const _checkMathMlNamespace = function _checkMathMlNamespace2(tagName, parent, parentTagName) {
      if (parent.namespaceURI === HTML_NAMESPACE) return tagName === "math";
      if (parent.namespaceURI === SVG_NAMESPACE) return tagName === "math" && HTML_INTEGRATION_POINTS[parentTagName];
      return Boolean(ALL_MATHML_TAGS[tagName]);
    };
    const _checkHtmlNamespace = function _checkHtmlNamespace2(tagName, parent, parentTagName) {
      if (parent.namespaceURI === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) return false;
      if (parent.namespaceURI === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) return false;
      return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
    };
    const _checkValidNamespace = function _checkValidNamespace2(element) {
      const elementNamespace = _readNamespaceURI(element);
      const tagName = stringToLowerCase(_readNodeName(element));
      const parentNode = getParentNode(element);
      let parent;
      let parentTagName;
      if (parentNode && _readNodeType(parentNode) === NODE_TYPE.element) {
        parent = { namespaceURI: _readNamespaceURI(parentNode) };
        parentTagName = stringToLowerCase(_readNodeName(parentNode));
      } else {
        parent = { namespaceURI: NAMESPACE };
        parentTagName = "template";
      }
      if (!ALLOWED_NAMESPACES[elementNamespace]) return false;
      if (elementNamespace === SVG_NAMESPACE) return _checkSvgNamespace(tagName, parent, parentTagName);
      if (elementNamespace === MATHML_NAMESPACE) return _checkMathMlNamespace(tagName, parent, parentTagName);
      if (elementNamespace === HTML_NAMESPACE) return _checkHtmlNamespace(tagName, parent, parentTagName);
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && ALLOWED_NAMESPACES[elementNamespace]) return true;
      return false;
    };
    const _forceRemove = function _forceRemove2(node) {
      arrayPush(DOMPurify.removed, { element: node });
      try {
        getParentNode(node).removeChild(node);
      } catch (_2) {
        remove(node);
        if (!getParentNode(node)) throw typeErrorCreate("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
      }
    };
    const _stripAttributeNode = function _stripAttributeNode2(element, attribute, name) {
      try {
        removeAttributeNode(element, attribute);
      } catch (_2) {
        try {
          element.removeAttribute(name);
        } catch (_3) {
        }
      }
    };
    const _neutralizeRoot = function _neutralizeRoot2(root) {
      _neutralizeSubtree(root);
      const childNodes = getChildNodes(root);
      if (childNodes) arrayForEach(arraySlice(childNodes), (child) => {
        try {
          remove(child);
        } catch (_2) {
        }
      });
      const attributes = _readNodeType(root) === NODE_TYPE.element ? getAttributes(root) : null;
      if (attributes) for (let i2 = attributes.length - 1; i2 >= 0; --i2) {
        const attribute = attributes[i2];
        const name = attribute && attribute.name;
        if (typeof name === "string") _stripAttributeNode(root, attribute, name);
      }
    };
    const _removeAttribute = function _removeAttribute2(name, element, attr) {
      if (!attr) try {
        attr = element.getAttributeNode(name);
      } catch (_2) {
        attr = null;
      }
      arrayPush(DOMPurify.removed, {
        attribute: attr || null,
        from: element
      });
      try {
        if (attr) removeAttributeNode(element, attr);
        else element.removeAttribute(name);
      } catch (_2) {
        try {
          element.removeAttribute(name);
        } catch (_3) {
        }
      }
      if (name === "is") {
        if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
          _forceRemove(element);
        } catch (_2) {
        }
        else try {
          element.setAttribute(name, "");
        } catch (_2) {
        }
      }
    };
    const _stripDisallowedAttributes = function _stripDisallowedAttributes2(element) {
      const attributes = getAttributes(element);
      if (!attributes) return;
      for (let i2 = attributes.length - 1; i2 >= 0; --i2) {
        const attribute = attributes[i2];
        const name = attribute && attribute.name;
        if (typeof name !== "string" || ALLOWED_ATTR[transformCaseFunc(name)]) continue;
        _stripAttributeNode(element, attribute, name);
      }
    };
    const _walkTree = function _walkTree2(root, visit) {
      let intoShadow = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : false;
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        if (visit(node) === false) continue;
        if (intoShadow && _readNodeType(node) === NODE_TYPE.element) {
          const shadowRoot = getShadowRoot(node);
          if (_isDocumentFragment(shadowRoot)) stack.push(shadowRoot);
        }
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i2 = childNodes.length - 1; i2 >= 0; --i2) stack.push(childNodes[i2]);
      }
    };
    const _neutralizeSubtree = function _neutralizeSubtree2(root) {
      _walkTree(root, (node) => {
        if (_readNodeType(node) === NODE_TYPE.element) _stripDisallowedAttributes(node);
      });
    };
    const _collectLiveNodes = function _collectLiveNodes2(root) {
      const nodes = [];
      _walkTree(root, (node) => {
        nodes.push(node);
      }, true);
      return nodes;
    };
    const _neutralizeEscapedElements = function _neutralizeEscapedElements2(root, before) {
      const reachable = setCreate();
      arrayForEach(_collectLiveNodes(root), (node) => {
        if (_readNodeType(node) === NODE_TYPE.element) setAdd(reachable, node);
      });
      arrayForEach(before, (node) => {
        if (_readNodeType(node) === NODE_TYPE.element && !setHas(reachable, node)) _stripDisallowedAttributes(node);
      });
    };
    const _neutralizeDiscarded = function _neutralizeDiscarded2(root, before) {
      let rootRemoved = false;
      arrayForEach(DOMPurify.removed, (entry) => {
        if (entry.element) {
          rootRemoved = rootRemoved || entry.element === root;
          _neutralizeSubtree(entry.element);
        }
      });
      _neutralizeEscapedElements(root, before);
      return rootRemoved;
    };
    const MAX_UNVISITED_ROUNDS = 8;
    const _sanitizeUnvisitedNodes = function _sanitizeUnvisitedNodes2(root, before) {
      const visited = IN_PLACE_VISITED;
      let original = null;
      const getOriginal = () => {
        if (!original) {
          original = setCreate();
          arrayForEach(before, (beforeNode) => {
            setAdd(original, beforeNode);
          });
        }
        return original;
      };
      for (let round = 0; ; round++) {
        const live = _collectLiveNodes(root);
        const containers = [root];
        let pending = false;
        arrayForEach(live, (node) => {
          if (_readNodeType(node) === NODE_TYPE.documentFragment) arrayPush(containers, node);
          else if (!pending && !setHas(visited, node)) pending = setHas(getOriginal(), node);
        });
        if (!pending) return;
        if (round >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate("the tree kept changing during in-place sanitization; refusing to return it");
        arrayForEach(containers, (container, index) => {
          _sanitizeUnvisitedIn(container, index > 0, root, getOriginal());
        });
      }
    };
    const _sanitizeUnvisitedIn = function _sanitizeUnvisitedIn2(container, inShadow, root, original) {
      const iterator = _createNodeIterator(container);
      let node;
      while (node = iterator.nextNode()) {
        if (!setHas(original, node) || setHas(IN_PLACE_VISITED, node)) continue;
        if (inShadow) _executeHooks(hooks.uponSanitizeShadowNode, node, null);
        _sanitizeElements(node, root);
        _sanitizeAttributes(node, root);
        if (_isDocumentFragment(node.content)) _sanitizeShadowDOM2(node.content);
      }
    };
    const _markVisited = function _markVisited2(node) {
      if (IN_PLACE_VISITED) setAdd(IN_PLACE_VISITED, node);
    };
    const _isPatchLinkageAttribute = function _isPatchLinkageAttribute2(lcName, lcTag) {
      if (!SAFE_FOR_XML) return false;
      if (lcName === "patchsrc") return true;
      return lcName === "for" && lcTag !== "label" && lcTag !== "output";
    };
    const _neutralizePatchLinkage = function _neutralizePatchLinkage2(root) {
      if (!SAFE_FOR_XML) return;
      _walkTree(root, (node) => {
        const nodeType = _readNodeType(node);
        if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
          try {
            remove(node);
          } catch (_2) {
          }
          return false;
        }
        if (nodeType === NODE_TYPE.element) {
          const element = node;
          const lcTag = transformCaseFunc(_readNodeName(node));
          try {
            if (element.hasAttribute && element.hasAttribute("patchsrc")) element.removeAttribute("patchsrc");
            if (element.hasAttribute && element.hasAttribute("for") && _isPatchLinkageAttribute("for", lcTag)) element.removeAttribute("for");
          } catch (_2) {
          }
        }
        return true;
      });
    };
    const _initDocument = function _initDocument2(dirty) {
      let doc = null;
      let leadingWhitespace = null;
      if (FORCE_BODY) dirty = "<remove></remove>" + dirty;
      else {
        const matches = stringMatch(dirty, /^[\r\n\t ]+/);
        leadingWhitespace = matches && matches[0];
      }
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && NAMESPACE === HTML_NAMESPACE) dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + "</body></html>";
      const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
      if (NAMESPACE === HTML_NAMESPACE) try {
        doc = new DOMParser().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
      } catch (_2) {
      }
      if (!doc || !doc.documentElement) {
        doc = implementation.createDocument(NAMESPACE, "template", null);
        try {
          doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
        } catch (_2) {
        }
      }
      const body = doc.body || doc.documentElement;
      if (dirty && leadingWhitespace) body.insertBefore(document2.createTextNode(leadingWhitespace), body.childNodes[0] || null);
      if (NAMESPACE === HTML_NAMESPACE) return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? "html" : "body")[0];
      return WHOLE_DOCUMENT ? doc.documentElement : body;
    };
    const _createNodeIterator = function _createNodeIterator2(root) {
      const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
      return createNodeIterator.call(doc || root, root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
    };
    const _stripTemplateExpressions = function _stripTemplateExpressions2(value) {
      value = stringReplace(value, MUSTACHE_EXPR$1, " ");
      value = stringReplace(value, ERB_EXPR$1, " ");
      value = stringReplace(value, TMPLIT_EXPR$1, " ");
      return value;
    };
    const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
      var _node$querySelectorAl;
      _scrubOwnCharacterData(node);
      const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, "template");
      if (templates) arrayForEach(templates, (tmpl) => {
        if (_isDocumentFragment(tmpl.content)) _scrubTemplateExpressions2(tmpl.content);
      });
    };
    const _scrubOwnCharacterData = function _scrubOwnCharacterData2(node) {
      node.normalize();
      const doc = getOwnerDocument ? getOwnerDocument(node) : node.ownerDocument;
      const walker = createNodeIterator.call(doc || node, node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_CDATA_SECTION | NodeFilter.SHOW_PROCESSING_INSTRUCTION, null);
      let currentNode = walker.nextNode();
      while (currentNode) {
        currentNode.data = _stripTemplateExpressions(currentNode.data);
        currentNode = walker.nextNode();
      }
    };
    const _isClobbered = function _isClobbered2(element) {
      const realTagName = getNodeName ? getNodeName(element) : null;
      if (typeof realTagName !== "string") return false;
      if (transformCaseFunc(realTagName) !== "form") return false;
      return typeof element.nodeName !== "string" || typeof element.textContent !== "string" || typeof element.removeChild !== "function" || element.attributes !== getAttributes(element) || typeof element.removeAttribute !== "function" || typeof element.removeAttributeNode !== "function" || typeof element.getAttributeNode !== "function" || typeof element.setAttribute !== "function" || typeof element.namespaceURI !== "string" || typeof element.insertBefore !== "function" || typeof element.hasChildNodes !== "function" || element.nodeType !== getNodeType(element) || element.childNodes !== getChildNodes(element);
    };
    const _isDocumentFragment = function _isDocumentFragment2(value) {
      if (!getNodeType || typeof value !== "object" || value === null) return false;
      try {
        return getNodeType(value) === NODE_TYPE.documentFragment;
      } catch (_2) {
        return false;
      }
    };
    const _isNode = function _isNode2(value) {
      if (!getNodeType || typeof value !== "object" || value === null) return false;
      try {
        return typeof getNodeType(value) === "number";
      } catch (_2) {
        return false;
      }
    };
    function _executeHooks(hooks2, currentNode, data) {
      if (hooks2.length === 0) return;
      arrayForEach(hooks2, (hook) => {
        hook.call(DOMPurify, currentNode, data, CONFIG);
      });
    }
    const _isUnsafeNode = function _isUnsafeNode2(currentNode, tagName) {
      if (SAFE_FOR_XML && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) return true;
      if (SAFE_FOR_XML && LITERAL_TEXT_ELEMENTS[tagName] && _readNodeType(currentNode) === NODE_TYPE.element && _readNamespaceURI(currentNode) === HTML_NAMESPACE && (_isNode(currentNode.firstElementChild) || typeof currentNode.textContent === "string" && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent))) return true;
      if (currentNode.nodeType === NODE_TYPE.processingInstruction) return true;
      if (SAFE_FOR_XML && currentNode.nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, currentNode.data)) return true;
      return false;
    };
    const _matchesNameCheck = function _matchesNameCheck2(check, name) {
      if (check instanceof RegExp) return regExpTest(check, name);
      if (check instanceof Function) {
        for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
        return Boolean(check(name, ...args));
      }
      return false;
    };
    const _sanitizeDisallowedNode = function _sanitizeDisallowedNode2(currentNode, tagName, root) {
      if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
      if (KEEP_CONTENT && !FORBID_CONTENTS[tagName] && !FORBID_CONTENTS[stringToLowerCase(tagName)]) {
        const parentNode = getParentNode(currentNode);
        const childNodes = getChildNodes(currentNode);
        if (childNodes && parentNode) {
          const childCount = childNodes.length;
          for (let i2 = childCount - 1; i2 >= 0; --i2) {
            const hoisted = currentNode === root ? cloneNode(childNodes[i2], true) : childNodes[i2];
            parentNode.insertBefore(hoisted, getNextSibling(currentNode));
          }
        }
      }
      _forceRemove(currentNode);
      return true;
    };
    const _forkSharedAllowlist = function _forkSharedAllowlist2(hookList, set, defaultSet, setConfigSet) {
      if (hookList.length === 0) return set;
      return set === defaultSet || set === setConfigSet ? clone(set) : set;
    };
    const _handleHookDetachedNode = function _handleHookDetachedNode2(currentNode, root) {
      if (currentNode === root || getParentNode(currentNode) !== null) return false;
      if (IN_PLACE) _neutralizeSubtree(currentNode);
      return true;
    };
    const _sanitizeElements = function _sanitizeElements2(currentNode, root) {
      _markVisited(currentNode);
      _executeHooks(hooks.beforeSanitizeElements, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isClobbered(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      const tagName = transformCaseFunc(_readNodeName(currentNode));
      ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
      _executeHooks(hooks.uponSanitizeElement, currentNode, {
        tagName,
        allowedTags: ALLOWED_TAGS
      });
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isUnsafeNode(currentNode, tagName)) {
        _forceRemove(currentNode);
        return true;
      }
      if (FORBID_TAGS[tagName] || !(EXTRA_ELEMENT_HANDLING.tagCheck instanceof Function && EXTRA_ELEMENT_HANDLING.tagCheck(tagName)) && !ALLOWED_TAGS[tagName]) {
        const removed = _sanitizeDisallowedNode(currentNode, tagName, root);
        if (removed === false) {
          _executeHooks(hooks.afterSanitizeElements, currentNode, null);
          if (_handleHookDetachedNode(currentNode, root)) return true;
        }
        return removed;
      }
      if (_readNodeType(currentNode) === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      if ((tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
        _forceRemove(currentNode);
        return true;
      }
      if (SAFE_FOR_TEMPLATES && currentNode.nodeType === NODE_TYPE.text) {
        const content = _stripTemplateExpressions(currentNode.textContent);
        if (currentNode.textContent !== content) {
          arrayPush(DOMPurify.removed, { element: currentNode.cloneNode() });
          currentNode.textContent = content;
        }
      }
      _executeHooks(hooks.afterSanitizeElements, currentNode, null);
      return _handleHookDetachedNode(currentNode, root);
    };
    const _isValidAttribute = function _isValidAttribute2(lcTag, lcName, value) {
      if (FORBID_ATTR[lcName]) return false;
      if (_isPatchLinkageAttribute(lcName, lcTag)) return false;
      if (SANITIZE_DOM && (lcName === "id" || lcName === "name") && (value in document2 || value in formElement)) return false;
      const nameIsPermitted = ALLOWED_ATTR[lcName] || EXTRA_ELEMENT_HANDLING.attributeCheck instanceof Function && EXTRA_ELEMENT_HANDLING.attributeCheck(lcName, lcTag);
      if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) return true;
      if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) return true;
      if (!nameIsPermitted) return _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) || lcName === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value);
      if (URI_SAFE_ATTRIBUTES[lcName]) return true;
      if (regExpTest(IS_ALLOWED_URI$1, stringReplace(value, ATTR_WHITESPACE$1, ""))) return true;
      if ((lcName === "src" || lcName === "xlink:href" || lcName === "href") && lcTag !== "script" && stringIndexOf(value, "data:") === 0 && DATA_URI_TAGS[lcTag]) return true;
      if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, stringReplace(value, ATTR_WHITESPACE$1, ""))) return true;
      return !value;
    };
    const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, [
      "annotation-xml",
      "color-profile",
      "font-face",
      "font-face-format",
      "font-face-name",
      "font-face-src",
      "font-face-uri",
      "missing-glyph"
    ]);
    const _isBasicCustomElement = function _isBasicCustomElement2(tagName) {
      return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
    };
    const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute2(lcTag, lcName, namespaceURI, value) {
      if (trustedTypesPolicy && typeof trustedTypes === "object" && typeof trustedTypes.getAttributeType === "function" && !namespaceURI) switch (trustedTypes.getAttributeType(lcTag, lcName)) {
        case "TrustedHTML":
          return _createTrustedHTML(value);
        case "TrustedScriptURL":
          return _createTrustedScriptURL(value);
      }
      return value;
    };
    const _setAttributeValue = function _setAttributeValue2(currentNode, name, namespaceURI, value) {
      try {
        if (namespaceURI) currentNode.setAttributeNS(namespaceURI, name, value);
        else currentNode.setAttribute(name, value);
        if (_isClobbered(currentNode)) {
          _forceRemove(currentNode);
          return false;
        }
        return true;
      } catch (_2) {
        _removeAttribute(name, currentNode);
        return false;
      }
    };
    const _isUnsafeAttributeValue = function _isUnsafeAttributeValue2(name, value) {
      if (SAFE_FOR_XML && regExpTest(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i, value)) return true;
      return stringToLowerCase(name) === "attributename" && stringMatch(value, "href") !== null;
    };
    const _sanitizeAttributes = function _sanitizeAttributes2(currentNode, root) {
      _executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return;
      const attributes = currentNode.attributes;
      if (!attributes || _isClobbered(currentNode)) return;
      ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
      const hookEvent = {
        attrName: "",
        attrValue: "",
        keepAttr: true,
        allowedAttributes: ALLOWED_ATTR,
        forceKeepAttr: void 0
      };
      let l3 = attributes.length;
      const lcTag = transformCaseFunc(currentNode.nodeName);
      while (l3--) {
        const attr = attributes[l3];
        const name = attr.name, namespaceURI = attr.namespaceURI, attrValue = attr.value;
        const lcName = transformCaseFunc(name);
        const initValue = attrValue;
        let value = name === "value" ? initValue : stringTrim(initValue);
        let recreatedNamedProp = false;
        hookEvent.attrName = lcName;
        hookEvent.attrValue = value;
        hookEvent.keepAttr = true;
        hookEvent.forceKeepAttr = void 0;
        _executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
        value = hookEvent.attrValue;
        if (SANITIZE_NAMED_PROPS && (lcName === "id" || lcName === "name") && stringIndexOf(value, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
          _removeAttribute(name, currentNode, attr);
          value = SANITIZE_NAMED_PROPS_PREFIX + value;
          recreatedNamedProp = true;
        }
        if (_isUnsafeAttributeValue(name, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (hookEvent.forceKeepAttr) continue;
        if (!hookEvent.keepAttr) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (SAFE_FOR_TEMPLATES) value = _stripTemplateExpressions(value);
        if (!_isValidAttribute(lcTag, lcName, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        value = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value);
        if (value !== initValue) {
          if (_setAttributeValue(currentNode, name, namespaceURI, value) && recreatedNamedProp) arrayPop(DOMPurify.removed);
        }
      }
      _executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
      _handleHookDetachedNode(currentNode, root);
    };
    const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
      let shadowNode = null;
      const shadowIterator = _createNodeIterator(fragment);
      _executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
      while (shadowNode = shadowIterator.nextNode()) {
        _executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
        _sanitizeElements(shadowNode, fragment);
        _sanitizeAttributes(shadowNode, fragment);
        if (_isDocumentFragment(shadowNode.content)) _sanitizeShadowDOM2(shadowNode.content);
        if (_readNodeType(shadowNode) === NODE_TYPE.element) {
          const innerSr = getShadowRoot(shadowNode);
          if (_isDocumentFragment(innerSr)) {
            _sanitizeAttachedShadowRoots(innerSr);
            _sanitizeShadowDOM2(innerSr);
          }
        }
      }
      if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(fragment);
      _executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
    };
    const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots2(root) {
      const stack = [{
        node: root,
        shadow: null
      }];
      while (stack.length > 0) {
        const item = stack.pop();
        if (item.shadow) {
          _sanitizeShadowDOM2(item.shadow);
          continue;
        }
        const node = item.node;
        const isElement = _readNodeType(node) === NODE_TYPE.element;
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i2 = childNodes.length - 1; i2 >= 0; --i2) stack.push({
          node: childNodes[i2],
          shadow: null
        });
        if (isElement) {
          const rootName = getNodeName ? getNodeName(node) : null;
          if (typeof rootName === "string" && transformCaseFunc(rootName) === "template") {
            const content = node.content;
            if (_isDocumentFragment(content)) stack.push({
              node: content,
              shadow: null
            });
          }
        }
        if (isElement) {
          const sr = getShadowRoot(node);
          if (_isDocumentFragment(sr)) stack.push({
            node: null,
            shadow: sr
          }, {
            node: sr,
            shadow: null
          });
        }
      }
    };
    DOMPurify.sanitize = function(dirty) {
      let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      let body = null;
      let importedNode = null;
      let currentNode = null;
      let returnNode = null;
      IS_EMPTY_INPUT = !dirty;
      if (IS_EMPTY_INPUT) dirty = "<!-->";
      if (typeof dirty !== "string" && !_isNode(dirty)) {
        dirty = stringifyValue(dirty);
        if (typeof dirty !== "string") throw typeErrorCreate("dirty is not a string, aborting");
      }
      if (!DOMPurify.isSupported) return dirty;
      if (SET_CONFIG) {
        ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
        ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
      } else _parseConfig(cfg);
      if (hooks.uponSanitizeElement.length > 0 || hooks.uponSanitizeAttribute.length > 0) ALLOWED_TAGS = clone(ALLOWED_TAGS);
      if (hooks.uponSanitizeAttribute.length > 0) ALLOWED_ATTR = clone(ALLOWED_ATTR);
      DOMPurify.removed = [];
      const inPlace = IN_PLACE && typeof dirty !== "string" && _isNode(dirty);
      let inPlaceNodes = [];
      const outerVisited = IN_PLACE_VISITED;
      if (inPlace) {
        _neutralizePatchLinkage(dirty);
        const nn = _readNodeName(dirty);
        if (typeof nn === "string") {
          const tagName = transformCaseFunc(nn);
          if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
            _neutralizeRoot(dirty);
            throw typeErrorCreate("root node is forbidden and cannot be sanitized in-place");
          }
        }
        if (_isClobbered(dirty)) {
          _neutralizeRoot(dirty);
          throw typeErrorCreate("root node is clobbered and cannot be sanitized in-place");
        }
        inPlaceNodes = _collectLiveNodes(dirty);
        IN_PLACE_VISITED = setCreate();
      } else if (_isNode(dirty)) {
        body = _initDocument("<!---->");
        importedNode = body.ownerDocument.importNode(dirty, true);
        if (importedNode.nodeType === NODE_TYPE.element && importedNode.nodeName === "BODY") body = importedNode;
        else if (importedNode.nodeName === "HTML") body = importedNode;
        else body.appendChild(importedNode);
        _sanitizeAttachedShadowRoots(body);
      } else {
        if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && dirty.indexOf("<") === -1) return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(dirty) : dirty;
        body = _initDocument(dirty);
        if (!body) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : "";
      }
      if (body && FORCE_BODY) _forceRemove(body.firstChild);
      const walkRoot = inPlace ? dirty : body;
      try {
        if (inPlace) _sanitizeAttachedShadowRoots(dirty);
        const nodeIterator = _createNodeIterator(walkRoot);
        while (currentNode = nodeIterator.nextNode()) {
          _sanitizeElements(currentNode, walkRoot);
          _sanitizeAttributes(currentNode, walkRoot);
          if (_isDocumentFragment(currentNode.content)) _sanitizeShadowDOM2(currentNode.content);
        }
        if (inPlace) _sanitizeUnvisitedNodes(dirty, inPlaceNodes);
      } catch (error) {
        if (inPlace) {
          _neutralizeRoot(dirty);
          _neutralizeDiscarded(dirty, inPlaceNodes);
        }
        throw error;
      } finally {
        IN_PLACE_VISITED = outerVisited;
      }
      if (inPlace) {
        if (_neutralizeDiscarded(dirty, inPlaceNodes)) throw typeErrorCreate("a node selected for removal could not be safely returned; refusing to sanitize in place");
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(dirty);
        return dirty;
      }
      if (RETURN_DOM) {
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(body);
        if (RETURN_DOM_FRAGMENT) {
          returnNode = createDocumentFragment.call(body.ownerDocument);
          while (body.firstChild) returnNode.appendChild(body.firstChild);
        } else returnNode = body;
        if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) returnNode = importNode.call(originalDocument, returnNode, true);
        return returnNode;
      }
      let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
      if (WHOLE_DOCUMENT && ALLOWED_TAGS["!doctype"] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) serializedHTML = "<!DOCTYPE " + body.ownerDocument.doctype.name + ">\n" + serializedHTML;
      if (SAFE_FOR_TEMPLATES) serializedHTML = _stripTemplateExpressions(serializedHTML);
      return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(serializedHTML) : serializedHTML;
    };
    DOMPurify.setConfig = function() {
      let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      _parseConfig(cfg);
      SET_CONFIG = true;
      SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
      SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
    };
    DOMPurify.clearConfig = function() {
      CONFIG = null;
      SET_CONFIG = false;
      SET_CONFIG_ALLOWED_TAGS = null;
      SET_CONFIG_ALLOWED_ATTR = null;
      trustedTypesPolicy = defaultTrustedTypesPolicy;
      emptyHTML = "";
    };
    DOMPurify.isValidAttribute = function(tag, attr, value) {
      if (!CONFIG) _parseConfig({});
      const lcTag = transformCaseFunc(tag);
      const lcName = transformCaseFunc(attr);
      if (typeof value === "string" && (_isUnsafeAttributeValue(attr, value) || !ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value))) return false;
      return _isValidAttribute(lcTag, lcName, value);
    };
    DOMPurify.addHook = function(entryPoint, hookFunction) {
      if (typeof hookFunction !== "function") return;
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      arrayPush(hooks[entryPoint], hookFunction);
    };
    DOMPurify.removeHook = function(entryPoint, hookFunction) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      if (hookFunction !== void 0) {
        const index = arrayLastIndexOf(hooks[entryPoint], hookFunction);
        return index === -1 ? void 0 : arraySplice(hooks[entryPoint], index, 1)[0];
      }
      return arrayPop(hooks[entryPoint]);
    };
    DOMPurify.removeHooks = function(entryPoint) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      hooks[entryPoint] = [];
    };
    DOMPurify.removeAllHooks = function() {
      hooks = _createHooksMap();
    };
    return DOMPurify;
  }
  var purify_default = createDOMPurify();

  // src/web/device-startup.js
  var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function resetToApplication(transport, delay = wait) {
    await transport.setDTR(false);
    try {
      await transport.setRTS(true);
      await delay(200);
    } finally {
      await transport.setRTS(false);
      await transport.setDTR(false);
    }
    await delay(200);
  }
  function startupEvidence(text2, identity) {
    const clean2 = text2.replace(/\x1b\[[0-9;]*m/g, "");
    const fatal = clean2.match(/[^\r\n]*(?:Guru Meditation|panic'ed|abort\(\) was called|invalid header|No bootable app partitions|Failed to load app)[^\r\n]*/i);
    if (fatal) return { started: false, failed: true, message: fatal[0].slice(0, 240) };
    const projects = [...clean2.matchAll(/Project name:\s*([\w.-]+)/g)], versions2 = [...clean2.matchAll(/App version:\s*([^\s]+)/g)];
    const project = projects.at(-1)?.[1], version = versions2.at(-1)?.[1];
    return { started: project === identity.project && version === identity.version && /main_task: Calling app_main\(\)/.test(clean2), failed: false, project, version };
  }
  function redactStartupLine(line) {
    if (/ssid|password|token|secret|credential|authorization/i.test(line)) return "[sensitive startup line redacted]";
    return line.replace(/https?:\/\/\S+/g, "[URL redacted]");
  }
  async function restartAndObserve({ transport, identity, log = () => {
  }, timeoutMs = 1e4, reset = resetToApplication, delay = wait }) {
    const canRead = typeof transport.peek === "function" && typeof transport.flushInput === "function";
    if (canRead) transport.flushInput();
    await reset(transport);
    if (!canRead) return { resetSent: true, started: false, failed: false, message: "The restart pulse was sent, but the startup log could not be read. Power-cycle the badge if its screen stays black." };
    const deadline = Date.now() + timeoutMs, decoder = new TextDecoder();
    let text2 = "", pending = "";
    while (Date.now() < deadline) {
      const bytes = transport.peek();
      transport.flushInput();
      if (bytes.length) {
        const chunk = decoder.decode(bytes, { stream: true });
        text2 = (text2 + chunk).slice(-24e3);
        pending += chunk;
        const lines = pending.split(/\r?\n/);
        pending = lines.pop();
        for (const line of lines) log(redactStartupLine(line) + "\n");
        const result = startupEvidence(text2, identity);
        if (result.started || result.failed) return { ...result, resetSent: true };
      }
      await delay(Math.min(50, Math.max(1, deadline - Date.now())));
    }
    return { resetSent: true, started: false, failed: false, message: "Startup was not observed. Disconnect and power-cycle the badge, then check its screen." };
  }
  function needsDownloadMode(message = "") {
    return /Failed to connect with the device|Wrong boot mode detected|serial TX path seems to be down/i.test(message);
  }

  // node_modules/esptool-js/lib/types/error.js
  var ESPError = class extends Error {
    constructor(message) {
      super(message);
      this.name = new.target.name;
      Object.setPrototypeOf(this, new.target.prototype);
    }
  };
  var UnsupportedCommandError = class extends ESPError {
    constructor(message = "unsupported command error") {
      super(message);
    }
  };
  var UnexpectedChipIdError = class extends ESPError {
    constructor(chipId) {
      super(`Unexpected chip ID value ${chipId}. Failed to autodetect chip type.`);
    }
  };
  var UnexpectedChipMagicError = class extends ESPError {
    constructor(chipMagicValue) {
      super(`Unexpected CHIP magic value 0x${chipMagicValue.toString(16)}. Failed to autodetect chip type.`);
    }
  };
  var MissingChipIdError = class extends ESPError {
    constructor(message = "Security info command does not contain chip ID. This is expected for ESP32-S2 which doesn't support chip ID in security info.") {
      super(message);
    }
  };

  // node_modules/pako/dist/pako.esm.mjs
  var Z_FIXED$1 = 4;
  var Z_BINARY = 0;
  var Z_TEXT = 1;
  var Z_UNKNOWN$1 = 2;
  function zero$1(buf) {
    let len = buf.length;
    while (--len >= 0) {
      buf[len] = 0;
    }
  }
  var STORED_BLOCK = 0;
  var STATIC_TREES = 1;
  var DYN_TREES = 2;
  var MIN_MATCH$1 = 3;
  var MAX_MATCH$1 = 258;
  var LENGTH_CODES$1 = 29;
  var LITERALS$1 = 256;
  var L_CODES$1 = LITERALS$1 + 1 + LENGTH_CODES$1;
  var D_CODES$1 = 30;
  var BL_CODES$1 = 19;
  var HEAP_SIZE$1 = 2 * L_CODES$1 + 1;
  var MAX_BITS$1 = 15;
  var Buf_size = 16;
  var MAX_BL_BITS = 7;
  var END_BLOCK = 256;
  var REP_3_6 = 16;
  var REPZ_3_10 = 17;
  var REPZ_11_138 = 18;
  var extra_lbits = (
    /* extra bits for each length code */
    new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0])
  );
  var extra_dbits = (
    /* extra bits for each distance code */
    new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13])
  );
  var extra_blbits = (
    /* extra bits for each bit length code */
    new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7])
  );
  var bl_order = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var DIST_CODE_LEN = 512;
  var static_ltree = new Array((L_CODES$1 + 2) * 2);
  zero$1(static_ltree);
  var static_dtree = new Array(D_CODES$1 * 2);
  zero$1(static_dtree);
  var _dist_code = new Array(DIST_CODE_LEN);
  zero$1(_dist_code);
  var _length_code = new Array(MAX_MATCH$1 - MIN_MATCH$1 + 1);
  zero$1(_length_code);
  var base_length = new Array(LENGTH_CODES$1);
  zero$1(base_length);
  var base_dist = new Array(D_CODES$1);
  zero$1(base_dist);
  function StaticTreeDesc(static_tree, extra_bits, extra_base, elems, max_length) {
    this.static_tree = static_tree;
    this.extra_bits = extra_bits;
    this.extra_base = extra_base;
    this.elems = elems;
    this.max_length = max_length;
    this.has_stree = static_tree && static_tree.length;
  }
  var static_l_desc;
  var static_d_desc;
  var static_bl_desc;
  function TreeDesc(dyn_tree, stat_desc) {
    this.dyn_tree = dyn_tree;
    this.max_code = 0;
    this.stat_desc = stat_desc;
  }
  var d_code = (dist) => {
    return dist < 256 ? _dist_code[dist] : _dist_code[256 + (dist >>> 7)];
  };
  var put_short = (s, w2) => {
    s.pending_buf[s.pending++] = w2 & 255;
    s.pending_buf[s.pending++] = w2 >>> 8 & 255;
  };
  var send_bits = (s, value, length) => {
    if (s.bi_valid > Buf_size - length) {
      s.bi_buf |= value << s.bi_valid & 65535;
      put_short(s, s.bi_buf);
      s.bi_buf = value >> Buf_size - s.bi_valid;
      s.bi_valid += length - Buf_size;
    } else {
      s.bi_buf |= value << s.bi_valid & 65535;
      s.bi_valid += length;
    }
  };
  var send_code = (s, c2, tree) => {
    send_bits(
      s,
      tree[c2 * 2],
      tree[c2 * 2 + 1]
      /*.Len*/
    );
  };
  var bi_reverse = (code, len) => {
    let res = 0;
    do {
      res |= code & 1;
      code >>>= 1;
      res <<= 1;
    } while (--len > 0);
    return res >>> 1;
  };
  var bi_flush = (s) => {
    if (s.bi_valid === 16) {
      put_short(s, s.bi_buf);
      s.bi_buf = 0;
      s.bi_valid = 0;
    } else if (s.bi_valid >= 8) {
      s.pending_buf[s.pending++] = s.bi_buf & 255;
      s.bi_buf >>= 8;
      s.bi_valid -= 8;
    }
  };
  var gen_bitlen = (s, desc) => {
    const tree = desc.dyn_tree;
    const max_code = desc.max_code;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const extra = desc.stat_desc.extra_bits;
    const base = desc.stat_desc.extra_base;
    const max_length = desc.stat_desc.max_length;
    let h3;
    let n, m;
    let bits;
    let xbits;
    let f2;
    let overflow = 0;
    for (bits = 0; bits <= MAX_BITS$1; bits++) {
      s.bl_count[bits] = 0;
    }
    tree[s.heap[s.heap_max] * 2 + 1] = 0;
    for (h3 = s.heap_max + 1; h3 < HEAP_SIZE$1; h3++) {
      n = s.heap[h3];
      bits = tree[tree[n * 2 + 1] * 2 + 1] + 1;
      if (bits > max_length) {
        bits = max_length;
        overflow++;
      }
      tree[n * 2 + 1] = bits;
      if (n > max_code) {
        continue;
      }
      s.bl_count[bits]++;
      xbits = 0;
      if (n >= base) {
        xbits = extra[n - base];
      }
      f2 = tree[n * 2];
      s.opt_len += f2 * (bits + xbits);
      if (has_stree) {
        s.static_len += f2 * (stree[n * 2 + 1] + xbits);
      }
    }
    if (overflow === 0) {
      return;
    }
    do {
      bits = max_length - 1;
      while (s.bl_count[bits] === 0) {
        bits--;
      }
      s.bl_count[bits]--;
      s.bl_count[bits + 1] += 2;
      s.bl_count[max_length]--;
      overflow -= 2;
    } while (overflow > 0);
    for (bits = max_length; bits !== 0; bits--) {
      n = s.bl_count[bits];
      while (n !== 0) {
        m = s.heap[--h3];
        if (m > max_code) {
          continue;
        }
        if (tree[m * 2 + 1] !== bits) {
          s.opt_len += (bits - tree[m * 2 + 1]) * tree[m * 2];
          tree[m * 2 + 1] = bits;
        }
        n--;
      }
    }
  };
  var gen_codes = (tree, max_code, bl_count) => {
    const next_code = new Array(MAX_BITS$1 + 1);
    let code = 0;
    let bits;
    let n;
    for (bits = 1; bits <= MAX_BITS$1; bits++) {
      code = code + bl_count[bits - 1] << 1;
      next_code[bits] = code;
    }
    for (n = 0; n <= max_code; n++) {
      let len = tree[n * 2 + 1];
      if (len === 0) {
        continue;
      }
      tree[n * 2] = bi_reverse(next_code[len]++, len);
    }
  };
  var tr_static_init = () => {
    let n;
    let bits;
    let length;
    let code;
    let dist;
    const bl_count = new Array(MAX_BITS$1 + 1);
    length = 0;
    for (code = 0; code < LENGTH_CODES$1 - 1; code++) {
      base_length[code] = length;
      for (n = 0; n < 1 << extra_lbits[code]; n++) {
        _length_code[length++] = code;
      }
    }
    _length_code[length - 1] = code;
    dist = 0;
    for (code = 0; code < 16; code++) {
      base_dist[code] = dist;
      for (n = 0; n < 1 << extra_dbits[code]; n++) {
        _dist_code[dist++] = code;
      }
    }
    dist >>= 7;
    for (; code < D_CODES$1; code++) {
      base_dist[code] = dist << 7;
      for (n = 0; n < 1 << extra_dbits[code] - 7; n++) {
        _dist_code[256 + dist++] = code;
      }
    }
    for (bits = 0; bits <= MAX_BITS$1; bits++) {
      bl_count[bits] = 0;
    }
    n = 0;
    while (n <= 143) {
      static_ltree[n * 2 + 1] = 8;
      n++;
      bl_count[8]++;
    }
    while (n <= 255) {
      static_ltree[n * 2 + 1] = 9;
      n++;
      bl_count[9]++;
    }
    while (n <= 279) {
      static_ltree[n * 2 + 1] = 7;
      n++;
      bl_count[7]++;
    }
    while (n <= 287) {
      static_ltree[n * 2 + 1] = 8;
      n++;
      bl_count[8]++;
    }
    gen_codes(static_ltree, L_CODES$1 + 1, bl_count);
    for (n = 0; n < D_CODES$1; n++) {
      static_dtree[n * 2 + 1] = 5;
      static_dtree[n * 2] = bi_reverse(n, 5);
    }
    static_l_desc = new StaticTreeDesc(static_ltree, extra_lbits, LITERALS$1 + 1, L_CODES$1, MAX_BITS$1);
    static_d_desc = new StaticTreeDesc(static_dtree, extra_dbits, 0, D_CODES$1, MAX_BITS$1);
    static_bl_desc = new StaticTreeDesc(new Array(0), extra_blbits, 0, BL_CODES$1, MAX_BL_BITS);
  };
  var init_block = (s) => {
    let n;
    for (n = 0; n < L_CODES$1; n++) {
      s.dyn_ltree[n * 2] = 0;
    }
    for (n = 0; n < D_CODES$1; n++) {
      s.dyn_dtree[n * 2] = 0;
    }
    for (n = 0; n < BL_CODES$1; n++) {
      s.bl_tree[n * 2] = 0;
    }
    s.dyn_ltree[END_BLOCK * 2] = 1;
    s.opt_len = s.static_len = 0;
    s.sym_next = s.matches = 0;
  };
  var bi_windup = (s) => {
    if (s.bi_valid > 8) {
      put_short(s, s.bi_buf);
    } else if (s.bi_valid > 0) {
      s.pending_buf[s.pending++] = s.bi_buf;
    }
    s.bi_buf = 0;
    s.bi_valid = 0;
  };
  var smaller = (tree, n, m, depth) => {
    const _n2 = n * 2;
    const _m2 = m * 2;
    return tree[_n2] < tree[_m2] || tree[_n2] === tree[_m2] && depth[n] <= depth[m];
  };
  var pqdownheap = (s, tree, k) => {
    const v = s.heap[k];
    let j2 = k << 1;
    while (j2 <= s.heap_len) {
      if (j2 < s.heap_len && smaller(tree, s.heap[j2 + 1], s.heap[j2], s.depth)) {
        j2++;
      }
      if (smaller(tree, v, s.heap[j2], s.depth)) {
        break;
      }
      s.heap[k] = s.heap[j2];
      k = j2;
      j2 <<= 1;
    }
    s.heap[k] = v;
  };
  var compress_block = (s, ltree, dtree) => {
    let dist;
    let lc;
    let sx = 0;
    let code;
    let extra;
    if (s.sym_next !== 0) {
      do {
        dist = s.pending_buf[s.sym_buf + sx++] & 255;
        dist += (s.pending_buf[s.sym_buf + sx++] & 255) << 8;
        lc = s.pending_buf[s.sym_buf + sx++];
        if (dist === 0) {
          send_code(s, lc, ltree);
        } else {
          code = _length_code[lc];
          send_code(s, code + LITERALS$1 + 1, ltree);
          extra = extra_lbits[code];
          if (extra !== 0) {
            lc -= base_length[code];
            send_bits(s, lc, extra);
          }
          dist--;
          code = d_code(dist);
          send_code(s, code, dtree);
          extra = extra_dbits[code];
          if (extra !== 0) {
            dist -= base_dist[code];
            send_bits(s, dist, extra);
          }
        }
      } while (sx < s.sym_next);
    }
    send_code(s, END_BLOCK, ltree);
  };
  var build_tree = (s, desc) => {
    const tree = desc.dyn_tree;
    const stree = desc.stat_desc.static_tree;
    const has_stree = desc.stat_desc.has_stree;
    const elems = desc.stat_desc.elems;
    let n, m;
    let max_code = -1;
    let node;
    s.heap_len = 0;
    s.heap_max = HEAP_SIZE$1;
    for (n = 0; n < elems; n++) {
      if (tree[n * 2] !== 0) {
        s.heap[++s.heap_len] = max_code = n;
        s.depth[n] = 0;
      } else {
        tree[n * 2 + 1] = 0;
      }
    }
    while (s.heap_len < 2) {
      node = s.heap[++s.heap_len] = max_code < 2 ? ++max_code : 0;
      tree[node * 2] = 1;
      s.depth[node] = 0;
      s.opt_len--;
      if (has_stree) {
        s.static_len -= stree[node * 2 + 1];
      }
    }
    desc.max_code = max_code;
    for (n = s.heap_len >> 1; n >= 1; n--) {
      pqdownheap(s, tree, n);
    }
    node = elems;
    do {
      n = s.heap[
        1
        /*SMALLEST*/
      ];
      s.heap[
        1
        /*SMALLEST*/
      ] = s.heap[s.heap_len--];
      pqdownheap(
        s,
        tree,
        1
        /*SMALLEST*/
      );
      m = s.heap[
        1
        /*SMALLEST*/
      ];
      s.heap[--s.heap_max] = n;
      s.heap[--s.heap_max] = m;
      tree[node * 2] = tree[n * 2] + tree[m * 2];
      s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1;
      tree[n * 2 + 1] = tree[m * 2 + 1] = node;
      s.heap[
        1
        /*SMALLEST*/
      ] = node++;
      pqdownheap(
        s,
        tree,
        1
        /*SMALLEST*/
      );
    } while (s.heap_len >= 2);
    s.heap[--s.heap_max] = s.heap[
      1
      /*SMALLEST*/
    ];
    gen_bitlen(s, desc);
    gen_codes(tree, max_code, s.bl_count);
  };
  var scan_tree = (s, tree, max_code) => {
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[0 * 2 + 1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    }
    tree[(max_code + 1) * 2 + 1] = 65535;
    for (n = 0; n <= max_code; n++) {
      curlen = nextlen;
      nextlen = tree[(n + 1) * 2 + 1];
      if (++count < max_count && curlen === nextlen) {
        continue;
      } else if (count < min_count) {
        s.bl_tree[curlen * 2] += count;
      } else if (curlen !== 0) {
        if (curlen !== prevlen) {
          s.bl_tree[curlen * 2]++;
        }
        s.bl_tree[REP_3_6 * 2]++;
      } else if (count <= 10) {
        s.bl_tree[REPZ_3_10 * 2]++;
      } else {
        s.bl_tree[REPZ_11_138 * 2]++;
      }
      count = 0;
      prevlen = curlen;
      if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
      } else if (curlen === nextlen) {
        max_count = 6;
        min_count = 3;
      } else {
        max_count = 7;
        min_count = 4;
      }
    }
  };
  var send_tree = (s, tree, max_code) => {
    let n;
    let prevlen = -1;
    let curlen;
    let nextlen = tree[0 * 2 + 1];
    let count = 0;
    let max_count = 7;
    let min_count = 4;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    }
    for (n = 0; n <= max_code; n++) {
      curlen = nextlen;
      nextlen = tree[(n + 1) * 2 + 1];
      if (++count < max_count && curlen === nextlen) {
        continue;
      } else if (count < min_count) {
        do {
          send_code(s, curlen, s.bl_tree);
        } while (--count !== 0);
      } else if (curlen !== 0) {
        if (curlen !== prevlen) {
          send_code(s, curlen, s.bl_tree);
          count--;
        }
        send_code(s, REP_3_6, s.bl_tree);
        send_bits(s, count - 3, 2);
      } else if (count <= 10) {
        send_code(s, REPZ_3_10, s.bl_tree);
        send_bits(s, count - 3, 3);
      } else {
        send_code(s, REPZ_11_138, s.bl_tree);
        send_bits(s, count - 11, 7);
      }
      count = 0;
      prevlen = curlen;
      if (nextlen === 0) {
        max_count = 138;
        min_count = 3;
      } else if (curlen === nextlen) {
        max_count = 6;
        min_count = 3;
      } else {
        max_count = 7;
        min_count = 4;
      }
    }
  };
  var build_bl_tree = (s) => {
    let max_blindex;
    scan_tree(s, s.dyn_ltree, s.l_desc.max_code);
    scan_tree(s, s.dyn_dtree, s.d_desc.max_code);
    build_tree(s, s.bl_desc);
    for (max_blindex = BL_CODES$1 - 1; max_blindex >= 3; max_blindex--) {
      if (s.bl_tree[bl_order[max_blindex] * 2 + 1] !== 0) {
        break;
      }
    }
    s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4;
    return max_blindex;
  };
  var send_all_trees = (s, lcodes, dcodes, blcodes) => {
    let rank2;
    send_bits(s, lcodes - 257, 5);
    send_bits(s, dcodes - 1, 5);
    send_bits(s, blcodes - 4, 4);
    for (rank2 = 0; rank2 < blcodes; rank2++) {
      send_bits(s, s.bl_tree[bl_order[rank2] * 2 + 1], 3);
    }
    send_tree(s, s.dyn_ltree, lcodes - 1);
    send_tree(s, s.dyn_dtree, dcodes - 1);
  };
  var detect_data_type = (s) => {
    let block_mask = 4093624447;
    let n;
    for (n = 0; n <= 31; n++, block_mask >>>= 1) {
      if (block_mask & 1 && s.dyn_ltree[n * 2] !== 0) {
        return Z_BINARY;
      }
    }
    if (s.dyn_ltree[9 * 2] !== 0 || s.dyn_ltree[10 * 2] !== 0 || s.dyn_ltree[13 * 2] !== 0) {
      return Z_TEXT;
    }
    for (n = 32; n < LITERALS$1; n++) {
      if (s.dyn_ltree[n * 2] !== 0) {
        return Z_TEXT;
      }
    }
    return Z_BINARY;
  };
  var static_init_done = false;
  var _tr_init$1 = (s) => {
    if (!static_init_done) {
      tr_static_init();
      static_init_done = true;
    }
    s.l_desc = new TreeDesc(s.dyn_ltree, static_l_desc);
    s.d_desc = new TreeDesc(s.dyn_dtree, static_d_desc);
    s.bl_desc = new TreeDesc(s.bl_tree, static_bl_desc);
    s.bi_buf = 0;
    s.bi_valid = 0;
    init_block(s);
  };
  var _tr_stored_block$1 = (s, buf, stored_len, last) => {
    send_bits(s, (STORED_BLOCK << 1) + (last ? 1 : 0), 3);
    bi_windup(s);
    put_short(s, stored_len);
    put_short(s, ~stored_len);
    if (stored_len) {
      s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
    }
    s.pending += stored_len;
  };
  var _tr_align$1 = (s) => {
    send_bits(s, STATIC_TREES << 1, 3);
    send_code(s, END_BLOCK, static_ltree);
    bi_flush(s);
  };
  var _tr_flush_block$1 = (s, buf, stored_len, last) => {
    let opt_lenb, static_lenb;
    let max_blindex = 0;
    if (s.level > 0) {
      if (s.strm.data_type === Z_UNKNOWN$1) {
        s.strm.data_type = detect_data_type(s);
      }
      build_tree(s, s.l_desc);
      build_tree(s, s.d_desc);
      max_blindex = build_bl_tree(s);
      opt_lenb = s.opt_len + 3 + 7 >>> 3;
      static_lenb = s.static_len + 3 + 7 >>> 3;
      if (static_lenb <= opt_lenb) {
        opt_lenb = static_lenb;
      }
    } else {
      opt_lenb = static_lenb = stored_len + 5;
    }
    if (stored_len + 4 <= opt_lenb && buf !== -1) {
      _tr_stored_block$1(s, buf, stored_len, last);
    } else if (s.strategy === Z_FIXED$1 || static_lenb === opt_lenb) {
      send_bits(s, (STATIC_TREES << 1) + (last ? 1 : 0), 3);
      compress_block(s, static_ltree, static_dtree);
    } else {
      send_bits(s, (DYN_TREES << 1) + (last ? 1 : 0), 3);
      send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1);
      compress_block(s, s.dyn_ltree, s.dyn_dtree);
    }
    init_block(s);
    if (last) {
      bi_windup(s);
    }
  };
  var _tr_tally$1 = (s, dist, lc) => {
    s.pending_buf[s.sym_buf + s.sym_next++] = dist;
    s.pending_buf[s.sym_buf + s.sym_next++] = dist >> 8;
    s.pending_buf[s.sym_buf + s.sym_next++] = lc;
    if (dist === 0) {
      s.dyn_ltree[lc * 2]++;
    } else {
      s.matches++;
      dist--;
      s.dyn_ltree[(_length_code[lc] + LITERALS$1 + 1) * 2]++;
      s.dyn_dtree[d_code(dist) * 2]++;
    }
    return s.sym_next === s.sym_end;
  };
  var _tr_init_1 = _tr_init$1;
  var _tr_stored_block_1 = _tr_stored_block$1;
  var _tr_flush_block_1 = _tr_flush_block$1;
  var _tr_tally_1 = _tr_tally$1;
  var _tr_align_1 = _tr_align$1;
  var trees = {
    _tr_init: _tr_init_1,
    _tr_stored_block: _tr_stored_block_1,
    _tr_flush_block: _tr_flush_block_1,
    _tr_tally: _tr_tally_1,
    _tr_align: _tr_align_1
  };
  var adler32 = (adler, buf, len, pos) => {
    let s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
    while (len !== 0) {
      n = len > 2e3 ? 2e3 : len;
      len -= n;
      do {
        s1 = s1 + buf[pos++] | 0;
        s2 = s2 + s1 | 0;
      } while (--n);
      s1 %= 65521;
      s2 %= 65521;
    }
    return s1 | s2 << 16 | 0;
  };
  var adler32_1 = adler32;
  var makeTable = () => {
    let c2, table = [];
    for (var n = 0; n < 256; n++) {
      c2 = n;
      for (var k = 0; k < 8; k++) {
        c2 = c2 & 1 ? 3988292384 ^ c2 >>> 1 : c2 >>> 1;
      }
      table[n] = c2;
    }
    return table;
  };
  var crcTable = new Uint32Array(makeTable());
  var crc322 = (crc, buf, len, pos) => {
    const t = crcTable;
    const end = pos + len;
    crc ^= -1;
    for (let i2 = pos; i2 < end; i2++) {
      crc = crc >>> 8 ^ t[(crc ^ buf[i2]) & 255];
    }
    return crc ^ -1;
  };
  var crc32_1 = crc322;
  var messages = {
    2: "need dictionary",
    /* Z_NEED_DICT       2  */
    1: "stream end",
    /* Z_STREAM_END      1  */
    0: "",
    /* Z_OK              0  */
    "-1": "file error",
    /* Z_ERRNO         (-1) */
    "-2": "stream error",
    /* Z_STREAM_ERROR  (-2) */
    "-3": "data error",
    /* Z_DATA_ERROR    (-3) */
    "-4": "insufficient memory",
    /* Z_MEM_ERROR     (-4) */
    "-5": "buffer error",
    /* Z_BUF_ERROR     (-5) */
    "-6": "incompatible version"
    /* Z_VERSION_ERROR (-6) */
  };
  var constants$2 = {
    /* Allowed flush values; see deflate() and inflate() below for details */
    Z_NO_FLUSH: 0,
    Z_PARTIAL_FLUSH: 1,
    Z_SYNC_FLUSH: 2,
    Z_FULL_FLUSH: 3,
    Z_FINISH: 4,
    Z_BLOCK: 5,
    Z_TREES: 6,
    /* Return codes for the compression/decompression functions. Negative values
    * are errors, positive values are used for special but normal events.
    */
    Z_OK: 0,
    Z_STREAM_END: 1,
    Z_NEED_DICT: 2,
    Z_ERRNO: -1,
    Z_STREAM_ERROR: -2,
    Z_DATA_ERROR: -3,
    Z_MEM_ERROR: -4,
    Z_BUF_ERROR: -5,
    //Z_VERSION_ERROR: -6,
    /* compression levels */
    Z_NO_COMPRESSION: 0,
    Z_BEST_SPEED: 1,
    Z_BEST_COMPRESSION: 9,
    Z_DEFAULT_COMPRESSION: -1,
    Z_FILTERED: 1,
    Z_HUFFMAN_ONLY: 2,
    Z_RLE: 3,
    Z_FIXED: 4,
    Z_DEFAULT_STRATEGY: 0,
    /* Possible values of the data_type field (though see inflate()) */
    Z_BINARY: 0,
    Z_TEXT: 1,
    //Z_ASCII:                1, // = Z_TEXT (deprecated)
    Z_UNKNOWN: 2,
    /* The deflate compression method */
    Z_DEFLATED: 8
    //Z_NULL:                 null // Use -1 or null inline, depending on var type
  };
  var { _tr_init, _tr_stored_block, _tr_flush_block, _tr_tally, _tr_align } = trees;
  var {
    Z_NO_FLUSH: Z_NO_FLUSH$2,
    Z_PARTIAL_FLUSH,
    Z_FULL_FLUSH: Z_FULL_FLUSH$1,
    Z_FINISH: Z_FINISH$3,
    Z_BLOCK: Z_BLOCK$1,
    Z_OK: Z_OK$3,
    Z_STREAM_END: Z_STREAM_END$3,
    Z_STREAM_ERROR: Z_STREAM_ERROR$2,
    Z_DATA_ERROR: Z_DATA_ERROR$2,
    Z_BUF_ERROR: Z_BUF_ERROR$2,
    Z_DEFAULT_COMPRESSION: Z_DEFAULT_COMPRESSION$1,
    Z_FILTERED,
    Z_HUFFMAN_ONLY,
    Z_RLE,
    Z_FIXED,
    Z_DEFAULT_STRATEGY: Z_DEFAULT_STRATEGY$1,
    Z_UNKNOWN,
    Z_DEFLATED: Z_DEFLATED$2
  } = constants$2;
  var MAX_MEM_LEVEL = 9;
  var MAX_WBITS$1 = 15;
  var DEF_MEM_LEVEL = 8;
  var LENGTH_CODES = 29;
  var LITERALS = 256;
  var L_CODES = LITERALS + 1 + LENGTH_CODES;
  var D_CODES = 30;
  var BL_CODES = 19;
  var HEAP_SIZE = 2 * L_CODES + 1;
  var MAX_BITS = 15;
  var MIN_MATCH = 3;
  var MAX_MATCH = 258;
  var MIN_LOOKAHEAD = MAX_MATCH + MIN_MATCH + 1;
  var PRESET_DICT = 32;
  var INIT_STATE = 42;
  var GZIP_STATE = 57;
  var EXTRA_STATE = 69;
  var NAME_STATE = 73;
  var COMMENT_STATE = 91;
  var HCRC_STATE = 103;
  var BUSY_STATE = 113;
  var FINISH_STATE = 666;
  var BS_NEED_MORE = 1;
  var BS_BLOCK_DONE = 2;
  var BS_FINISH_STARTED = 3;
  var BS_FINISH_DONE = 4;
  var OS_CODE = 3;
  var err = (strm, errorCode) => {
    strm.msg = messages[errorCode];
    return errorCode;
  };
  var rank = (f2) => {
    return f2 * 2 - (f2 > 4 ? 9 : 0);
  };
  var zero = (buf) => {
    let len = buf.length;
    while (--len >= 0) {
      buf[len] = 0;
    }
  };
  var slide_hash = (s) => {
    let n, m;
    let p;
    let wsize = s.w_size;
    n = s.hash_size;
    p = n;
    do {
      m = s.head[--p];
      s.head[p] = m >= wsize ? m - wsize : 0;
    } while (--n);
    n = wsize;
    p = n;
    do {
      m = s.prev[--p];
      s.prev[p] = m >= wsize ? m - wsize : 0;
    } while (--n);
  };
  var HASH = (s, prev, data) => (prev << s.hash_shift ^ data) & s.hash_mask;
  var INSERT_STRING = (s, str) => {
    let h3;
    if (s.legacy_hash) {
      h3 = s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
    } else {
      const w2 = s.window;
      const value = w2[str] | w2[str + 1] << 8 | w2[str + 2] << 16 | w2[str + 3] << 24;
      h3 = s.ins_h = Math.imul(value, 66521) + 66521 >>> 16 & s.hash_mask;
    }
    const hash_head = s.prev[str & s.w_mask] = s.head[h3];
    s.head[h3] = str;
    return hash_head;
  };
  var flush_pending = (strm) => {
    const s = strm.state;
    let len = s.pending;
    if (len > strm.avail_out) {
      len = strm.avail_out;
    }
    if (len === 0) {
      return;
    }
    strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out);
    strm.next_out += len;
    s.pending_out += len;
    strm.total_out += len;
    strm.avail_out -= len;
    s.pending -= len;
    if (s.pending === 0) {
      s.pending_out = 0;
    }
  };
  var flush_block_only = (s, last) => {
    _tr_flush_block(s, s.block_start >= 0 ? s.block_start : -1, s.strstart - s.block_start, last);
    s.block_start = s.strstart;
    flush_pending(s.strm);
  };
  var put_byte = (s, b2) => {
    s.pending_buf[s.pending++] = b2;
  };
  var putShortMSB = (s, b2) => {
    s.pending_buf[s.pending++] = b2 >>> 8 & 255;
    s.pending_buf[s.pending++] = b2 & 255;
  };
  var read_buf = (strm, buf, start, size2) => {
    let len = strm.avail_in;
    if (len > size2) {
      len = size2;
    }
    if (len === 0) {
      return 0;
    }
    strm.avail_in -= len;
    buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start);
    if (strm.state.wrap === 1) {
      strm.adler = adler32_1(strm.adler, buf, len, start);
    } else if (strm.state.wrap === 2) {
      strm.adler = crc32_1(strm.adler, buf, len, start);
    }
    strm.next_in += len;
    strm.total_in += len;
    return len;
  };
  var longest_match = (s, cur_match) => {
    let chain_length = s.max_chain_length;
    let scan = s.strstart;
    let match;
    let len;
    let best_len = s.prev_length;
    let nice_match = s.nice_match;
    const limit = s.strstart > s.w_size - MIN_LOOKAHEAD ? s.strstart - (s.w_size - MIN_LOOKAHEAD) : 0;
    const _win = s.window;
    const wmask = s.w_mask;
    const prev = s.prev;
    const strend = s.strstart + MAX_MATCH;
    let scan_end1 = _win[scan + best_len - 1];
    let scan_end = _win[scan + best_len];
    if (s.prev_length >= s.good_match) {
      chain_length >>= 2;
    }
    if (nice_match > s.lookahead) {
      nice_match = s.lookahead;
    }
    do {
      match = cur_match;
      if (_win[match + best_len] !== scan_end || _win[match + best_len - 1] !== scan_end1 || _win[match] !== _win[scan] || _win[++match] !== _win[scan + 1]) {
        continue;
      }
      scan += 2;
      match++;
      do {
      } while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && scan < strend);
      len = MAX_MATCH - (strend - scan);
      scan = strend - MAX_MATCH;
      if (len > best_len) {
        s.match_start = cur_match;
        best_len = len;
        if (len >= nice_match) {
          break;
        }
        scan_end1 = _win[scan + best_len - 1];
        scan_end = _win[scan + best_len];
      }
    } while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);
    if (best_len <= s.lookahead) {
      return best_len;
    }
    return s.lookahead;
  };
  var fill_window = (s) => {
    const _w_size = s.w_size;
    let n, more, str;
    do {
      more = s.window_size - s.lookahead - s.strstart;
      if (s.strstart >= _w_size + (_w_size - MIN_LOOKAHEAD)) {
        s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0);
        s.match_start -= _w_size;
        s.strstart -= _w_size;
        s.block_start -= _w_size;
        if (s.insert > s.strstart) {
          s.insert = s.strstart;
        }
        slide_hash(s);
        more += _w_size;
      }
      if (s.strm.avail_in === 0) {
        break;
      }
      n = read_buf(s.strm, s.window, s.strstart + s.lookahead, more);
      s.lookahead += n;
      if (!s.legacy_hash) {
        if (s.lookahead + s.insert > MIN_MATCH) {
          str = s.strstart - s.insert;
          while (s.insert) {
            INSERT_STRING(s, str);
            str++;
            s.insert--;
            if (s.lookahead + s.insert <= MIN_MATCH) {
              break;
            }
          }
        }
      } else if (s.lookahead + s.insert >= MIN_MATCH) {
        str = s.strstart - s.insert;
        s.ins_h = s.window[str];
        s.ins_h = HASH(s, s.ins_h, s.window[str + 1]);
        while (s.insert) {
          INSERT_STRING(s, str);
          str++;
          s.insert--;
          if (s.lookahead + s.insert < MIN_MATCH) {
            break;
          }
        }
      }
    } while (s.lookahead < MIN_LOOKAHEAD && s.strm.avail_in !== 0);
  };
  var deflate_stored = (s, flush) => {
    let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5;
    let len, left, have, last = 0;
    let used = s.strm.avail_in;
    do {
      len = 65535;
      have = s.bi_valid + 42 >> 3;
      if (s.strm.avail_out < have) {
        break;
      }
      have = s.strm.avail_out - have;
      left = s.strstart - s.block_start;
      if (len > left + s.strm.avail_in) {
        len = left + s.strm.avail_in;
      }
      if (len > have) {
        len = have;
      }
      if (len < min_block && (len === 0 && flush !== Z_FINISH$3 || flush === Z_NO_FLUSH$2 || len !== left + s.strm.avail_in)) {
        break;
      }
      last = flush === Z_FINISH$3 && len === left + s.strm.avail_in ? 1 : 0;
      _tr_stored_block(s, 0, 0, last);
      s.pending_buf[s.pending - 4] = len;
      s.pending_buf[s.pending - 3] = len >> 8;
      s.pending_buf[s.pending - 2] = ~len;
      s.pending_buf[s.pending - 1] = ~len >> 8;
      flush_pending(s.strm);
      if (left) {
        if (left > len) {
          left = len;
        }
        s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out);
        s.strm.next_out += left;
        s.strm.avail_out -= left;
        s.strm.total_out += left;
        s.block_start += left;
        len -= left;
      }
      if (len) {
        read_buf(s.strm, s.strm.output, s.strm.next_out, len);
        s.strm.next_out += len;
        s.strm.avail_out -= len;
        s.strm.total_out += len;
      }
    } while (last === 0);
    used -= s.strm.avail_in;
    if (used) {
      if (used >= s.w_size) {
        s.matches = 2;
        s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0);
        s.strstart = s.w_size;
        s.insert = s.strstart;
      } else {
        if (s.window_size - s.strstart <= used) {
          s.strstart -= s.w_size;
          s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
          if (s.matches < 2) {
            s.matches++;
          }
          if (s.insert > s.strstart) {
            s.insert = s.strstart;
          }
        }
        s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart);
        s.strstart += used;
        s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
      }
      s.block_start = s.strstart;
    }
    if (s.high_water < s.strstart) {
      s.high_water = s.strstart;
    }
    if (last) {
      return BS_FINISH_DONE;
    }
    if (flush !== Z_NO_FLUSH$2 && flush !== Z_FINISH$3 && s.strm.avail_in === 0 && s.strstart === s.block_start) {
      return BS_BLOCK_DONE;
    }
    have = s.window_size - s.strstart;
    if (s.strm.avail_in > have && s.block_start >= s.w_size) {
      s.block_start -= s.w_size;
      s.strstart -= s.w_size;
      s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
      if (s.matches < 2) {
        s.matches++;
      }
      have += s.w_size;
      if (s.insert > s.strstart) {
        s.insert = s.strstart;
      }
    }
    if (have > s.strm.avail_in) {
      have = s.strm.avail_in;
    }
    if (have) {
      read_buf(s.strm, s.window, s.strstart, have);
      s.strstart += have;
      s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
    }
    if (s.high_water < s.strstart) {
      s.high_water = s.strstart;
    }
    have = s.bi_valid + 42 >> 3;
    have = s.pending_buf_size - have > 65535 ? 65535 : s.pending_buf_size - have;
    min_block = have > s.w_size ? s.w_size : have;
    left = s.strstart - s.block_start;
    if (left >= min_block || (left || flush === Z_FINISH$3) && flush !== Z_NO_FLUSH$2 && s.strm.avail_in === 0 && left <= have) {
      len = left > have ? have : left;
      last = flush === Z_FINISH$3 && s.strm.avail_in === 0 && len === left ? 1 : 0;
      _tr_stored_block(s, s.block_start, len, last);
      s.block_start += len;
      flush_pending(s.strm);
    }
    return last ? BS_FINISH_STARTED : BS_NEED_MORE;
  };
  var deflate_fast = (s, flush) => {
    let hash_head;
    let bflush;
    for (; ; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        fill_window(s);
        if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        if (s.lookahead === 0) {
          break;
        }
      }
      hash_head = 0;
      if (s.lookahead >= MIN_MATCH) {
        hash_head = INSERT_STRING(s, s.strstart);
      }
      if (hash_head !== 0 && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
        s.match_length = longest_match(s, hash_head);
      }
      if (s.match_length >= MIN_MATCH) {
        bflush = _tr_tally(s, s.strstart - s.match_start, s.match_length - MIN_MATCH);
        s.lookahead -= s.match_length;
        if (s.match_length <= s.max_lazy_match && s.lookahead >= MIN_MATCH) {
          s.match_length--;
          do {
            s.strstart++;
            hash_head = INSERT_STRING(s, s.strstart);
          } while (--s.match_length !== 0);
          s.strstart++;
        } else {
          s.strstart += s.match_length;
          s.match_length = 0;
          if (s.legacy_hash) {
            s.ins_h = s.window[s.strstart];
            s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + 1]);
          }
        }
      } else {
        bflush = _tr_tally(s, 0, s.window[s.strstart]);
        s.lookahead--;
        s.strstart++;
      }
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    }
    s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  var deflate_slow = (s, flush) => {
    let hash_head;
    let bflush;
    let max_insert;
    for (; ; ) {
      if (s.lookahead < MIN_LOOKAHEAD) {
        fill_window(s);
        if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        if (s.lookahead === 0) {
          break;
        }
      }
      hash_head = 0;
      if (s.lookahead >= MIN_MATCH) {
        hash_head = INSERT_STRING(s, s.strstart);
      }
      s.prev_length = s.match_length;
      s.prev_match = s.match_start;
      s.match_length = MIN_MATCH - 1;
      if (hash_head !== 0 && s.prev_length < s.max_lazy_match && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
        s.match_length = longest_match(s, hash_head);
        if (s.match_length <= 5 && (s.strategy === Z_FILTERED || s.match_length === MIN_MATCH && s.strstart - s.match_start > 4096)) {
          s.match_length = MIN_MATCH - 1;
        }
      }
      if (s.prev_length >= MIN_MATCH && s.match_length <= s.prev_length) {
        max_insert = s.strstart + s.lookahead - MIN_MATCH;
        bflush = _tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - MIN_MATCH);
        s.lookahead -= s.prev_length - 1;
        s.prev_length -= 2;
        do {
          if (++s.strstart <= max_insert) {
            hash_head = INSERT_STRING(s, s.strstart);
          }
        } while (--s.prev_length !== 0);
        s.match_available = 0;
        s.match_length = MIN_MATCH - 1;
        s.strstart++;
        if (bflush) {
          flush_block_only(s, false);
          if (s.strm.avail_out === 0) {
            return BS_NEED_MORE;
          }
        }
      } else if (s.match_available) {
        bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
        if (bflush) {
          flush_block_only(s, false);
        }
        s.strstart++;
        s.lookahead--;
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      } else {
        s.match_available = 1;
        s.strstart++;
        s.lookahead--;
      }
    }
    if (s.match_available) {
      bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
      s.match_available = 0;
    }
    s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  var deflate_rle = (s, flush) => {
    let bflush;
    let prev;
    let scan, strend;
    const _win = s.window;
    for (; ; ) {
      if (s.lookahead <= MAX_MATCH) {
        fill_window(s);
        if (s.lookahead <= MAX_MATCH && flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        if (s.lookahead === 0) {
          break;
        }
      }
      s.match_length = 0;
      if (s.lookahead >= MIN_MATCH && s.strstart > 0) {
        scan = s.strstart - 1;
        prev = _win[scan];
        if (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan]) {
          strend = s.strstart + MAX_MATCH;
          do {
          } while (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && scan < strend);
          s.match_length = MAX_MATCH - (strend - scan);
          if (s.match_length > s.lookahead) {
            s.match_length = s.lookahead;
          }
        }
      }
      if (s.match_length >= MIN_MATCH) {
        bflush = _tr_tally(s, 1, s.match_length - MIN_MATCH);
        s.lookahead -= s.match_length;
        s.strstart += s.match_length;
        s.match_length = 0;
      } else {
        bflush = _tr_tally(s, 0, s.window[s.strstart]);
        s.lookahead--;
        s.strstart++;
      }
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    }
    s.insert = 0;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  var deflate_huff = (s, flush) => {
    let bflush;
    for (; ; ) {
      if (s.lookahead === 0) {
        fill_window(s);
        if (s.lookahead === 0) {
          if (flush === Z_NO_FLUSH$2) {
            return BS_NEED_MORE;
          }
          break;
        }
      }
      s.match_length = 0;
      bflush = _tr_tally(s, 0, s.window[s.strstart]);
      s.lookahead--;
      s.strstart++;
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    }
    s.insert = 0;
    if (flush === Z_FINISH$3) {
      flush_block_only(s, true);
      if (s.strm.avail_out === 0) {
        return BS_FINISH_STARTED;
      }
      return BS_FINISH_DONE;
    }
    if (s.sym_next) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
    return BS_BLOCK_DONE;
  };
  function Config(good_length, max_lazy, nice_length, max_chain, func) {
    this.good_length = good_length;
    this.max_lazy = max_lazy;
    this.nice_length = nice_length;
    this.max_chain = max_chain;
    this.func = func;
  }
  var configuration_table = [
    /*      good lazy nice chain */
    new Config(0, 0, 0, 0, deflate_stored),
    /* 0 store only */
    new Config(4, 4, 8, 4, deflate_fast),
    /* 1 max speed, no lazy matches */
    new Config(4, 5, 16, 8, deflate_fast),
    /* 2 */
    new Config(4, 6, 32, 32, deflate_fast),
    /* 3 */
    new Config(4, 4, 16, 16, deflate_slow),
    /* 4 lazy matches */
    new Config(8, 16, 32, 32, deflate_slow),
    /* 5 */
    new Config(8, 16, 128, 128, deflate_slow),
    /* 6 */
    new Config(8, 32, 128, 256, deflate_slow),
    /* 7 */
    new Config(32, 128, 258, 1024, deflate_slow),
    /* 8 */
    new Config(32, 258, 258, 4096, deflate_slow)
    /* 9 max compression */
  ];
  var lm_init = (s) => {
    s.window_size = 2 * s.w_size;
    zero(s.head);
    s.max_lazy_match = configuration_table[s.level].max_lazy;
    s.good_match = configuration_table[s.level].good_length;
    s.nice_match = configuration_table[s.level].nice_length;
    s.max_chain_length = configuration_table[s.level].max_chain;
    s.strstart = 0;
    s.block_start = 0;
    s.lookahead = 0;
    s.insert = 0;
    s.match_length = s.prev_length = MIN_MATCH - 1;
    s.match_available = 0;
    s.ins_h = 0;
  };
  function DeflateState() {
    this.strm = null;
    this.status = 0;
    this.pending_buf = null;
    this.pending_buf_size = 0;
    this.pending_out = 0;
    this.pending = 0;
    this.wrap = 0;
    this.gzhead = null;
    this.gzindex = 0;
    this.method = Z_DEFLATED$2;
    this.last_flush = -1;
    this.w_size = 0;
    this.w_bits = 0;
    this.w_mask = 0;
    this.window = null;
    this.window_size = 0;
    this.prev = null;
    this.head = null;
    this.ins_h = 0;
    this.legacy_hash = 0;
    this.hash_size = 0;
    this.hash_bits = 0;
    this.hash_mask = 0;
    this.hash_shift = 0;
    this.block_start = 0;
    this.match_length = 0;
    this.prev_match = 0;
    this.match_available = 0;
    this.strstart = 0;
    this.match_start = 0;
    this.lookahead = 0;
    this.prev_length = 0;
    this.max_chain_length = 0;
    this.max_lazy_match = 0;
    this.level = 0;
    this.strategy = 0;
    this.good_match = 0;
    this.nice_match = 0;
    this.dyn_ltree = new Uint16Array(HEAP_SIZE * 2);
    this.dyn_dtree = new Uint16Array((2 * D_CODES + 1) * 2);
    this.bl_tree = new Uint16Array((2 * BL_CODES + 1) * 2);
    zero(this.dyn_ltree);
    zero(this.dyn_dtree);
    zero(this.bl_tree);
    this.l_desc = null;
    this.d_desc = null;
    this.bl_desc = null;
    this.bl_count = new Uint16Array(MAX_BITS + 1);
    this.heap = new Uint16Array(2 * L_CODES + 1);
    zero(this.heap);
    this.heap_len = 0;
    this.heap_max = 0;
    this.depth = new Uint16Array(2 * L_CODES + 1);
    zero(this.depth);
    this.sym_buf = 0;
    this.lit_bufsize = 0;
    this.sym_next = 0;
    this.sym_end = 0;
    this.opt_len = 0;
    this.static_len = 0;
    this.matches = 0;
    this.insert = 0;
    this.bi_buf = 0;
    this.bi_valid = 0;
  }
  var deflateStateCheck = (strm) => {
    if (!strm) {
      return 1;
    }
    const s = strm.state;
    if (!s || s.strm !== strm || s.status !== INIT_STATE && //#ifdef GZIP
    s.status !== GZIP_STATE && //#endif
    s.status !== EXTRA_STATE && s.status !== NAME_STATE && s.status !== COMMENT_STATE && s.status !== HCRC_STATE && s.status !== BUSY_STATE && s.status !== FINISH_STATE) {
      return 1;
    }
    return 0;
  };
  var deflateResetKeep = (strm) => {
    if (deflateStateCheck(strm)) {
      return err(strm, Z_STREAM_ERROR$2);
    }
    strm.total_in = strm.total_out = 0;
    strm.data_type = Z_UNKNOWN;
    const s = strm.state;
    s.pending = 0;
    s.pending_out = 0;
    if (s.wrap < 0) {
      s.wrap = -s.wrap;
    }
    s.status = //#ifdef GZIP
    s.wrap === 2 ? GZIP_STATE : (
      //#endif
      s.wrap ? INIT_STATE : BUSY_STATE
    );
    strm.adler = s.wrap === 2 ? 0 : 1;
    s.last_flush = -2;
    _tr_init(s);
    return Z_OK$3;
  };
  var deflateReset = (strm) => {
    const ret = deflateResetKeep(strm);
    if (ret === Z_OK$3) {
      lm_init(strm.state);
    }
    return ret;
  };
  var deflateSetHeader = (strm, head) => {
    if (deflateStateCheck(strm) || strm.state.wrap !== 2) {
      return Z_STREAM_ERROR$2;
    }
    strm.state.gzhead = head;
    return Z_OK$3;
  };
  var deflateInit2 = (strm, level, method, windowBits, memLevel, strategy, legacyHash) => {
    if (!strm) {
      return Z_STREAM_ERROR$2;
    }
    let wrap = 1;
    if (level === Z_DEFAULT_COMPRESSION$1) {
      level = 6;
    }
    if (windowBits < 0) {
      wrap = 0;
      windowBits = -windowBits;
    } else if (windowBits > 15) {
      wrap = 2;
      windowBits -= 16;
    }
    if (memLevel < 1 || memLevel > MAX_MEM_LEVEL || method !== Z_DEFLATED$2 || windowBits < 8 || windowBits > 15 || level < 0 || level > 9 || strategy < 0 || strategy > Z_FIXED || windowBits === 8 && wrap !== 1) {
      return err(strm, Z_STREAM_ERROR$2);
    }
    if (windowBits === 8) {
      windowBits = 9;
    }
    const s = new DeflateState();
    strm.state = s;
    s.strm = strm;
    s.status = INIT_STATE;
    s.wrap = wrap;
    s.gzhead = null;
    s.w_bits = windowBits;
    s.w_size = 1 << s.w_bits;
    s.w_mask = s.w_size - 1;
    s.legacy_hash = legacyHash ? 1 : 0;
    s.hash_bits = memLevel + 7;
    if (!s.legacy_hash && s.hash_bits < 15) {
      s.hash_bits = 15;
    }
    s.hash_size = 1 << s.hash_bits;
    s.hash_mask = s.hash_size - 1;
    s.hash_shift = ~~((s.hash_bits + MIN_MATCH - 1) / MIN_MATCH);
    s.window = new Uint8Array(s.w_size * 2);
    s.head = new Uint16Array(s.hash_size);
    s.prev = new Uint16Array(s.w_size);
    s.lit_bufsize = 1 << memLevel + 6;
    s.pending_buf_size = s.lit_bufsize * 4;
    s.pending_buf = new Uint8Array(s.pending_buf_size);
    s.sym_buf = s.lit_bufsize;
    s.sym_end = (s.lit_bufsize - 1) * 3;
    s.level = level;
    s.strategy = strategy;
    s.method = method;
    return deflateReset(strm);
  };
  var deflateInit = (strm, level) => {
    return deflateInit2(strm, level, Z_DEFLATED$2, MAX_WBITS$1, DEF_MEM_LEVEL, Z_DEFAULT_STRATEGY$1);
  };
  var deflate$2 = (strm, flush) => {
    if (deflateStateCheck(strm) || flush > Z_BLOCK$1 || flush < 0) {
      return strm ? err(strm, Z_STREAM_ERROR$2) : Z_STREAM_ERROR$2;
    }
    const s = strm.state;
    if (!strm.output || strm.avail_in !== 0 && !strm.input || s.status === FINISH_STATE && flush !== Z_FINISH$3) {
      return err(strm, strm.avail_out === 0 ? Z_BUF_ERROR$2 : Z_STREAM_ERROR$2);
    }
    const old_flush = s.last_flush;
    s.last_flush = flush;
    if (s.pending !== 0) {
      flush_pending(strm);
      if (strm.avail_out === 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    } else if (strm.avail_in === 0 && rank(flush) <= rank(old_flush) && flush !== Z_FINISH$3) {
      return err(strm, Z_BUF_ERROR$2);
    }
    if (s.status === FINISH_STATE && strm.avail_in !== 0) {
      return err(strm, Z_BUF_ERROR$2);
    }
    if (s.status === INIT_STATE && s.wrap === 0) {
      s.status = BUSY_STATE;
    }
    if (s.status === INIT_STATE) {
      let header = Z_DEFLATED$2 + (s.w_bits - 8 << 4) << 8;
      let level_flags = -1;
      if (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2) {
        level_flags = 0;
      } else if (s.level < 6) {
        level_flags = 1;
      } else if (s.level === 6) {
        level_flags = 2;
      } else {
        level_flags = 3;
      }
      header |= level_flags << 6;
      if (s.strstart !== 0) {
        header |= PRESET_DICT;
      }
      header += 31 - header % 31;
      putShortMSB(s, header);
      if (s.strstart !== 0) {
        putShortMSB(s, strm.adler >>> 16);
        putShortMSB(s, strm.adler & 65535);
      }
      strm.adler = 1;
      s.status = BUSY_STATE;
      flush_pending(strm);
      if (s.pending !== 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    }
    if (s.status === GZIP_STATE) {
      strm.adler = 0;
      put_byte(s, 31);
      put_byte(s, 139);
      put_byte(s, 8);
      if (!s.gzhead) {
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, 0);
        put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0);
        put_byte(s, OS_CODE);
        s.status = BUSY_STATE;
        flush_pending(strm);
        if (s.pending !== 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
      } else {
        put_byte(
          s,
          (s.gzhead.text ? 1 : 0) + (s.gzhead.hcrc ? 2 : 0) + (!s.gzhead.extra ? 0 : 4) + (!s.gzhead.name ? 0 : 8) + (!s.gzhead.comment ? 0 : 16)
        );
        put_byte(s, s.gzhead.time & 255);
        put_byte(s, s.gzhead.time >> 8 & 255);
        put_byte(s, s.gzhead.time >> 16 & 255);
        put_byte(s, s.gzhead.time >> 24 & 255);
        put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0);
        put_byte(s, s.gzhead.os & 255);
        if (s.gzhead.extra && s.gzhead.extra.length) {
          put_byte(s, s.gzhead.extra.length & 255);
          put_byte(s, s.gzhead.extra.length >> 8 & 255);
        }
        if (s.gzhead.hcrc) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending, 0);
        }
        s.gzindex = 0;
        s.status = EXTRA_STATE;
      }
    }
    if (s.status === EXTRA_STATE) {
      if (s.gzhead.extra) {
        let beg = s.pending;
        let left = (s.gzhead.extra.length & 65535) - s.gzindex;
        while (s.pending + left > s.pending_buf_size) {
          let copy = s.pending_buf_size - s.pending;
          s.pending_buf.set(s.gzhead.extra.subarray(s.gzindex, s.gzindex + copy), s.pending);
          s.pending = s.pending_buf_size;
          if (s.gzhead.hcrc && s.pending > beg) {
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          }
          s.gzindex += copy;
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
          beg = 0;
          left -= copy;
        }
        let gzhead_extra = new Uint8Array(s.gzhead.extra);
        s.pending_buf.set(gzhead_extra.subarray(s.gzindex, s.gzindex + left), s.pending);
        s.pending += left;
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        s.gzindex = 0;
      }
      s.status = NAME_STATE;
    }
    if (s.status === NAME_STATE) {
      if (s.gzhead.name) {
        let beg = s.pending;
        let val;
        do {
          if (s.pending === s.pending_buf_size) {
            if (s.gzhead.hcrc && s.pending > beg) {
              strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
            }
            flush_pending(strm);
            if (s.pending !== 0) {
              s.last_flush = -1;
              return Z_OK$3;
            }
            beg = 0;
          }
          if (s.gzindex < s.gzhead.name.length) {
            val = s.gzhead.name.charCodeAt(s.gzindex++) & 255;
          } else {
            val = 0;
          }
          put_byte(s, val);
        } while (val !== 0);
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        s.gzindex = 0;
      }
      s.status = COMMENT_STATE;
    }
    if (s.status === COMMENT_STATE) {
      if (s.gzhead.comment) {
        let beg = s.pending;
        let val;
        do {
          if (s.pending === s.pending_buf_size) {
            if (s.gzhead.hcrc && s.pending > beg) {
              strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
            }
            flush_pending(strm);
            if (s.pending !== 0) {
              s.last_flush = -1;
              return Z_OK$3;
            }
            beg = 0;
          }
          if (s.gzindex < s.gzhead.comment.length) {
            val = s.gzhead.comment.charCodeAt(s.gzindex++) & 255;
          } else {
            val = 0;
          }
          put_byte(s, val);
        } while (val !== 0);
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
      }
      s.status = HCRC_STATE;
    }
    if (s.status === HCRC_STATE) {
      if (s.gzhead.hcrc) {
        if (s.pending + 2 > s.pending_buf_size) {
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
        }
        put_byte(s, strm.adler & 255);
        put_byte(s, strm.adler >> 8 & 255);
        strm.adler = 0;
      }
      s.status = BUSY_STATE;
      flush_pending(strm);
      if (s.pending !== 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    }
    if (strm.avail_in !== 0 || s.lookahead !== 0 || flush !== Z_NO_FLUSH$2 && s.status !== FINISH_STATE) {
      let bstate = s.level === 0 ? deflate_stored(s, flush) : s.strategy === Z_HUFFMAN_ONLY ? deflate_huff(s, flush) : s.strategy === Z_RLE ? deflate_rle(s, flush) : configuration_table[s.level].func(s, flush);
      if (bstate === BS_FINISH_STARTED || bstate === BS_FINISH_DONE) {
        s.status = FINISH_STATE;
      }
      if (bstate === BS_NEED_MORE || bstate === BS_FINISH_STARTED) {
        if (strm.avail_out === 0) {
          s.last_flush = -1;
        }
        return Z_OK$3;
      }
      if (bstate === BS_BLOCK_DONE) {
        if (flush === Z_PARTIAL_FLUSH) {
          _tr_align(s);
        } else if (flush !== Z_BLOCK$1) {
          _tr_stored_block(s, 0, 0, false);
          if (flush === Z_FULL_FLUSH$1) {
            zero(s.head);
            if (s.lookahead === 0) {
              s.strstart = 0;
              s.block_start = 0;
              s.insert = 0;
            }
          }
        }
        flush_pending(strm);
        if (strm.avail_out === 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
      }
    }
    if (flush !== Z_FINISH$3) {
      return Z_OK$3;
    }
    if (s.wrap <= 0) {
      return Z_STREAM_END$3;
    }
    if (s.wrap === 2) {
      put_byte(s, strm.adler & 255);
      put_byte(s, strm.adler >> 8 & 255);
      put_byte(s, strm.adler >> 16 & 255);
      put_byte(s, strm.adler >> 24 & 255);
      put_byte(s, strm.total_in & 255);
      put_byte(s, strm.total_in >> 8 & 255);
      put_byte(s, strm.total_in >> 16 & 255);
      put_byte(s, strm.total_in >> 24 & 255);
    } else {
      putShortMSB(s, strm.adler >>> 16);
      putShortMSB(s, strm.adler & 65535);
    }
    flush_pending(strm);
    if (s.wrap > 0) {
      s.wrap = -s.wrap;
    }
    return s.pending !== 0 ? Z_OK$3 : Z_STREAM_END$3;
  };
  var deflateEnd = (strm) => {
    if (deflateStateCheck(strm)) {
      return Z_STREAM_ERROR$2;
    }
    const status = strm.state.status;
    strm.state = null;
    return status === BUSY_STATE ? err(strm, Z_DATA_ERROR$2) : Z_OK$3;
  };
  var deflateSetDictionary = (strm, dictionary) => {
    let dictLength = dictionary.length;
    if (deflateStateCheck(strm)) {
      return Z_STREAM_ERROR$2;
    }
    const s = strm.state;
    const wrap = s.wrap;
    if (wrap === 2 || wrap === 1 && s.status !== INIT_STATE || s.lookahead) {
      return Z_STREAM_ERROR$2;
    }
    if (wrap === 1) {
      strm.adler = adler32_1(strm.adler, dictionary, dictLength, 0);
    }
    s.wrap = 0;
    if (dictLength >= s.w_size) {
      if (wrap === 0) {
        zero(s.head);
        s.strstart = 0;
        s.block_start = 0;
        s.insert = 0;
      }
      let tmpDict = new Uint8Array(s.w_size);
      tmpDict.set(dictionary.subarray(dictLength - s.w_size, dictLength), 0);
      dictionary = tmpDict;
      dictLength = s.w_size;
    }
    const avail = strm.avail_in;
    const next = strm.next_in;
    const input = strm.input;
    strm.avail_in = dictLength;
    strm.next_in = 0;
    strm.input = dictionary;
    fill_window(s);
    while (s.lookahead >= MIN_MATCH) {
      let str = s.strstart;
      let n = s.lookahead - (MIN_MATCH - 1);
      do {
        INSERT_STRING(s, str);
        str++;
      } while (--n);
      s.strstart = str;
      s.lookahead = MIN_MATCH - 1;
      fill_window(s);
    }
    s.strstart += s.lookahead;
    s.block_start = s.strstart;
    s.insert = s.lookahead;
    s.lookahead = 0;
    s.match_length = s.prev_length = MIN_MATCH - 1;
    s.match_available = 0;
    strm.next_in = next;
    strm.input = input;
    strm.avail_in = avail;
    s.wrap = wrap;
    return Z_OK$3;
  };
  var deflateInit_1 = deflateInit;
  var deflateInit2_1 = deflateInit2;
  var deflateReset_1 = deflateReset;
  var deflateResetKeep_1 = deflateResetKeep;
  var deflateSetHeader_1 = deflateSetHeader;
  var deflate_2$1 = deflate$2;
  var deflateEnd_1 = deflateEnd;
  var deflateSetDictionary_1 = deflateSetDictionary;
  var deflateInfo = "pako deflate (from Nodeca project)";
  var deflate_1$2 = {
    deflateInit: deflateInit_1,
    deflateInit2: deflateInit2_1,
    deflateReset: deflateReset_1,
    deflateResetKeep: deflateResetKeep_1,
    deflateSetHeader: deflateSetHeader_1,
    deflate: deflate_2$1,
    deflateEnd: deflateEnd_1,
    deflateSetDictionary: deflateSetDictionary_1,
    deflateInfo
  };
  var _has = (obj, key) => {
    return Object.prototype.hasOwnProperty.call(obj, key);
  };
  var assign = function(obj) {
    const sources = Array.prototype.slice.call(arguments, 1);
    while (sources.length) {
      const source = sources.shift();
      if (!source) {
        continue;
      }
      if (typeof source !== "object") {
        throw new TypeError(source + "must be non-object");
      }
      for (const p in source) {
        if (_has(source, p)) {
          obj[p] = source[p];
        }
      }
    }
    return obj;
  };
  var flattenChunks = (chunks) => {
    let len = 0;
    for (let i2 = 0, l3 = chunks.length; i2 < l3; i2++) {
      len += chunks[i2].length;
    }
    const result = new Uint8Array(len);
    for (let i2 = 0, pos = 0, l3 = chunks.length; i2 < l3; i2++) {
      let chunk = chunks[i2];
      result.set(chunk, pos);
      pos += chunk.length;
    }
    return result;
  };
  var common = {
    assign,
    flattenChunks
  };
  var STR_APPLY_UIA_OK = true;
  try {
    String.fromCharCode.apply(null, new Uint8Array(1));
  } catch (__) {
    STR_APPLY_UIA_OK = false;
  }
  var _utf8len = new Uint8Array(256);
  for (let q2 = 0; q2 < 256; q2++) {
    _utf8len[q2] = q2 >= 252 ? 6 : q2 >= 248 ? 5 : q2 >= 240 ? 4 : q2 >= 224 ? 3 : q2 >= 192 ? 2 : 1;
  }
  _utf8len[254] = _utf8len[255] = 1;
  var string2buf = (str) => {
    if (typeof TextEncoder === "function" && TextEncoder.prototype.encode) {
      return new TextEncoder().encode(str);
    }
    let buf, c2, c22, m_pos, i2, str_len = str.length, buf_len = 0;
    for (m_pos = 0; m_pos < str_len; m_pos++) {
      c2 = str.charCodeAt(m_pos);
      if ((c2 & 64512) === 55296 && m_pos + 1 < str_len) {
        c22 = str.charCodeAt(m_pos + 1);
        if ((c22 & 64512) === 56320) {
          c2 = 65536 + (c2 - 55296 << 10) + (c22 - 56320);
          m_pos++;
        }
      }
      buf_len += c2 < 128 ? 1 : c2 < 2048 ? 2 : c2 < 65536 ? 3 : 4;
    }
    buf = new Uint8Array(buf_len);
    for (i2 = 0, m_pos = 0; i2 < buf_len; m_pos++) {
      c2 = str.charCodeAt(m_pos);
      if ((c2 & 64512) === 55296 && m_pos + 1 < str_len) {
        c22 = str.charCodeAt(m_pos + 1);
        if ((c22 & 64512) === 56320) {
          c2 = 65536 + (c2 - 55296 << 10) + (c22 - 56320);
          m_pos++;
        }
      }
      if (c2 < 128) {
        buf[i2++] = c2;
      } else if (c2 < 2048) {
        buf[i2++] = 192 | c2 >>> 6;
        buf[i2++] = 128 | c2 & 63;
      } else if (c2 < 65536) {
        buf[i2++] = 224 | c2 >>> 12;
        buf[i2++] = 128 | c2 >>> 6 & 63;
        buf[i2++] = 128 | c2 & 63;
      } else {
        buf[i2++] = 240 | c2 >>> 18;
        buf[i2++] = 128 | c2 >>> 12 & 63;
        buf[i2++] = 128 | c2 >>> 6 & 63;
        buf[i2++] = 128 | c2 & 63;
      }
    }
    return buf;
  };
  var buf2binstring = (buf, len) => {
    if (len < 65534) {
      if (buf.subarray && STR_APPLY_UIA_OK) {
        return String.fromCharCode.apply(null, buf.length === len ? buf : buf.subarray(0, len));
      }
    }
    let result = "";
    for (let i2 = 0; i2 < len; i2++) {
      result += String.fromCharCode(buf[i2]);
    }
    return result;
  };
  var buf2string = (buf, max) => {
    const len = max || buf.length;
    if (typeof TextDecoder === "function" && TextDecoder.prototype.decode) {
      return new TextDecoder().decode(buf.subarray(0, max));
    }
    let i2, out;
    const utf16buf = new Array(len * 2);
    for (out = 0, i2 = 0; i2 < len; ) {
      let c2 = buf[i2++];
      if (c2 < 128) {
        utf16buf[out++] = c2;
        continue;
      }
      let c_len = _utf8len[c2];
      if (c_len > 4) {
        utf16buf[out++] = 65533;
        i2 += c_len - 1;
        continue;
      }
      c2 &= c_len === 2 ? 31 : c_len === 3 ? 15 : 7;
      while (c_len > 1 && i2 < len) {
        c2 = c2 << 6 | buf[i2++] & 63;
        c_len--;
      }
      if (c_len > 1) {
        utf16buf[out++] = 65533;
        continue;
      }
      if (c2 < 65536) {
        utf16buf[out++] = c2;
      } else {
        c2 -= 65536;
        utf16buf[out++] = 55296 | c2 >> 10 & 1023;
        utf16buf[out++] = 56320 | c2 & 1023;
      }
    }
    return buf2binstring(utf16buf, out);
  };
  var utf8border = (buf, max) => {
    max = max || buf.length;
    if (max > buf.length) {
      max = buf.length;
    }
    let pos = max - 1;
    while (pos >= 0 && (buf[pos] & 192) === 128) {
      pos--;
    }
    if (pos < 0) {
      return max;
    }
    if (pos === 0) {
      return max;
    }
    return pos + _utf8len[buf[pos]] > max ? pos : max;
  };
  var strings = {
    string2buf,
    buf2string,
    utf8border
  };
  function ZStream() {
    this.input = null;
    this.next_in = 0;
    this.avail_in = 0;
    this.total_in = 0;
    this.output = null;
    this.next_out = 0;
    this.avail_out = 0;
    this.total_out = 0;
    this.msg = "";
    this.state = null;
    this.data_type = 2;
    this.adler = 0;
  }
  var zstream = ZStream;
  var toString$1 = Object.prototype.toString;
  var {
    Z_NO_FLUSH: Z_NO_FLUSH$1,
    Z_SYNC_FLUSH,
    Z_FULL_FLUSH,
    Z_FINISH: Z_FINISH$2,
    Z_OK: Z_OK$2,
    Z_STREAM_END: Z_STREAM_END$2,
    Z_DEFAULT_COMPRESSION,
    Z_DEFAULT_STRATEGY,
    Z_DEFLATED: Z_DEFLATED$1
  } = constants$2;
  var defaultOptions$1 = {
    level: Z_DEFAULT_COMPRESSION,
    method: Z_DEFLATED$1,
    chunkSize: 16384,
    windowBits: 15,
    memLevel: 8,
    strategy: Z_DEFAULT_STRATEGY,
    legacyHash: true
  };
  function Deflate$1(options) {
    this.options = common.assign({}, defaultOptions$1, options || {});
    let opt = this.options;
    if (opt.raw && opt.windowBits > 0) {
      opt.windowBits = -opt.windowBits;
    } else if (opt.gzip && opt.windowBits > 0 && opt.windowBits < 16) {
      opt.windowBits += 16;
    }
    this.err = 0;
    this.msg = "";
    this.ended = false;
    this.chunks = [];
    this.strm = new zstream();
    this.strm.avail_out = 0;
    let status = deflate_1$2.deflateInit2(
      this.strm,
      opt.level,
      opt.method,
      opt.windowBits,
      opt.memLevel,
      opt.strategy,
      opt.legacyHash
    );
    if (status !== Z_OK$2) {
      throw new Error(messages[status]);
    }
    if (opt.header) {
      deflate_1$2.deflateSetHeader(this.strm, opt.header);
    }
    if (opt.dictionary) {
      let dict;
      if (typeof opt.dictionary === "string") {
        dict = strings.string2buf(opt.dictionary);
      } else if (toString$1.call(opt.dictionary) === "[object ArrayBuffer]") {
        dict = new Uint8Array(opt.dictionary);
      } else {
        dict = opt.dictionary;
      }
      status = deflate_1$2.deflateSetDictionary(this.strm, dict);
      if (status !== Z_OK$2) {
        throw new Error(messages[status]);
      }
      this._dict_set = true;
    }
  }
  Deflate$1.prototype.push = function(data, flush_mode) {
    const strm = this.strm;
    const chunkSize = this.options.chunkSize;
    let status, _flush_mode;
    if (this.ended) {
      return false;
    }
    if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
    else _flush_mode = flush_mode === true ? Z_FINISH$2 : Z_NO_FLUSH$1;
    if (typeof data === "string") {
      strm.input = strings.string2buf(data);
    } else if (toString$1.call(data) === "[object ArrayBuffer]") {
      strm.input = new Uint8Array(data);
    } else {
      strm.input = data;
    }
    strm.next_in = 0;
    strm.avail_in = strm.input.length;
    for (; ; ) {
      if (strm.avail_out === 0) {
        strm.output = new Uint8Array(chunkSize);
        strm.next_out = 0;
        strm.avail_out = chunkSize;
      }
      if ((_flush_mode === Z_SYNC_FLUSH || _flush_mode === Z_FULL_FLUSH) && strm.avail_out <= 6) {
        this.onData(strm.output.subarray(0, strm.next_out));
        strm.avail_out = 0;
        continue;
      }
      status = deflate_1$2.deflate(strm, _flush_mode);
      if (status === Z_STREAM_END$2) {
        if (strm.next_out > 0) {
          this.onData(strm.output.subarray(0, strm.next_out));
        }
        status = deflate_1$2.deflateEnd(this.strm);
        this.onEnd(status);
        this.ended = true;
        return status === Z_OK$2;
      }
      if (strm.avail_out === 0) {
        this.onData(strm.output);
        continue;
      }
      if (_flush_mode > 0 && strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out));
        strm.avail_out = 0;
        continue;
      }
      if (strm.avail_in === 0) break;
    }
    return true;
  };
  Deflate$1.prototype.onData = function(chunk) {
    this.chunks.push(chunk);
  };
  Deflate$1.prototype.onEnd = function(status) {
    if (status === Z_OK$2) {
      this.result = common.flattenChunks(this.chunks);
    }
    this.chunks = [];
    this.err = status;
    this.msg = this.strm.msg;
  };
  function deflate$1(input, options) {
    const deflator = new Deflate$1(options);
    deflator.push(input, true);
    if (deflator.err) {
      throw deflator.msg || messages[deflator.err];
    }
    return deflator.result;
  }
  function deflateRaw$1(input, options) {
    options = options || {};
    options.raw = true;
    return deflate$1(input, options);
  }
  function gzip$1(input, options) {
    options = options || {};
    options.gzip = true;
    return deflate$1(input, options);
  }
  var Deflate_1$1 = Deflate$1;
  var deflate_2 = deflate$1;
  var deflateRaw_1$1 = deflateRaw$1;
  var gzip_1$1 = gzip$1;
  var constants$1 = constants$2;
  var deflate_1$1 = {
    Deflate: Deflate_1$1,
    deflate: deflate_2,
    deflateRaw: deflateRaw_1$1,
    gzip: gzip_1$1,
    constants: constants$1
  };
  var BAD$1 = 16209;
  var TYPE$1 = 16191;
  var inffast = function inflate_fast(strm, start) {
    let _in;
    let last;
    let _out;
    let beg;
    let end;
    let dmax;
    let wsize;
    let whave;
    let wnext;
    let s_window;
    let hold;
    let bits;
    let lcode;
    let dcode;
    let lmask;
    let dmask;
    let here;
    let op;
    let len;
    let dist;
    let from;
    let from_source;
    let input, output;
    const state = strm.state;
    _in = strm.next_in;
    input = strm.input;
    last = _in + (strm.avail_in - 5);
    _out = strm.next_out;
    output = strm.output;
    beg = _out - (start - strm.avail_out);
    end = _out + (strm.avail_out - 257);
    dmax = state.dmax;
    wsize = state.wsize;
    whave = state.whave;
    wnext = state.wnext;
    s_window = state.window;
    hold = state.hold;
    bits = state.bits;
    lcode = state.lencode;
    dcode = state.distcode;
    lmask = (1 << state.lenbits) - 1;
    dmask = (1 << state.distbits) - 1;
    top:
      do {
        if (bits < 15) {
          hold += input[_in++] << bits;
          bits += 8;
          hold += input[_in++] << bits;
          bits += 8;
        }
        here = lcode[hold & lmask];
        dolen:
          for (; ; ) {
            op = here >>> 24;
            hold >>>= op;
            bits -= op;
            op = here >>> 16 & 255;
            if (op === 0) {
              output[_out++] = here & 65535;
            } else if (op & 16) {
              len = here & 65535;
              op &= 15;
              if (op) {
                if (bits < op) {
                  hold += input[_in++] << bits;
                  bits += 8;
                }
                len += hold & (1 << op) - 1;
                hold >>>= op;
                bits -= op;
              }
              if (bits < 15) {
                hold += input[_in++] << bits;
                bits += 8;
                hold += input[_in++] << bits;
                bits += 8;
              }
              here = dcode[hold & dmask];
              dodist:
                for (; ; ) {
                  op = here >>> 24;
                  hold >>>= op;
                  bits -= op;
                  op = here >>> 16 & 255;
                  if (op & 16) {
                    dist = here & 65535;
                    op &= 15;
                    if (bits < op) {
                      hold += input[_in++] << bits;
                      bits += 8;
                      if (bits < op) {
                        hold += input[_in++] << bits;
                        bits += 8;
                      }
                    }
                    dist += hold & (1 << op) - 1;
                    if (dist > dmax) {
                      strm.msg = "invalid distance too far back";
                      state.mode = BAD$1;
                      break top;
                    }
                    hold >>>= op;
                    bits -= op;
                    op = _out - beg;
                    if (dist > op) {
                      op = dist - op;
                      if (op > whave) {
                        if (state.sane) {
                          strm.msg = "invalid distance too far back";
                          state.mode = BAD$1;
                          break top;
                        }
                      }
                      from = 0;
                      from_source = s_window;
                      if (wnext === 0) {
                        from += wsize - op;
                        if (op < len) {
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = _out - dist;
                          from_source = output;
                        }
                      } else if (wnext < op) {
                        from += wsize + wnext - op;
                        op -= wnext;
                        if (op < len) {
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = 0;
                          if (wnext < len) {
                            op = wnext;
                            len -= op;
                            do {
                              output[_out++] = s_window[from++];
                            } while (--op);
                            from = _out - dist;
                            from_source = output;
                          }
                        }
                      } else {
                        from += wnext - op;
                        if (op < len) {
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = _out - dist;
                          from_source = output;
                        }
                      }
                      while (len > 2) {
                        output[_out++] = from_source[from++];
                        output[_out++] = from_source[from++];
                        output[_out++] = from_source[from++];
                        len -= 3;
                      }
                      if (len) {
                        output[_out++] = from_source[from++];
                        if (len > 1) {
                          output[_out++] = from_source[from++];
                        }
                      }
                    } else {
                      from = _out - dist;
                      do {
                        output[_out++] = output[from++];
                        output[_out++] = output[from++];
                        output[_out++] = output[from++];
                        len -= 3;
                      } while (len > 2);
                      if (len) {
                        output[_out++] = output[from++];
                        if (len > 1) {
                          output[_out++] = output[from++];
                        }
                      }
                    }
                  } else if ((op & 64) === 0) {
                    here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
                    continue dodist;
                  } else {
                    strm.msg = "invalid distance code";
                    state.mode = BAD$1;
                    break top;
                  }
                  break;
                }
            } else if ((op & 64) === 0) {
              here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
              continue dolen;
            } else if (op & 32) {
              state.mode = TYPE$1;
              break top;
            } else {
              strm.msg = "invalid literal/length code";
              state.mode = BAD$1;
              break top;
            }
            break;
          }
      } while (_in < last && _out < end);
    len = bits >> 3;
    _in -= len;
    bits -= len << 3;
    hold &= (1 << bits) - 1;
    strm.next_in = _in;
    strm.next_out = _out;
    strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
    strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
    state.hold = hold;
    state.bits = bits;
    return;
  };
  var MAXBITS = 15;
  var ENOUGH_LENS$1 = 852;
  var ENOUGH_DISTS$1 = 592;
  var CODES$1 = 0;
  var LENS$1 = 1;
  var DISTS$1 = 2;
  var lbase = new Uint16Array([
    /* Length codes 257..285 base */
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    13,
    15,
    17,
    19,
    23,
    27,
    31,
    35,
    43,
    51,
    59,
    67,
    83,
    99,
    115,
    131,
    163,
    195,
    227,
    258,
    0,
    0
  ]);
  var lext = new Uint8Array([
    /* Length codes 257..285 extra */
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    16,
    17,
    17,
    17,
    17,
    18,
    18,
    18,
    18,
    19,
    19,
    19,
    19,
    20,
    20,
    20,
    20,
    21,
    21,
    21,
    21,
    16,
    199,
    75
  ]);
  var dbase = new Uint16Array([
    /* Distance codes 0..29 base */
    1,
    2,
    3,
    4,
    5,
    7,
    9,
    13,
    17,
    25,
    33,
    49,
    65,
    97,
    129,
    193,
    257,
    385,
    513,
    769,
    1025,
    1537,
    2049,
    3073,
    4097,
    6145,
    8193,
    12289,
    16385,
    24577,
    0,
    0
  ]);
  var dext = new Uint8Array([
    /* Distance codes 0..29 extra */
    16,
    16,
    16,
    16,
    17,
    17,
    18,
    18,
    19,
    19,
    20,
    20,
    21,
    21,
    22,
    22,
    23,
    23,
    24,
    24,
    25,
    25,
    26,
    26,
    27,
    27,
    28,
    28,
    29,
    29,
    64,
    64
  ]);
  var inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts) => {
    const bits = opts.bits;
    let len = 0;
    let sym = 0;
    let min = 0, max = 0;
    let root = 0;
    let curr = 0;
    let drop = 0;
    let left = 0;
    let used = 0;
    let huff = 0;
    let incr;
    let fill;
    let low;
    let mask;
    let next;
    let base = null;
    let match;
    const count = new Uint16Array(MAXBITS + 1);
    const offs = new Uint16Array(MAXBITS + 1);
    let extra = null;
    let here_bits, here_op, here_val;
    for (len = 0; len <= MAXBITS; len++) {
      count[len] = 0;
    }
    for (sym = 0; sym < codes; sym++) {
      count[lens[lens_index + sym]]++;
    }
    root = bits;
    for (max = MAXBITS; max >= 1; max--) {
      if (count[max] !== 0) {
        break;
      }
    }
    if (root > max) {
      root = max;
    }
    if (max === 0) {
      table[table_index++] = 1 << 24 | 64 << 16 | 0;
      table[table_index++] = 1 << 24 | 64 << 16 | 0;
      opts.bits = 1;
      return 0;
    }
    for (min = 1; min < max; min++) {
      if (count[min] !== 0) {
        break;
      }
    }
    if (root < min) {
      root = min;
    }
    left = 1;
    for (len = 1; len <= MAXBITS; len++) {
      left <<= 1;
      left -= count[len];
      if (left < 0) {
        return -1;
      }
    }
    if (left > 0 && (type === CODES$1 || max !== 1)) {
      return -1;
    }
    offs[1] = 0;
    for (len = 1; len < MAXBITS; len++) {
      offs[len + 1] = offs[len] + count[len];
    }
    for (sym = 0; sym < codes; sym++) {
      if (lens[lens_index + sym] !== 0) {
        work[offs[lens[lens_index + sym]]++] = sym;
      }
    }
    if (type === CODES$1) {
      base = extra = work;
      match = 20;
    } else if (type === LENS$1) {
      base = lbase;
      extra = lext;
      match = 257;
    } else {
      base = dbase;
      extra = dext;
      match = 0;
    }
    huff = 0;
    sym = 0;
    len = min;
    next = table_index;
    curr = root;
    drop = 0;
    low = -1;
    used = 1 << root;
    mask = used - 1;
    if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) {
      return 1;
    }
    for (; ; ) {
      here_bits = len - drop;
      if (work[sym] + 1 < match) {
        here_op = 0;
        here_val = work[sym];
      } else if (work[sym] >= match) {
        here_op = extra[work[sym] - match];
        here_val = base[work[sym] - match];
      } else {
        here_op = 32 + 64;
        here_val = 0;
      }
      incr = 1 << len - drop;
      fill = 1 << curr;
      min = fill;
      do {
        fill -= incr;
        table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
      } while (fill !== 0);
      incr = 1 << len - 1;
      while (huff & incr) {
        incr >>= 1;
      }
      if (incr !== 0) {
        huff &= incr - 1;
        huff += incr;
      } else {
        huff = 0;
      }
      sym++;
      if (--count[len] === 0) {
        if (len === max) {
          break;
        }
        len = lens[lens_index + work[sym]];
      }
      if (len > root && (huff & mask) !== low) {
        if (drop === 0) {
          drop = root;
        }
        next += min;
        curr = len - drop;
        left = 1 << curr;
        while (curr + drop < max) {
          left -= count[curr + drop];
          if (left <= 0) {
            break;
          }
          curr++;
          left <<= 1;
        }
        used += 1 << curr;
        if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) {
          return 1;
        }
        low = huff & mask;
        table[low] = root << 24 | curr << 16 | next - table_index | 0;
      }
    }
    if (huff !== 0) {
      table[next + huff] = len - drop << 24 | 64 << 16 | 0;
    }
    opts.bits = root;
    return 0;
  };
  var inftrees = inflate_table;
  var CODES = 0;
  var LENS = 1;
  var DISTS = 2;
  var {
    Z_FINISH: Z_FINISH$1,
    Z_BLOCK,
    Z_TREES,
    Z_OK: Z_OK$1,
    Z_STREAM_END: Z_STREAM_END$1,
    Z_NEED_DICT: Z_NEED_DICT$1,
    Z_STREAM_ERROR: Z_STREAM_ERROR$1,
    Z_DATA_ERROR: Z_DATA_ERROR$1,
    Z_MEM_ERROR: Z_MEM_ERROR$1,
    Z_BUF_ERROR: Z_BUF_ERROR$1,
    Z_DEFLATED
  } = constants$2;
  var HEAD = 16180;
  var FLAGS = 16181;
  var TIME = 16182;
  var OS = 16183;
  var EXLEN = 16184;
  var EXTRA = 16185;
  var NAME = 16186;
  var COMMENT = 16187;
  var HCRC = 16188;
  var DICTID = 16189;
  var DICT = 16190;
  var TYPE = 16191;
  var TYPEDO = 16192;
  var STORED = 16193;
  var COPY_ = 16194;
  var COPY = 16195;
  var TABLE = 16196;
  var LENLENS = 16197;
  var CODELENS = 16198;
  var LEN_ = 16199;
  var LEN = 16200;
  var LENEXT = 16201;
  var DIST = 16202;
  var DISTEXT = 16203;
  var MATCH = 16204;
  var LIT = 16205;
  var CHECK = 16206;
  var LENGTH = 16207;
  var DONE = 16208;
  var BAD = 16209;
  var MEM = 16210;
  var SYNC = 16211;
  var ENOUGH_LENS = 852;
  var ENOUGH_DISTS = 592;
  var MAX_WBITS = 15;
  var DEF_WBITS = MAX_WBITS;
  var zswap32 = (q2) => {
    return (q2 >>> 24 & 255) + (q2 >>> 8 & 65280) + ((q2 & 65280) << 8) + ((q2 & 255) << 24);
  };
  function InflateState() {
    this.strm = null;
    this.mode = 0;
    this.last = false;
    this.wrap = 0;
    this.havedict = false;
    this.flags = 0;
    this.dmax = 0;
    this.check = 0;
    this.total = 0;
    this.head = null;
    this.wbits = 0;
    this.wsize = 0;
    this.whave = 0;
    this.wnext = 0;
    this.window = null;
    this.hold = 0;
    this.bits = 0;
    this.length = 0;
    this.offset = 0;
    this.extra = 0;
    this.lencode = null;
    this.distcode = null;
    this.lenbits = 0;
    this.distbits = 0;
    this.ncode = 0;
    this.nlen = 0;
    this.ndist = 0;
    this.have = 0;
    this.next = null;
    this.lens = new Uint16Array(320);
    this.work = new Uint16Array(288);
    this.lendyn = null;
    this.distdyn = null;
    this.sane = 0;
    this.back = 0;
    this.was = 0;
  }
  var inflateStateCheck = (strm) => {
    if (!strm) {
      return 1;
    }
    const state = strm.state;
    if (!state || state.strm !== strm || state.mode < HEAD || state.mode > SYNC) {
      return 1;
    }
    return 0;
  };
  var inflateResetKeep = (strm) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    strm.total_in = strm.total_out = state.total = 0;
    strm.msg = "";
    if (state.wrap) {
      strm.adler = state.wrap & 1;
    }
    state.mode = HEAD;
    state.last = 0;
    state.havedict = 0;
    state.flags = -1;
    state.dmax = 32768;
    state.head = null;
    state.hold = 0;
    state.bits = 0;
    state.lencode = state.lendyn = new Int32Array(ENOUGH_LENS);
    state.distcode = state.distdyn = new Int32Array(ENOUGH_DISTS);
    state.sane = 1;
    state.back = -1;
    return Z_OK$1;
  };
  var inflateReset = (strm) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    state.wsize = 0;
    state.whave = 0;
    state.wnext = 0;
    return inflateResetKeep(strm);
  };
  var inflateReset2 = (strm, windowBits) => {
    let wrap;
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    if (windowBits < 0) {
      wrap = 0;
      windowBits = -windowBits;
    } else {
      wrap = (windowBits >> 4) + 5;
      if (windowBits < 48) {
        windowBits &= 15;
      }
    }
    if (windowBits && (windowBits < 8 || windowBits > 15)) {
      return Z_STREAM_ERROR$1;
    }
    if (state.window !== null && state.wbits !== windowBits) {
      state.window = null;
    }
    state.wrap = wrap;
    state.wbits = windowBits;
    return inflateReset(strm);
  };
  var inflateInit2 = (strm, windowBits) => {
    if (!strm) {
      return Z_STREAM_ERROR$1;
    }
    const state = new InflateState();
    strm.state = state;
    state.strm = strm;
    state.window = null;
    state.mode = HEAD;
    const ret = inflateReset2(strm, windowBits);
    if (ret !== Z_OK$1) {
      strm.state = null;
    }
    return ret;
  };
  var inflateInit = (strm) => {
    return inflateInit2(strm, DEF_WBITS);
  };
  var virgin = true;
  var lenfix;
  var distfix;
  var fixedtables = (state) => {
    if (virgin) {
      lenfix = new Int32Array(512);
      distfix = new Int32Array(32);
      let sym = 0;
      while (sym < 144) {
        state.lens[sym++] = 8;
      }
      while (sym < 256) {
        state.lens[sym++] = 9;
      }
      while (sym < 280) {
        state.lens[sym++] = 7;
      }
      while (sym < 288) {
        state.lens[sym++] = 8;
      }
      inftrees(LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 });
      sym = 0;
      while (sym < 32) {
        state.lens[sym++] = 5;
      }
      inftrees(DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 });
      virgin = false;
    }
    state.lencode = lenfix;
    state.lenbits = 9;
    state.distcode = distfix;
    state.distbits = 5;
  };
  var updatewindow = (strm, src, end, copy) => {
    let dist;
    const state = strm.state;
    if (state.window === null) {
      state.window = new Uint8Array(1 << state.wbits);
    }
    if (state.wsize === 0) {
      state.wsize = 1 << state.wbits;
      state.wnext = 0;
      state.whave = 0;
    }
    if (copy >= state.wsize) {
      state.window.set(src.subarray(end - state.wsize, end), 0);
      state.wnext = 0;
      state.whave = state.wsize;
    } else {
      dist = state.wsize - state.wnext;
      if (dist > copy) {
        dist = copy;
      }
      state.window.set(src.subarray(end - copy, end - copy + dist), state.wnext);
      copy -= dist;
      if (copy) {
        state.window.set(src.subarray(end - copy, end), 0);
        state.wnext = copy;
        state.whave = state.wsize;
      } else {
        state.wnext += dist;
        if (state.wnext === state.wsize) {
          state.wnext = 0;
        }
        if (state.whave < state.wsize) {
          state.whave += dist;
        }
      }
    }
    return 0;
  };
  var inflate$2 = (strm, flush) => {
    let state;
    let input, output;
    let next;
    let put;
    let have, left;
    let hold;
    let bits;
    let _in, _out;
    let copy;
    let from;
    let from_source;
    let here = 0;
    let here_bits, here_op, here_val;
    let last_bits, last_op, last_val;
    let len;
    let ret;
    const hbuf = new Uint8Array(4);
    let opts;
    let n;
    const order = (
      /* permutation of code lengths */
      new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15])
    );
    if (inflateStateCheck(strm) || !strm.output || !strm.input && strm.avail_in !== 0) {
      return Z_STREAM_ERROR$1;
    }
    state = strm.state;
    if (state.mode === TYPE) {
      state.mode = TYPEDO;
    }
    put = strm.next_out;
    output = strm.output;
    left = strm.avail_out;
    next = strm.next_in;
    input = strm.input;
    have = strm.avail_in;
    hold = state.hold;
    bits = state.bits;
    _in = have;
    _out = left;
    ret = Z_OK$1;
    inf_leave:
      for (; ; ) {
        switch (state.mode) {
          case HEAD:
            if (state.wrap === 0) {
              state.mode = TYPEDO;
              break;
            }
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.wrap & 2 && hold === 35615) {
              if (state.wbits === 0) {
                state.wbits = 15;
              }
              state.check = 0;
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
              hold = 0;
              bits = 0;
              state.mode = FLAGS;
              break;
            }
            if (state.head) {
              state.head.done = false;
            }
            if (!(state.wrap & 1) || /* check if zlib header allowed */
            (((hold & 255) << 8) + (hold >> 8)) % 31) {
              strm.msg = "incorrect header check";
              state.mode = BAD;
              break;
            }
            if ((hold & 15) !== Z_DEFLATED) {
              strm.msg = "unknown compression method";
              state.mode = BAD;
              break;
            }
            hold >>>= 4;
            bits -= 4;
            len = (hold & 15) + 8;
            if (state.wbits === 0) {
              state.wbits = len;
            }
            if (len > 15 || len > state.wbits) {
              strm.msg = "invalid window size";
              state.mode = BAD;
              break;
            }
            state.dmax = 1 << state.wbits;
            state.flags = 0;
            strm.adler = state.check = 1;
            state.mode = hold & 512 ? DICTID : TYPE;
            hold = 0;
            bits = 0;
            break;
          case FLAGS:
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.flags = hold;
            if ((state.flags & 255) !== Z_DEFLATED) {
              strm.msg = "unknown compression method";
              state.mode = BAD;
              break;
            }
            if (state.flags & 57344) {
              strm.msg = "unknown header flags set";
              state.mode = BAD;
              break;
            }
            if (state.head) {
              state.head.text = hold >> 8 & 1;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = TIME;
          /* falls through */
          case TIME:
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.head) {
              state.head.time = hold;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              hbuf[2] = hold >>> 16 & 255;
              hbuf[3] = hold >>> 24 & 255;
              state.check = crc32_1(state.check, hbuf, 4, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = OS;
          /* falls through */
          case OS:
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.head) {
              state.head.xflags = hold & 255;
              state.head.os = hold >> 8;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
            state.mode = EXLEN;
          /* falls through */
          case EXLEN:
            if (state.flags & 1024) {
              while (bits < 16) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.length = hold;
              if (state.head) {
                state.head.extra_len = hold;
              }
              if (state.flags & 512 && state.wrap & 4) {
                hbuf[0] = hold & 255;
                hbuf[1] = hold >>> 8 & 255;
                state.check = crc32_1(state.check, hbuf, 2, 0);
              }
              hold = 0;
              bits = 0;
            } else if (state.head) {
              state.head.extra = null;
            }
            state.mode = EXTRA;
          /* falls through */
          case EXTRA:
            if (state.flags & 1024) {
              copy = state.length;
              if (copy > have) {
                copy = have;
              }
              if (copy) {
                if (state.head) {
                  len = state.head.extra_len - state.length;
                  if (!state.head.extra) {
                    state.head.extra = new Uint8Array(state.head.extra_len);
                  }
                  state.head.extra.set(
                    input.subarray(
                      next,
                      // extra field is limited to 65536 bytes
                      // - no need for additional size check
                      next + copy
                    ),
                    /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
                    len
                  );
                }
                if (state.flags & 512 && state.wrap & 4) {
                  state.check = crc32_1(state.check, input, copy, next);
                }
                have -= copy;
                next += copy;
                state.length -= copy;
              }
              if (state.length) {
                break inf_leave;
              }
            }
            state.length = 0;
            state.mode = NAME;
          /* falls through */
          case NAME:
            if (state.flags & 2048) {
              if (have === 0) {
                break inf_leave;
              }
              copy = 0;
              do {
                len = input[next + copy++];
                if (state.head && len && state.length < 65536) {
                  state.head.name += String.fromCharCode(len);
                }
              } while (len && copy < have);
              if (state.flags & 512 && state.wrap & 4) {
                state.check = crc32_1(state.check, input, copy, next);
              }
              have -= copy;
              next += copy;
              if (len) {
                break inf_leave;
              }
            } else if (state.head) {
              state.head.name = null;
            }
            state.length = 0;
            state.mode = COMMENT;
          /* falls through */
          case COMMENT:
            if (state.flags & 4096) {
              if (have === 0) {
                break inf_leave;
              }
              copy = 0;
              do {
                len = input[next + copy++];
                if (state.head && len && state.length < 65536) {
                  state.head.comment += String.fromCharCode(len);
                }
              } while (len && copy < have);
              if (state.flags & 512 && state.wrap & 4) {
                state.check = crc32_1(state.check, input, copy, next);
              }
              have -= copy;
              next += copy;
              if (len) {
                break inf_leave;
              }
            } else if (state.head) {
              state.head.comment = null;
            }
            state.mode = HCRC;
          /* falls through */
          case HCRC:
            if (state.flags & 512) {
              while (bits < 16) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              if (state.wrap & 4 && hold !== (state.check & 65535)) {
                strm.msg = "header crc mismatch";
                state.mode = BAD;
                break;
              }
              hold = 0;
              bits = 0;
            }
            if (state.head) {
              state.head.hcrc = state.flags >> 9 & 1;
              state.head.done = true;
            }
            strm.adler = state.check = 0;
            state.mode = TYPE;
            break;
          case DICTID:
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            strm.adler = state.check = zswap32(hold);
            hold = 0;
            bits = 0;
            state.mode = DICT;
          /* falls through */
          case DICT:
            if (state.havedict === 0) {
              strm.next_out = put;
              strm.avail_out = left;
              strm.next_in = next;
              strm.avail_in = have;
              state.hold = hold;
              state.bits = bits;
              return Z_NEED_DICT$1;
            }
            strm.adler = state.check = 1;
            state.mode = TYPE;
          /* falls through */
          case TYPE:
            if (flush === Z_BLOCK || flush === Z_TREES) {
              break inf_leave;
            }
          /* falls through */
          case TYPEDO:
            if (state.last) {
              hold >>>= bits & 7;
              bits -= bits & 7;
              state.mode = CHECK;
              break;
            }
            while (bits < 3) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.last = hold & 1;
            hold >>>= 1;
            bits -= 1;
            switch (hold & 3) {
              case 0:
                state.mode = STORED;
                break;
              case 1:
                fixedtables(state);
                state.mode = LEN_;
                if (flush === Z_TREES) {
                  hold >>>= 2;
                  bits -= 2;
                  break inf_leave;
                }
                break;
              case 2:
                state.mode = TABLE;
                break;
              case 3:
                strm.msg = "invalid block type";
                state.mode = BAD;
            }
            hold >>>= 2;
            bits -= 2;
            break;
          case STORED:
            hold >>>= bits & 7;
            bits -= bits & 7;
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
              strm.msg = "invalid stored block lengths";
              state.mode = BAD;
              break;
            }
            state.length = hold & 65535;
            hold = 0;
            bits = 0;
            state.mode = COPY_;
            if (flush === Z_TREES) {
              break inf_leave;
            }
          /* falls through */
          case COPY_:
            state.mode = COPY;
          /* falls through */
          case COPY:
            copy = state.length;
            if (copy) {
              if (copy > have) {
                copy = have;
              }
              if (copy > left) {
                copy = left;
              }
              if (copy === 0) {
                break inf_leave;
              }
              output.set(input.subarray(next, next + copy), put);
              have -= copy;
              next += copy;
              left -= copy;
              put += copy;
              state.length -= copy;
              break;
            }
            state.mode = TYPE;
            break;
          case TABLE:
            while (bits < 14) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.nlen = (hold & 31) + 257;
            hold >>>= 5;
            bits -= 5;
            state.ndist = (hold & 31) + 1;
            hold >>>= 5;
            bits -= 5;
            state.ncode = (hold & 15) + 4;
            hold >>>= 4;
            bits -= 4;
            if (state.nlen > 286 || state.ndist > 30) {
              strm.msg = "too many length or distance symbols";
              state.mode = BAD;
              break;
            }
            state.have = 0;
            state.mode = LENLENS;
          /* falls through */
          case LENLENS:
            while (state.have < state.ncode) {
              while (bits < 3) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.lens[order[state.have++]] = hold & 7;
              hold >>>= 3;
              bits -= 3;
            }
            while (state.have < 19) {
              state.lens[order[state.have++]] = 0;
            }
            state.lencode = state.lendyn;
            state.lenbits = 7;
            opts = { bits: state.lenbits };
            ret = inftrees(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
            state.lenbits = opts.bits;
            if (ret) {
              strm.msg = "invalid code lengths set";
              state.mode = BAD;
              break;
            }
            state.have = 0;
            state.mode = CODELENS;
          /* falls through */
          case CODELENS:
            while (state.have < state.nlen + state.ndist) {
              for (; ; ) {
                here = state.lencode[hold & (1 << state.lenbits) - 1];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (here_bits <= bits) {
                  break;
                }
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              if (here_val < 16) {
                hold >>>= here_bits;
                bits -= here_bits;
                state.lens[state.have++] = here_val;
              } else {
                if (here_val === 16) {
                  n = here_bits + 2;
                  while (bits < n) {
                    if (have === 0) {
                      break inf_leave;
                    }
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                  }
                  hold >>>= here_bits;
                  bits -= here_bits;
                  if (state.have === 0) {
                    strm.msg = "invalid bit length repeat";
                    state.mode = BAD;
                    break;
                  }
                  len = state.lens[state.have - 1];
                  copy = 3 + (hold & 3);
                  hold >>>= 2;
                  bits -= 2;
                } else if (here_val === 17) {
                  n = here_bits + 3;
                  while (bits < n) {
                    if (have === 0) {
                      break inf_leave;
                    }
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                  }
                  hold >>>= here_bits;
                  bits -= here_bits;
                  len = 0;
                  copy = 3 + (hold & 7);
                  hold >>>= 3;
                  bits -= 3;
                } else {
                  n = here_bits + 7;
                  while (bits < n) {
                    if (have === 0) {
                      break inf_leave;
                    }
                    have--;
                    hold += input[next++] << bits;
                    bits += 8;
                  }
                  hold >>>= here_bits;
                  bits -= here_bits;
                  len = 0;
                  copy = 11 + (hold & 127);
                  hold >>>= 7;
                  bits -= 7;
                }
                if (state.have + copy > state.nlen + state.ndist) {
                  strm.msg = "invalid bit length repeat";
                  state.mode = BAD;
                  break;
                }
                while (copy--) {
                  state.lens[state.have++] = len;
                }
              }
            }
            if (state.mode === BAD) {
              break;
            }
            if (state.lens[256] === 0) {
              strm.msg = "invalid code -- missing end-of-block";
              state.mode = BAD;
              break;
            }
            state.lenbits = 9;
            opts = { bits: state.lenbits };
            ret = inftrees(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
            state.lenbits = opts.bits;
            if (ret) {
              strm.msg = "invalid literal/lengths set";
              state.mode = BAD;
              break;
            }
            state.distbits = 6;
            state.distcode = state.distdyn;
            opts = { bits: state.distbits };
            ret = inftrees(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
            state.distbits = opts.bits;
            if (ret) {
              strm.msg = "invalid distances set";
              state.mode = BAD;
              break;
            }
            state.mode = LEN_;
            if (flush === Z_TREES) {
              break inf_leave;
            }
          /* falls through */
          case LEN_:
            state.mode = LEN;
          /* falls through */
          case LEN:
            if (have >= 6 && left >= 258) {
              strm.next_out = put;
              strm.avail_out = left;
              strm.next_in = next;
              strm.avail_in = have;
              state.hold = hold;
              state.bits = bits;
              inffast(strm, _out);
              put = strm.next_out;
              output = strm.output;
              left = strm.avail_out;
              next = strm.next_in;
              input = strm.input;
              have = strm.avail_in;
              hold = state.hold;
              bits = state.bits;
              if (state.mode === TYPE) {
                state.back = -1;
              }
              break;
            }
            state.back = 0;
            for (; ; ) {
              here = state.lencode[hold & (1 << state.lenbits) - 1];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (here_op && (here_op & 240) === 0) {
              last_bits = here_bits;
              last_op = here_op;
              last_val = here_val;
              for (; ; ) {
                here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (last_bits + here_bits <= bits) {
                  break;
                }
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= last_bits;
              bits -= last_bits;
              state.back += last_bits;
            }
            hold >>>= here_bits;
            bits -= here_bits;
            state.back += here_bits;
            state.length = here_val;
            if (here_op === 0) {
              state.mode = LIT;
              break;
            }
            if (here_op & 32) {
              state.back = -1;
              state.mode = TYPE;
              break;
            }
            if (here_op & 64) {
              strm.msg = "invalid literal/length code";
              state.mode = BAD;
              break;
            }
            state.extra = here_op & 15;
            state.mode = LENEXT;
          /* falls through */
          case LENEXT:
            if (state.extra) {
              n = state.extra;
              while (bits < n) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.length += hold & (1 << state.extra) - 1;
              hold >>>= state.extra;
              bits -= state.extra;
              state.back += state.extra;
            }
            state.was = state.length;
            state.mode = DIST;
          /* falls through */
          case DIST:
            for (; ; ) {
              here = state.distcode[hold & (1 << state.distbits) - 1];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if ((here_op & 240) === 0) {
              last_bits = here_bits;
              last_op = here_op;
              last_val = here_val;
              for (; ; ) {
                here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
                here_bits = here >>> 24;
                here_op = here >>> 16 & 255;
                here_val = here & 65535;
                if (last_bits + here_bits <= bits) {
                  break;
                }
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              hold >>>= last_bits;
              bits -= last_bits;
              state.back += last_bits;
            }
            hold >>>= here_bits;
            bits -= here_bits;
            state.back += here_bits;
            if (here_op & 64) {
              strm.msg = "invalid distance code";
              state.mode = BAD;
              break;
            }
            state.offset = here_val;
            state.extra = here_op & 15;
            state.mode = DISTEXT;
          /* falls through */
          case DISTEXT:
            if (state.extra) {
              n = state.extra;
              while (bits < n) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              state.offset += hold & (1 << state.extra) - 1;
              hold >>>= state.extra;
              bits -= state.extra;
              state.back += state.extra;
            }
            if (state.offset > state.dmax) {
              strm.msg = "invalid distance too far back";
              state.mode = BAD;
              break;
            }
            state.mode = MATCH;
          /* falls through */
          case MATCH:
            if (left === 0) {
              break inf_leave;
            }
            copy = _out - left;
            if (state.offset > copy) {
              copy = state.offset - copy;
              if (copy > state.whave) {
                if (state.sane) {
                  strm.msg = "invalid distance too far back";
                  state.mode = BAD;
                  break;
                }
              }
              if (copy > state.wnext) {
                copy -= state.wnext;
                from = state.wsize - copy;
              } else {
                from = state.wnext - copy;
              }
              if (copy > state.length) {
                copy = state.length;
              }
              from_source = state.window;
            } else {
              from_source = output;
              from = put - state.offset;
              copy = state.length;
            }
            if (copy > left) {
              copy = left;
            }
            left -= copy;
            state.length -= copy;
            do {
              output[put++] = from_source[from++];
            } while (--copy);
            if (state.length === 0) {
              state.mode = LEN;
            }
            break;
          case LIT:
            if (left === 0) {
              break inf_leave;
            }
            output[put++] = state.length;
            left--;
            state.mode = LEN;
            break;
          case CHECK:
            if (state.wrap) {
              while (bits < 32) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold |= input[next++] << bits;
                bits += 8;
              }
              _out -= left;
              strm.total_out += _out;
              state.total += _out;
              if (state.wrap & 4 && _out) {
                strm.adler = state.check = /*UPDATE_CHECK(state.check, put - _out, _out);*/
                state.flags ? crc32_1(state.check, output, _out, put - _out) : adler32_1(state.check, output, _out, put - _out);
              }
              _out = left;
              if (state.wrap & 4 && (state.flags ? hold : zswap32(hold)) !== state.check) {
                strm.msg = "incorrect data check";
                state.mode = BAD;
                break;
              }
              hold = 0;
              bits = 0;
            }
            state.mode = LENGTH;
          /* falls through */
          case LENGTH:
            if (state.wrap && state.flags) {
              while (bits < 32) {
                if (have === 0) {
                  break inf_leave;
                }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
                strm.msg = "incorrect length check";
                state.mode = BAD;
                break;
              }
              hold = 0;
              bits = 0;
            }
            state.mode = DONE;
          /* falls through */
          case DONE:
            ret = Z_STREAM_END$1;
            break inf_leave;
          case BAD:
            ret = Z_DATA_ERROR$1;
            break inf_leave;
          case MEM:
            return Z_MEM_ERROR$1;
          case SYNC:
          /* falls through */
          default:
            return Z_STREAM_ERROR$1;
        }
      }
    strm.next_out = put;
    strm.avail_out = left;
    strm.next_in = next;
    strm.avail_in = have;
    state.hold = hold;
    state.bits = bits;
    if (state.wsize || _out !== strm.avail_out && state.mode < BAD && (state.mode < CHECK || flush !== Z_FINISH$1)) {
      if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) ;
    }
    _in -= strm.avail_in;
    _out -= strm.avail_out;
    strm.total_in += _in;
    strm.total_out += _out;
    state.total += _out;
    if (state.wrap & 4 && _out) {
      strm.adler = state.check = /*UPDATE_CHECK(state.check, strm.next_out - _out, _out);*/
      state.flags ? crc32_1(state.check, output, _out, strm.next_out - _out) : adler32_1(state.check, output, _out, strm.next_out - _out);
    }
    strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
    if ((_in === 0 && _out === 0 || flush === Z_FINISH$1) && ret === Z_OK$1) {
      ret = Z_BUF_ERROR$1;
    }
    return ret;
  };
  var inflateEnd = (strm) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    let state = strm.state;
    if (state.window) {
      state.window = null;
    }
    strm.state = null;
    return Z_OK$1;
  };
  var inflateGetHeader = (strm, head) => {
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    const state = strm.state;
    if ((state.wrap & 2) === 0) {
      return Z_STREAM_ERROR$1;
    }
    state.head = head;
    head.done = false;
    return Z_OK$1;
  };
  var inflateSetDictionary = (strm, dictionary) => {
    const dictLength = dictionary.length;
    let state;
    let dictid;
    let ret;
    if (inflateStateCheck(strm)) {
      return Z_STREAM_ERROR$1;
    }
    state = strm.state;
    if (state.wrap !== 0 && state.mode !== DICT) {
      return Z_STREAM_ERROR$1;
    }
    if (state.mode === DICT) {
      dictid = 1;
      dictid = adler32_1(dictid, dictionary, dictLength, 0);
      if (dictid !== state.check) {
        return Z_DATA_ERROR$1;
      }
    }
    ret = updatewindow(strm, dictionary, dictLength, dictLength);
    if (ret) {
      state.mode = MEM;
      return Z_MEM_ERROR$1;
    }
    state.havedict = 1;
    return Z_OK$1;
  };
  var inflateReset_1 = inflateReset;
  var inflateReset2_1 = inflateReset2;
  var inflateResetKeep_1 = inflateResetKeep;
  var inflateInit_1 = inflateInit;
  var inflateInit2_1 = inflateInit2;
  var inflate_2$1 = inflate$2;
  var inflateEnd_1 = inflateEnd;
  var inflateGetHeader_1 = inflateGetHeader;
  var inflateSetDictionary_1 = inflateSetDictionary;
  var inflateInfo = "pako inflate (from Nodeca project)";
  var inflate_1$2 = {
    inflateReset: inflateReset_1,
    inflateReset2: inflateReset2_1,
    inflateResetKeep: inflateResetKeep_1,
    inflateInit: inflateInit_1,
    inflateInit2: inflateInit2_1,
    inflate: inflate_2$1,
    inflateEnd: inflateEnd_1,
    inflateGetHeader: inflateGetHeader_1,
    inflateSetDictionary: inflateSetDictionary_1,
    inflateInfo
  };
  function GZheader() {
    this.text = 0;
    this.time = 0;
    this.xflags = 0;
    this.os = 0;
    this.extra = null;
    this.extra_len = 0;
    this.name = "";
    this.comment = "";
    this.hcrc = 0;
    this.done = false;
  }
  var gzheader = GZheader;
  var toString = Object.prototype.toString;
  var {
    Z_NO_FLUSH,
    Z_FINISH,
    Z_OK,
    Z_STREAM_END,
    Z_NEED_DICT,
    Z_STREAM_ERROR,
    Z_DATA_ERROR,
    Z_MEM_ERROR,
    Z_BUF_ERROR
  } = constants$2;
  var defaultOptions = {
    chunkSize: 1024 * 64,
    windowBits: 15,
    to: ""
  };
  function Inflate$1(options) {
    this.options = common.assign({}, defaultOptions, options || {});
    const opt = this.options;
    if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
      opt.windowBits = -opt.windowBits;
      if (opt.windowBits === 0) {
        opt.windowBits = -15;
      }
    }
    if (opt.windowBits >= 0 && opt.windowBits < 16 && !(options && options.windowBits)) {
      opt.windowBits += 32;
    }
    if (opt.windowBits > 15 && opt.windowBits < 48) {
      if ((opt.windowBits & 15) === 0) {
        opt.windowBits |= 15;
      }
    }
    this.err = 0;
    this.msg = "";
    this.ended = false;
    this.chunks = [];
    this.strm = new zstream();
    this.strm.avail_out = 0;
    let status = inflate_1$2.inflateInit2(
      this.strm,
      opt.windowBits
    );
    if (status !== Z_OK) {
      throw new Error(messages[status]);
    }
    this.header = new gzheader();
    inflate_1$2.inflateGetHeader(this.strm, this.header);
    if (opt.dictionary) {
      if (typeof opt.dictionary === "string") {
        opt.dictionary = strings.string2buf(opt.dictionary);
      } else if (toString.call(opt.dictionary) === "[object ArrayBuffer]") {
        opt.dictionary = new Uint8Array(opt.dictionary);
      }
      if (opt.raw) {
        status = inflate_1$2.inflateSetDictionary(this.strm, opt.dictionary);
        if (status !== Z_OK) {
          throw new Error(messages[status]);
        }
      }
    }
  }
  Inflate$1.prototype.push = function(data, flush_mode) {
    const strm = this.strm;
    const chunkSize = this.options.chunkSize;
    const dictionary = this.options.dictionary;
    let status, _flush_mode, last_avail_out;
    if (this.ended) return false;
    if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
    else _flush_mode = flush_mode === true ? Z_FINISH : Z_NO_FLUSH;
    if (toString.call(data) === "[object ArrayBuffer]") {
      strm.input = new Uint8Array(data);
    } else {
      strm.input = data;
    }
    strm.next_in = 0;
    strm.avail_in = strm.input.length;
    for (; ; ) {
      if (strm.avail_out === 0) {
        strm.output = new Uint8Array(chunkSize);
        strm.next_out = 0;
        strm.avail_out = chunkSize;
      }
      status = inflate_1$2.inflate(strm, _flush_mode);
      if (status === Z_NEED_DICT && dictionary) {
        status = inflate_1$2.inflateSetDictionary(strm, dictionary);
        if (status === Z_OK) {
          status = inflate_1$2.inflate(strm, _flush_mode);
        } else if (status === Z_DATA_ERROR) {
          status = Z_NEED_DICT;
        }
      }
      while (strm.avail_in > 0 && status === Z_STREAM_END && strm.state.wrap & 2 && strm.state.flags !== 0 && strm.input[strm.next_in] !== 0) {
        inflate_1$2.inflateReset(strm);
        status = inflate_1$2.inflate(strm, _flush_mode);
      }
      switch (status) {
        case Z_STREAM_ERROR:
        case Z_DATA_ERROR:
        case Z_NEED_DICT:
        case Z_MEM_ERROR:
          this.onEnd(status);
          this.ended = true;
          return false;
      }
      last_avail_out = strm.avail_out;
      if (strm.next_out) {
        if (strm.avail_out === 0 || status === Z_STREAM_END || _flush_mode > 0) {
          if (this.options.to === "string") {
            let next_out_utf8 = strings.utf8border(strm.output, strm.next_out);
            let tail = strm.next_out - next_out_utf8;
            let utf8str = strings.buf2string(strm.output, next_out_utf8);
            strm.next_out = tail;
            strm.avail_out = chunkSize - tail;
            if (tail) strm.output.set(strm.output.subarray(next_out_utf8, next_out_utf8 + tail), 0);
            this.onData(utf8str);
          } else {
            this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
            strm.avail_out = 0;
            strm.next_out = 0;
          }
        }
      }
      if ((status === Z_OK || status === Z_BUF_ERROR) && last_avail_out === 0) continue;
      if (status === Z_STREAM_END) {
        status = inflate_1$2.inflateEnd(this.strm);
        this.onEnd(status);
        this.ended = true;
        return true;
      }
      if (strm.avail_in === 0) {
        if (_flush_mode === Z_FINISH) {
          status = inflate_1$2.inflateEnd(this.strm);
          this.onEnd(status === Z_OK ? Z_BUF_ERROR : status);
          this.ended = true;
          return false;
        }
        break;
      }
    }
    return true;
  };
  Inflate$1.prototype.onData = function(chunk) {
    this.chunks.push(chunk);
  };
  Inflate$1.prototype.onEnd = function(status) {
    if (status === Z_OK) {
      if (this.options.to === "string") {
        this.result = this.chunks.join("");
      } else {
        this.result = common.flattenChunks(this.chunks);
      }
    }
    this.chunks = [];
    this.err = status;
    this.msg = this.strm.msg;
  };
  function inflate$1(input, options) {
    const inflator = new Inflate$1(options);
    inflator.push(input, true);
    if (inflator.err) throw inflator.msg || messages[inflator.err];
    return inflator.result;
  }
  function inflateRaw$1(input, options) {
    options = options || {};
    options.raw = true;
    return inflate$1(input, options);
  }
  var Inflate_1$1 = Inflate$1;
  var inflate_2 = inflate$1;
  var inflateRaw_1$1 = inflateRaw$1;
  var ungzip$1 = inflate$1;
  var constants = constants$2;
  var inflate_1$1 = {
    Inflate: Inflate_1$1,
    inflate: inflate_2,
    inflateRaw: inflateRaw_1$1,
    ungzip: ungzip$1,
    constants
  };
  var { Deflate, deflate, deflateRaw, gzip } = deflate_1$1;
  var { Inflate, inflate, inflateRaw, ungzip } = inflate_1$1;
  var deflate_1 = deflate;
  var Inflate_1 = Inflate;

  // node_modules/esptool-js/lib/util.js
  function padTo(data, alignment, padCharacter = 255) {
    const padMod = data.length % alignment;
    if (padMod !== 0) {
      const padding = new Uint8Array(alignment - padMod).fill(padCharacter);
      const paddedData = new Uint8Array(data.length + padding.length);
      paddedData.set(data);
      paddedData.set(padding, data.length);
      return paddedData;
    }
    return data;
  }
  var ESP_CHECKSUM_MAGIC = 239;
  function checksum(data, state = ESP_CHECKSUM_MAGIC) {
    for (let i2 = 0; i2 < data.length; i2++) {
      state ^= data[i2];
    }
    return state;
  }
  function bstrToUi8(bStr) {
    const u8Array = new Uint8Array(bStr.length);
    for (let i2 = 0; i2 < bStr.length; i2++) {
      u8Array[i2] = bStr.charCodeAt(i2);
    }
    return u8Array;
  }
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // node_modules/esptool-js/lib/webserial.js
  var Transport = class {
    constructor(device, tracing = false, enableSlipReader = true) {
      this.device = device;
      this.tracing = tracing;
      this.slipReaderEnabled = false;
      this.baudrate = 0;
      this.traceLog = "";
      this.lastTraceTime = Date.now();
      this.buffer = new Uint8Array(0);
      this.onDeviceLostCallback = null;
      this.SLIP_END = 192;
      this.SLIP_ESC = 219;
      this.SLIP_ESC_END = 220;
      this.SLIP_ESC_ESC = 221;
      this._DTR_state = false;
      this.slipReaderEnabled = enableSlipReader;
    }
    /**
     * Set callback for when device is lost
     * @param {Function} callback Function to call when device is lost
     */
    setDeviceLostCallback(callback) {
      this.onDeviceLostCallback = callback;
    }
    /**
     * Update the device reference (used when re-selecting device after reset)
     * @param {typeof import("w3c-web-serial").SerialPort} newDevice New SerialPort device
     */
    updateDevice(newDevice) {
      this.device = newDevice;
      this.trace("Device reference updated");
    }
    /**
     * Request the serial device vendor ID and Product ID as string.
     * @returns {string} Return the device VendorID and ProductID from SerialPortInfo as formatted string.
     */
    getInfo() {
      const info = this.device.getInfo();
      return info.usbVendorId && info.usbProductId ? `WebSerial VendorID 0x${info.usbVendorId.toString(16)} ProductID 0x${info.usbProductId.toString(16)}` : "";
    }
    /**
     * Request the serial device vendor id from SerialPortInfo.
     * @returns {number | undefined} Return the vendor ID.
     */
    getVid() {
      return this.device.getInfo().usbVendorId;
    }
    /**
     * Request the serial device product id from SerialPortInfo.
     * @returns {number | undefined} Return the product ID.
     */
    getPid() {
      return this.device.getInfo().usbProductId;
    }
    /**
     * Format received or sent data for tracing output.
     * @param {string} message Message to format as trace line.
     */
    trace(message) {
      const delta = Date.now() - this.lastTraceTime;
      const prefix = `TRACE ${delta.toFixed(3)}`;
      const traceMessage = `${prefix} ${message}`;
      console.log(traceMessage);
      this.traceLog += traceMessage + "\n";
    }
    async returnTrace() {
      try {
        await navigator.clipboard.writeText(this.traceLog);
        console.log("Text copied to clipboard!");
      } catch (err2) {
        console.error("Failed to copy text:", err2);
      }
    }
    hexify(s) {
      return Array.from(s).map((byte) => byte.toString(16).padStart(2, "0")).join("").padEnd(16, " ");
    }
    hexConvert(uint8Array, autoSplit = true) {
      if (autoSplit && uint8Array.length > 16) {
        let result = "";
        let s = uint8Array;
        while (s.length > 0) {
          const line = s.slice(0, 16);
          const asciiLine = String.fromCharCode(...line).split("").map((c2) => c2 === " " || c2 >= " " && c2 <= "~" && c2 !== "  " ? c2 : ".").join("");
          s = s.slice(16);
          result += `
    ${this.hexify(line.slice(0, 8))} ${this.hexify(line.slice(8))} | ${asciiLine}`;
        }
        return result;
      } else {
        return this.hexify(uint8Array);
      }
    }
    /**
     * Format data packet using the Serial Line Internet Protocol (SLIP).
     * @param {Uint8Array} data Binary unsigned 8 bit array data to format.
     * @returns {Uint8Array} Formatted unsigned 8 bit data array.
     */
    slipWriter(data) {
      const outData = [];
      outData.push(192);
      for (let i2 = 0; i2 < data.length; i2++) {
        if (data[i2] === 219) {
          outData.push(219, 221);
        } else if (data[i2] === 192) {
          outData.push(219, 220);
        } else {
          outData.push(data[i2]);
        }
      }
      outData.push(192);
      return new Uint8Array(outData);
    }
    /**
     * Write binary data to device using the WebSerial device writable stream.
     * @param {Uint8Array} data 8 bit unsigned data array to write to device.
     */
    async write(data) {
      const outData = this.slipWriter(data);
      if (this.device.writable) {
        const writer = this.device.writable.getWriter();
        if (this.tracing) {
          this.trace(`Write ${outData.length} bytes: ${this.hexConvert(outData)}`);
        }
        await writer.write(outData);
        writer.releaseLock();
      }
    }
    /**
     * Append a buffer array after another buffer array
     * @param {Uint8Array} arr1 - First array buffer.
     * @param {Uint8Array} arr2 - magic hex number to select ROM.
     * @returns {Uint8Array} Return a 8 bit unsigned array.
     */
    appendArray(arr1, arr2) {
      const combined = new Uint8Array(arr1.length + arr2.length);
      combined.set(arr1);
      combined.set(arr2, arr1.length);
      return combined;
    }
    /**
     * Read from serial device and append to buffer
     */
    async readLoop() {
      var _a;
      while (this.device.readable) {
        this.reader = (_a = this.device.readable) === null || _a === void 0 ? void 0 : _a.getReader();
        try {
          const { value, done } = await this.reader.read();
          if (done) {
            this.trace(`Serial port done`);
            break;
          }
          if (value && value.length) {
            const newValue = Uint8Array.from(value);
            this.buffer = this.appendArray(this.buffer, newValue);
          }
        } catch (error) {
          if (error instanceof Error) {
            const nonFatal = ["BufferOverrunError", "FramingError", "BreakError", "ParityError"];
            if (nonFatal.includes(error.name)) {
              this.trace(`Recoverable serial port error: ${error.message}`);
              continue;
            }
            this.trace(`Unrecoverable serial port error: ${error.message}`);
            break;
          }
          if (error instanceof DOMException) {
            if (this.onDeviceLostCallback) {
              this.onDeviceLostCallback();
            } else {
              this.trace(`Unrecoverable serial port error: ${error.message}`);
            }
            break;
          }
          this.trace(`Unrecoverable serial port error: ${error}`);
          break;
        } finally {
          this.reader.releaseLock();
        }
      }
      this.trace(`readLoop exited`);
    }
    flushInput() {
      this.buffer = new Uint8Array(0);
    }
    /**
     * Actively drain the input buffer: wait for in-flight bytes to arrive
     * (the ROM repeats an unsupported command response 8 times) and discard them.
     * Flushing alone only drops the bytes already buffered.
     * @param {number} quietMs Time without new bytes before considering the stream drained
     * @param {number} maxMs Upper bound on the total wait
     */
    async drainInput(quietMs = 100, maxMs = 400) {
      const deadline = Date.now() + maxMs;
      let lastLength = -1;
      while (Date.now() < deadline && this.buffer.length !== lastLength) {
        lastLength = this.buffer.length;
        await sleep(quietMs);
      }
      if (this.tracing) {
        this.trace(`Drained ${this.buffer.length} bytes from serial buffer`);
      }
      this.flushInput();
    }
    async flushOutput() {
      try {
        if (this.device.writable) {
          const writer = this.device.writable.getWriter();
          await writer.close();
          writer.releaseLock();
        }
      } catch (error) {
        this.trace(`Error while flushing output: ${error}`);
      }
    }
    // `inWaiting` returns the count of bytes in the buffer
    inWaiting() {
      return this.buffer.length;
    }
    // peek at the buffer without removing the data from the buffer
    peek() {
      return this.buffer;
    }
    /**
     * Detect if the data read from device is a Fatal or Guru meditation error.
     * @param {Uint8Array} input Data read from device
     */
    detectPanicHandler(input) {
      const guruMeditationRegex = /G?uru Meditation Error: (?:Core \d panic'ed \(([a-zA-Z ]*)\))?/;
      const fatalExceptionRegex = /F?atal exception \(\d+\): (?:([a-zA-Z ]*)?.*epc)?/;
      const inputString = new TextDecoder("utf-8").decode(input);
      const match = inputString.match(guruMeditationRegex) || inputString.match(fatalExceptionRegex);
      if (match) {
        const cause = match[1] || match[2];
        const msg = `Guru Meditation Error detected${cause ? ` (${cause})` : ""}`;
        throw new Error(msg);
      }
    }
    /**
     * Take a data array and return the first well formed packet after
     * replacing the escape sequence. Reads at least 8 bytes.
     * @param {number} timeout Timeout read data.
     * @returns {Uint8Array} Formatted packet using SLIP escape sequences.
     */
    async read(timeout) {
      let partialPacket = null;
      let isEscaping = false;
      let readBytes = null;
      while (true) {
        const timeStamp = Date.now();
        readBytes = new Uint8Array(0);
        while (Date.now() - timeStamp < timeout) {
          if (this.buffer.length > 0) {
            readBytes = this.buffer;
            this.buffer = new Uint8Array(0);
            break;
          } else {
            await sleep(1);
          }
        }
        if (!readBytes || readBytes.length === 0) {
          const msg = partialPacket === null ? "Serial data stream stopped: Possible serial noise or corruption." : "No serial data received.";
          if (this.tracing) {
            this.trace(msg);
          }
          throw new ESPError(msg);
        }
        if (this.tracing) {
          this.trace(`Read ${readBytes.length} bytes: ${this.hexConvert(readBytes)}`);
        }
        for (let i2 = 0; i2 < readBytes.length; i2++) {
          const byte = readBytes[i2];
          if (partialPacket === null) {
            if (byte === this.SLIP_END) {
              partialPacket = new Uint8Array(0);
            } else {
              if (this.tracing) {
                this.trace(`Read invalid data: ${this.hexConvert(readBytes)}`);
              }
              const remainingData = this.buffer;
              if (this.tracing) {
                this.trace(`Remaining data in serial buffer: ${this.hexConvert(remainingData)}`);
              }
              this.detectPanicHandler(new Uint8Array([...readBytes, ...remainingData || []]));
              throw new ESPError(`Invalid head of packet (0x${byte.toString(16)}): Possible serial noise or corruption.`);
            }
          } else if (isEscaping) {
            isEscaping = false;
            if (byte === this.SLIP_ESC_END) {
              partialPacket = this.appendArray(partialPacket, new Uint8Array([this.SLIP_END]));
            } else if (byte === this.SLIP_ESC_ESC) {
              partialPacket = this.appendArray(partialPacket, new Uint8Array([this.SLIP_ESC]));
            } else {
              if (this.tracing) {
                this.trace(`Read invalid data: ${this.hexConvert(readBytes)}`);
              }
              const remainingData = this.buffer;
              if (this.tracing) {
                this.trace(`Remaining data in serial buffer: ${this.hexConvert(remainingData)}`);
              }
              this.detectPanicHandler(new Uint8Array([...readBytes, ...remainingData || []]));
              throw new ESPError(`Invalid SLIP escape (0xdb, 0x${byte.toString(16)})`);
            }
          } else if (byte === this.SLIP_ESC) {
            isEscaping = true;
          } else if (byte === this.SLIP_END) {
            if (this.tracing) {
              this.trace(`Received full packet: ${this.hexConvert(partialPacket)}`);
            }
            if (i2 + 1 < readBytes.length) {
              const remainingBytes = readBytes.slice(i2 + 1);
              this.buffer = this.appendArray(remainingBytes, this.buffer);
            }
            return partialPacket;
          } else {
            partialPacket = this.appendArray(partialPacket, new Uint8Array([byte]));
          }
        }
      }
    }
    /**
     * Read from serial device without SLIP formatting. Calls onData for each chunk.
     * Stops when isClosed() returns true, the stream ends/errors, or disconnect() is called.
     *
     * The reader is stored on the instance so that disconnect() can cancel a pending
     * read: isClosed() is only evaluated after each chunk arrives, so on an idle
     * device a function-local reader would keep the stream locked forever and make
     * disconnect() block in waitForUnlock().
     * @param {Function} onData Callback for each chunk of data read
     * @param {Function} isClosed Function that returns true when reading should stop (e.g. when console is closed)
     */
    async rawRead(onData, isClosed) {
      let reader;
      try {
        if (!this.device.readable) {
          return;
        }
        reader = this.device.readable.getReader();
        this.reader = reader;
        while (!isClosed()) {
          const { value, done } = await reader.read();
          if (done || !value)
            break;
          if (this.tracing) {
            this.trace(`Read ${value.length} bytes: ${this.hexConvert(value)}`);
          }
          onData(value);
        }
      } catch (error) {
        this.trace(`Error reading from serial port: ${error}`);
        if (error instanceof Error && error.name === "NetworkError" && error.message.includes("device has been lost")) {
          this.trace("Device lost detected (NetworkError)");
          if (this.onDeviceLostCallback) {
            this.onDeviceLostCallback();
          }
        }
      } finally {
        reader === null || reader === void 0 ? void 0 : reader.releaseLock();
        if (this.reader === reader) {
          this.reader = void 0;
        }
      }
    }
    /**
     * Send the RequestToSend (RTS) signal to given state
     * # True for EN=LOW, chip in reset and False EN=HIGH, chip out of reset
     * @param {boolean} state Boolean state to set the signal
     */
    async setRTS(state) {
      await this.device.setSignals({ requestToSend: state });
      await this.setDTR(this._DTR_state);
    }
    /**
     * Send the dataTerminalReady (DTS) signal to given state
     * # True for IO0=LOW, chip in reset and False IO0=HIGH
     * @param {boolean} state Boolean state to set the signal
     */
    async setDTR(state) {
      this._DTR_state = state;
      await this.device.setSignals({ dataTerminalReady: state });
    }
    /**
     * Set the device signals to given states
     * # True for IO0=LOW, chip in reset and False IO0=HIGH
     * @param {boolean} dtr dataTerminalReady (DTS) signal boolean state
     * @param {boolean} rts requestToSend (RTS) signal boolean state
     * @param {boolean} breakSignal break signal boolean state
     */
    async setSignals(dtr, rts, breakSignal) {
      if (dtr) {
        this._DTR_state = dtr;
      }
      await this.device.setSignals({ dataTerminalReady: dtr, requestToSend: rts, break: breakSignal });
    }
    /**
     * Connect to serial device using the Webserial open method.
     * @param {number} baud Number baud rate for serial connection. Default is 115200.
     * @param {typeof import("w3c-web-serial").SerialOptions} serialOptions Serial Options for WebUSB SerialPort class.
     */
    async connect(baud = 115200, serialOptions = {}) {
      await this.device.open({
        baudRate: baud,
        dataBits: serialOptions === null || serialOptions === void 0 ? void 0 : serialOptions.dataBits,
        stopBits: serialOptions === null || serialOptions === void 0 ? void 0 : serialOptions.stopBits,
        bufferSize: serialOptions === null || serialOptions === void 0 ? void 0 : serialOptions.bufferSize,
        parity: serialOptions === null || serialOptions === void 0 ? void 0 : serialOptions.parity,
        flowControl: serialOptions === null || serialOptions === void 0 ? void 0 : serialOptions.flowControl
      });
      this.baudrate = baud;
    }
    /**
     * Change the host-side baud rate, preferring an in-place capability when the
     * serial-port implementation provides one.
     * @param {number} baud New baud rate.
     * @param {SerialOptions} serialOptions Options to preserve when a reopen is required.
     * @returns {boolean} True when the port had to be closed and reopened.
     */
    async changeBaudrate(baud, serialOptions = {}) {
      const configurableDevice = this.device;
      if (typeof configurableDevice.setBaudRate === "function") {
        if (this.tracing) {
          this.trace(`Changing host baud rate to ${baud} in place`);
        }
        await configurableDevice.setBaudRate(baud);
        this.baudrate = baud;
        return false;
      }
      if (this.tracing) {
        this.trace(`Reopening serial port at ${baud} baud`);
      }
      await this.disconnect();
      await sleep(50);
      await this.connect(baud, serialOptions);
      await sleep(50);
      this.readLoop();
      return true;
    }
    /**
     * Wait for a given timeout ms for serial device unlock.
     * @param {number} timeout Timeout time in milliseconds (ms) to sleep
     */
    async waitForUnlock(timeout) {
      while (this.device.readable && this.device.readable.locked || this.device.writable && this.device.writable.locked) {
        await sleep(timeout);
      }
    }
    /**
     * Disconnect from serial device by running SerialPort.close() after streams unlock.
     */
    async disconnect() {
      var _a, _b;
      if ((_a = this.device.readable) === null || _a === void 0 ? void 0 : _a.locked) {
        await ((_b = this.reader) === null || _b === void 0 ? void 0 : _b.cancel());
      }
      await this.waitForUnlock(400);
      await this.device.close();
      this.reader = void 0;
    }
  };

  // node_modules/esptool-js/lib/reset.js
  function sleep2(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  var ClassicReset = class {
    constructor(transport, resetDelay) {
      this.resetDelay = resetDelay;
      this.transport = transport;
    }
    async reset() {
      await this.transport.setSignals(false, true);
      await sleep2(100);
      await this.transport.setSignals(true, false);
      await sleep2(this.resetDelay);
      await this.transport.setSignals(false, false);
    }
  };
  var UsbJtagSerialReset = class {
    constructor(transport) {
      this.transport = transport;
    }
    async reset() {
      await this.transport.setRTS(false);
      await this.transport.setDTR(false);
      await sleep2(100);
      await this.transport.setDTR(true);
      await this.transport.setRTS(false);
      await sleep2(100);
      await this.transport.setRTS(true);
      await this.transport.setDTR(false);
      await this.transport.setRTS(true);
      await sleep2(100);
      await this.transport.setRTS(false);
      await this.transport.setDTR(false);
    }
  };
  var HardReset = class {
    constructor(transport, usingUsbOtg = false) {
      this.transport = transport;
      this.usingUsbOtg = usingUsbOtg;
      this.transport = transport;
    }
    async reset() {
      if (this.usingUsbOtg) {
        await sleep2(200);
        await this.transport.setRTS(false);
        await sleep2(200);
      } else {
        await sleep2(100);
        await this.transport.setRTS(false);
      }
    }
  };
  function validateCustomResetStringSequence(seqStr) {
    const commands = ["D", "R", "W"];
    const commandsList = seqStr.split("|");
    for (const cmd of commandsList) {
      const code = cmd[0];
      const arg = cmd.slice(1);
      if (!commands.includes(code)) {
        return false;
      }
      if (code === "D" || code === "R") {
        if (arg !== "0" && arg !== "1") {
          return false;
        }
      } else if (code === "W") {
        const delay = parseInt(arg);
        if (isNaN(delay) || delay <= 0) {
          return false;
        }
      }
    }
    return true;
  }
  var CustomReset = class {
    constructor(transport, sequenceString) {
      this.transport = transport;
      this.sequenceString = sequenceString;
      this.transport = transport;
    }
    async reset() {
      const resetDictionary = {
        D: async (arg) => await this.transport.setDTR(arg),
        R: async (arg) => await this.transport.setRTS(arg),
        W: async (delay) => await sleep2(delay)
      };
      try {
        const isValidSequence = validateCustomResetStringSequence(this.sequenceString);
        if (!isValidSequence) {
          return;
        }
        const cmds = this.sequenceString.split("|");
        for (const cmd of cmds) {
          const cmdKey = cmd[0];
          const cmdVal = cmd.slice(1);
          if (cmdKey === "W") {
            await resetDictionary["W"](Number(cmdVal));
          } else if (cmdKey === "D" || cmdKey === "R") {
            await resetDictionary[cmdKey](cmdVal === "1");
          }
        }
      } catch (error) {
        throw new Error("Invalid custom reset sequence");
      }
    }
  };

  // node_modules/esptool-js/lib/stubFlasher.js
  var import_atob_lite = __toESM(require_atob_browser(), 1);
  async function getStubJsonByChipName(chipName, chipRevision) {
    let jsonStub;
    switch (chipName) {
      case "ESP32":
        jsonStub = await Promise.resolve().then(() => (init_esp32(), esp32_exports));
        break;
      case "ESP32-C2":
        jsonStub = await Promise.resolve().then(() => (init_esp32c2(), esp32c2_exports));
        break;
      case "ESP32-C3":
        jsonStub = await Promise.resolve().then(() => (init_esp32c3(), esp32c3_exports));
        break;
      case "ESP32-C5":
        jsonStub = await Promise.resolve().then(() => (init_esp32c5(), esp32c5_exports));
        break;
      case "ESP32-C6":
        jsonStub = await Promise.resolve().then(() => (init_esp32c6(), esp32c6_exports));
        break;
      case "ESP32-C61":
        jsonStub = await Promise.resolve().then(() => (init_esp32c61(), esp32c61_exports));
        break;
      case "ESP32-H2":
        jsonStub = await Promise.resolve().then(() => (init_esp32h2(), esp32h2_exports));
        break;
      case "ESP32-H4":
        jsonStub = await Promise.resolve().then(() => (init_esp32h4(), esp32h4_exports));
        break;
      case "ESP32-H21":
        break;
      case "ESP32-E22":
        break;
      case "ESP32-P4":
        if (chipRevision && chipRevision < 300) {
          jsonStub = await Promise.resolve().then(() => (init_esp32p4_rev1(), esp32p4_rev1_exports));
        } else {
          jsonStub = await Promise.resolve().then(() => (init_esp32p4(), esp32p4_exports));
        }
        break;
      case "ESP32-S2":
        jsonStub = await Promise.resolve().then(() => (init_esp32s2(), esp32s2_exports));
        break;
      case "ESP32-S3":
        jsonStub = await Promise.resolve().then(() => (init_esp32s3(), esp32s3_exports));
        break;
      case "ESP32-S31":
        jsonStub = await Promise.resolve().then(() => (init_esp32s31(), esp32s31_exports));
        break;
      case "ESP8266":
        jsonStub = await Promise.resolve().then(() => (init_esp8266(), esp8266_exports));
        break;
    }
    if (jsonStub) {
      const stub = "default" in jsonStub ? jsonStub.default : jsonStub;
      return {
        bss_start: stub.bss_start,
        data: stub.data,
        data_start: stub.data_start,
        entry: stub.entry,
        text: stub.text,
        text_start: stub.text_start,
        decodedData: decodeBase64Data(stub.data),
        decodedText: decodeBase64Data(stub.text)
      };
    }
    return;
  }
  function decodeBase64Data(dataStr) {
    const decoded = (0, import_atob_lite.default)(dataStr);
    const chardata = decoded.split("").map(function(x2) {
      return x2.charCodeAt(0);
    });
    return new Uint8Array(chardata);
  }

  // node_modules/esptool-js/lib/image/base.js
  init_esp82662();
  var ESP_IMAGE_MAGIC = 233;
  function alignFilePosition(position, size2) {
    const align = size2 - 1 - position % size2;
    return position + align;
  }
  function readUInt32LE(data, offset) {
    return data[offset] | data[offset + 1] << 8 | data[offset + 2] << 16 | data[offset + 3] << 24;
  }
  var ImageSegment = class _ImageSegment {
    constructor(addr, data, fileOffs = null, flags = 0) {
      this.addr = addr;
      this.data = data;
      this.fileOffs = fileOffs;
      this.flags = flags;
      this.includeInChecksum = true;
      if (this.addr !== 0) {
        this.padToAlignment(4);
      }
    }
    copyWithNewAddr(newAddr) {
      return new _ImageSegment(newAddr, this.data, 0);
    }
    splitImage(splitLen) {
      const result = new _ImageSegment(this.addr, this.data.slice(0, splitLen), 0);
      this.data = this.data.slice(splitLen);
      this.addr += splitLen;
      this.fileOffs = null;
      return result;
    }
    toString() {
      let r = `len 0x${this.data.length.toString(16).padStart(5, "0")} load 0x${this.addr.toString(16).padStart(8, "0")}`;
      if (this.fileOffs !== null) {
        r += ` file_offs 0x${this.fileOffs.toString(16).padStart(8, "0")}`;
      }
      return r;
    }
    getMemoryType(image) {
      return image.ROM_LOADER.MEMORY_MAP.filter((mapRange) => mapRange[0] <= this.addr && this.addr < mapRange[1]).map((mapRange) => mapRange[2]);
    }
    padToAlignment(alignment) {
      this.data = padTo(this.data, alignment, 0);
    }
  };
  var ELFSection = class extends ImageSegment {
    constructor(name, addr, data, flags) {
      super(addr, data, null, flags);
      this.name = name;
    }
    toString() {
      return `${this.name} ${super.toString()}`;
    }
  };
  var BaseFirmwareImage = class {
    constructor(rom) {
      this.SEG_HEADER_LEN = 8;
      this.SHA256_DIGEST_LEN = 32;
      this.ELF_FLAG_WRITE = 1;
      this.ELF_FLAG_READ = 2;
      this.ELF_FLAG_EXEC = 4;
      this.segments = [];
      this.entrypoint = 0;
      this.elfSha256 = null;
      this.elfSha256Offset = 0;
      this.padToSize = 0;
      this.flashMode = 0;
      this.flashSizeFreq = 0;
      this.checksum = 0;
      this.datalength = 0;
      this.IROM_ALIGN = 0;
      this.MMU_PAGE_SIZE_CONF = [];
      this.ROM_LOADER = rom;
    }
    loadCommonHeader(data, offset, expectedMagic) {
      const magic = data[offset];
      const segments = data[offset + 1];
      this.flashMode = data[offset + 2];
      this.flashSizeFreq = data[offset + 3];
      this.entrypoint = readUInt32LE(data, offset + 4);
      if (magic !== expectedMagic) {
        throw new ESPError(`Invalid firmware image magic=0x${magic.toString(16)}`);
      }
      return segments;
    }
    verify() {
      if (this.segments.length > 16) {
        throw new ESPError(`Invalid segment count ${this.segments.length} (max 16). Usually this indicates a linker script problem.`);
      }
    }
    loadSegment(data, offset, isIromSegment = false) {
      const fileOffs = offset;
      const segmentAddr = readUInt32LE(data, offset);
      const segmentSize = readUInt32LE(data, offset + 4);
      this.warnIfUnusualSegment(segmentAddr, segmentSize, isIromSegment);
      const segmentData = data.slice(offset + 8, offset + 8 + segmentSize);
      if (segmentData.length < segmentSize) {
        throw new ESPError(`End of file reading segment 0x${segmentAddr.toString(16)}, length ${segmentSize} (actual length ${segmentData.length})`);
      }
      const segment = new ImageSegment(segmentAddr, segmentData, fileOffs);
      this.segments.push(segment);
      return segment;
    }
    warnIfUnusualSegment(offset, size2, isIromSegment) {
      if (!isIromSegment) {
        if (offset > 1075838976 || offset < 1073610752 || size2 > 65536) {
          console.warn(`WARNING: Suspicious segment 0x${offset.toString(16)}, length ${size2}`);
        }
      }
    }
    maybePatchSegmentData(data, filePos) {
      const segmentLen = data.length;
      if (this.elfSha256Offset >= filePos && this.elfSha256Offset < filePos + segmentLen) {
        const patchOffset = this.elfSha256Offset - filePos;
        if (patchOffset < this.SEG_HEADER_LEN || patchOffset + this.SHA256_DIGEST_LEN > segmentLen) {
          throw new ESPError(`Cannot place SHA256 digest on segment boundary(elf_sha256_offset=${this.elfSha256Offset}, file_pos=${filePos}, segment_size=${segmentLen})`);
        }
        const dataPatchOffset = patchOffset - this.SEG_HEADER_LEN;
        const targetArea = data.slice(dataPatchOffset, dataPatchOffset + this.SHA256_DIGEST_LEN);
        const isAllZeros = targetArea.every((byte) => byte === 0);
        if (!isAllZeros) {
          throw new ESPError(`Contents of segment at SHA256 digest offset 0x${this.elfSha256Offset.toString(16)} are not all zero. Refusing to overwrite.`);
        }
        if (!this.elfSha256 || this.elfSha256.length !== this.SHA256_DIGEST_LEN) {
          throw new ESPError("ELF SHA256 digest is not properly initialized");
        }
        const beforePatch = data.slice(0, dataPatchOffset);
        const afterPatch = data.slice(dataPatchOffset + this.SHA256_DIGEST_LEN);
        const newLength = beforePatch.length + this.elfSha256.length + afterPatch.length;
        const result = new Uint8Array(newLength);
        result.set(beforePatch, 0);
        result.set(this.elfSha256, beforePatch.length);
        result.set(afterPatch, beforePatch.length + this.elfSha256.length);
        return result;
      }
      return data;
    }
    saveSegment(output, offset, segment, checksumValue = null) {
      const segmentData = this.maybePatchSegmentData(segment.data, offset);
      const view = new DataView(output.buffer, offset);
      view.setUint32(0, segment.addr, true);
      view.setUint32(4, segmentData.length, true);
      output.set(segmentData, offset + 8);
      if (checksumValue !== null) {
        return checksum(segmentData, checksumValue);
      }
      return 0;
    }
    saveFlashSegment(output, offset, segment, checksumValue = null) {
      if (this.ROM_LOADER.CHIP_NAME === "ESP32") {
        const segmentEndPos = offset + segment.data.length + this.SEG_HEADER_LEN;
        const segmentLenRemainder = segmentEndPos % this.IROM_ALIGN;
        if (segmentLenRemainder < 36) {
          const paddedData = new Uint8Array(segment.data.length + (36 - segmentLenRemainder));
          paddedData.set(segment.data);
          paddedData.fill(0, segment.data.length);
          segment.data = paddedData;
        }
      }
      return this.saveSegment(output, offset, segment, checksumValue);
    }
    /**
     * Return ESPLoader checksum from end of just-read image
     * @param {Uint8Array} data image to read checksum from
     * @param {number} offset Current offset in image
     * @returns {number} checksum value
     */
    readChecksum(data, offset) {
      const alignedOffset = alignFilePosition(offset, 16);
      return data[alignedOffset];
    }
    /**
     * Calculate checksum of loaded image, based on segments in segment array.
     * @returns {number} checksum value
     */
    calculateChecksum() {
      let checksumValue = ESP_CHECKSUM_MAGIC;
      for (const seg of this.segments) {
        if (seg.includeInChecksum) {
          checksumValue = checksum(seg.data, checksumValue);
        }
      }
      return checksumValue;
    }
    appendChecksum(output, offset, checksumValue) {
      const alignedOffset = alignFilePosition(offset, 16);
      output[alignedOffset] = checksumValue;
    }
    writeCommonHeader(output, offset, segments) {
      output[offset] = ESP_IMAGE_MAGIC;
      output[offset + 1] = segments;
      output[offset + 2] = this.flashMode;
      output[offset + 3] = this.flashSizeFreq;
      const view = new DataView(output.buffer, offset + 4);
      view.setUint32(0, this.entrypoint, true);
    }
    isIromAddr(addr) {
      return ESP8266ROM.IROM_MAP_START <= addr && addr < ESP8266ROM.IROM_MAP_END;
    }
    getIromSegment() {
      const iromSegments = this.segments.filter((s) => this.isIromAddr(s.addr));
      if (iromSegments.length > 0) {
        if (iromSegments.length !== 1) {
          throw new ESPError(`Found ${iromSegments.length} segments that could be irom0. Bad ELF file?`);
        }
        return iromSegments[0];
      }
      return null;
    }
    getNonIromSegments() {
      const iromSegment = this.getIromSegment();
      return this.segments.filter((s) => s !== iromSegment);
    }
    sortSegments() {
      if (!this.segments.length) {
        return;
      }
      this.segments.sort((a2, b2) => a2.addr - b2.addr);
    }
    mergeAdjacentSegments() {
      if (!this.segments.length) {
        return;
      }
      const segments = [];
      for (let i2 = this.segments.length - 1; i2 > 0; i2--) {
        const elem = this.segments[i2 - 1];
        const nextElem = this.segments[i2];
        if (elem.getMemoryType(this).join(",") === nextElem.getMemoryType(this).join(",") && elem.includeInChecksum === nextElem.includeInChecksum && nextElem.addr === elem.addr + elem.data.length && (nextElem.flags & this.ELF_FLAG_EXEC) === (elem.flags & this.ELF_FLAG_EXEC)) {
          const mergedData = new Uint8Array(elem.data.length + nextElem.data.length);
          mergedData.set(elem.data);
          mergedData.set(nextElem.data, elem.data.length);
          elem.data = mergedData;
        } else {
          segments.unshift(nextElem);
        }
      }
      segments.unshift(this.segments[0]);
      this.segments = segments;
    }
    setMmuPageSize(size2) {
      if (!this.MMU_PAGE_SIZE_CONF && size2 !== this.IROM_ALIGN) {
        console.warn(`WARNING: Changing MMU page size is not supported on ${this.ROM_LOADER.CHIP_NAME}! ` + (this.IROM_ALIGN !== 0 ? `Defaulting to ${this.IROM_ALIGN / 1024}KB.` : ""));
      } else if (this.MMU_PAGE_SIZE_CONF && !this.MMU_PAGE_SIZE_CONF.includes(size2)) {
        const validSizes = this.MMU_PAGE_SIZE_CONF.map((x2) => `${x2 / 1024}KB`).join(", ");
        throw new ESPError(`${size2} bytes is not a valid ${this.ROM_LOADER.CHIP_NAME} page size, select from ${validSizes}.`);
      } else {
        this.IROM_ALIGN = size2;
      }
    }
  };

  // node_modules/esptool-js/lib/image/esp32.js
  var ESP32FirmwareImage = class extends BaseFirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom);
      this.securePad = null;
      this.flashMode = 0;
      this.flashSizeFreq = 0;
      this.version = 1;
      this.WP_PIN_DISABLED = 238;
      this.wpPin = this.WP_PIN_DISABLED;
      this.clkDrv = 0;
      this.qDrv = 0;
      this.dDrv = 0;
      this.csDrv = 0;
      this.hdDrv = 0;
      this.wpDrv = 0;
      this.chipId = 0;
      this.minRev = 0;
      this.minRevFull = 0;
      this.maxRevFull = 0;
      this.storedDigest = null;
      this.calcDigest = null;
      this.dataLength = 0;
      this.IROM_ALIGN = 65536;
      this.ROM_LOADER = rom;
      this.appendDigest = appendDigest;
      this.ramOnlyHeader = ramOnlyHeader;
      if (loadFile !== null) {
        this.loadFromFile(loadFile);
      }
    }
    async loadFromFile(loadFile) {
      const start = 0;
      const binaryData = loadFile instanceof Uint8Array ? loadFile : bstrToUi8(loadFile);
      let offset = 0;
      const segments = this.loadCommonHeader(binaryData, offset, ESP_IMAGE_MAGIC);
      offset += 8;
      this.loadExtendedHeader(binaryData, offset);
      offset += 16;
      for (let i2 = 0; i2 < segments; i2++) {
        const segment = this.loadSegment(binaryData, offset);
        offset += 8 + segment.data.length;
      }
      this.checksum = this.readChecksum(binaryData, offset);
      offset = alignFilePosition(offset, 16);
      if (this.appendDigest) {
        const end = offset;
        this.storedDigest = binaryData.slice(offset, offset + this.SHA256_DIGEST_LEN);
        const shaDigest = await crypto.subtle.digest("SHA-256", binaryData.slice(start, end));
        this.calcDigest = new Uint8Array(shaDigest);
        this.dataLength = end - start;
      }
      this.verify();
    }
    isFlashAddr(addr) {
      return this.ROM_LOADER.IROM_MAP_START <= addr && addr < this.ROM_LOADER.IROM_MAP_END || this.ROM_LOADER.DROM_MAP_START <= addr && addr < this.ROM_LOADER.DROM_MAP_END;
    }
    async save() {
      let totalSegments = 0;
      const output = new Uint8Array(1024 * 1024);
      let offset = 0;
      this.writeCommonHeader(output, offset, this.segments.length);
      offset += 8;
      this.saveExtendedHeader(output, offset);
      offset += 16;
      let checksum2 = ESP_CHECKSUM_MAGIC;
      const flashSegments = this.segments.filter((s) => this.isFlashAddr(s.addr)).sort((a2, b2) => a2.addr - b2.addr);
      const ramSegments = this.segments.filter((s) => !this.isFlashAddr(s.addr)).sort((a2, b2) => a2.addr - b2.addr);
      for (let i2 = 0; i2 < flashSegments.length; i2++) {
        const segment = flashSegments[i2];
        if (segment instanceof ELFSection && segment.name === ".flash.appdesc") {
          flashSegments.splice(i2, 1);
          flashSegments.unshift(segment);
          break;
        }
      }
      for (let i2 = 0; i2 < ramSegments.length; i2++) {
        const segment = ramSegments[i2];
        if (segment instanceof ELFSection && segment.name === ".dram0.bootdesc") {
          ramSegments.splice(i2, 1);
          ramSegments.unshift(segment);
          break;
        }
      }
      if (flashSegments.length > 0) {
        let lastAddr = flashSegments[0].addr;
        for (const segment of flashSegments.slice(1)) {
          if (Math.floor(segment.addr / this.IROM_ALIGN) === Math.floor(lastAddr / this.IROM_ALIGN)) {
            throw new ESPError(`Segment loaded at 0x${segment.addr.toString(16)} lands in same 64KB flash mapping as segment loaded at 0x${lastAddr.toString(16)}. Can't generate binary. Suggest changing linker script or ELF to merge sections.`);
          }
          lastAddr = segment.addr;
        }
      }
      if (this.ramOnlyHeader) {
        for (const segment of ramSegments) {
          checksum2 = this.saveSegment(output, offset, segment, checksum2);
          offset += 8 + segment.data.length;
          totalSegments++;
        }
        this.appendChecksum(output, offset, checksum2);
        offset = alignFilePosition(offset, 16);
        for (const segment of flashSegments.reverse()) {
          let padLen = this.getAlignmentDataNeeded(segment, offset);
          if (padLen > 0) {
            const align_min = this.ROM_LOADER.BOOTLOADER_FLASH_OFFSET - this.SEG_HEADER_LEN;
            if (padLen < align_min) {
              padLen += this.IROM_ALIGN;
            }
            padLen -= this.ROM_LOADER.BOOTLOADER_FLASH_OFFSET;
            const padSegment = new ImageSegment(0, new Uint8Array(padLen).fill(0), offset);
            checksum2 = this.saveSegment(output, offset, padSegment, checksum2);
            offset += 8 + padLen;
            totalSegments++;
          }
          this.saveFlashSegment(output, offset, segment);
          offset += 8 + segment.data.length;
          totalSegments++;
        }
      } else {
        while (flashSegments.length > 0) {
          const segment = flashSegments[0];
          const padLen = this.getAlignmentDataNeeded(segment, offset);
          if (padLen > 0) {
            if (ramSegments.length > 0 && padLen > this.SEG_HEADER_LEN) {
              const padSegment = ramSegments[0].splitImage(padLen);
              if (ramSegments[0].data.length === 0) {
                ramSegments.shift();
              }
              checksum2 = this.saveSegment(output, offset, padSegment, checksum2);
            } else {
              const padSegment = new ImageSegment(0, new Uint8Array(padLen).fill(0), offset);
              checksum2 = this.saveSegment(output, offset, padSegment, checksum2);
            }
            offset += 8 + padLen;
            totalSegments++;
          } else {
            if ((offset + 8) % this.IROM_ALIGN !== segment.addr % this.IROM_ALIGN) {
              throw new Error("Flash segment alignment mismatch");
            }
            checksum2 = this.saveFlashSegment(output, offset, segment, checksum2);
            flashSegments.shift();
            offset += 8 + segment.data.length;
            totalSegments++;
          }
        }
        for (const segment of ramSegments) {
          checksum2 = this.saveSegment(output, offset, segment, checksum2);
          offset += 8 + segment.data.length;
          totalSegments++;
        }
      }
      if (this.securePad) {
        if (!this.appendDigest) {
          throw new Error("secure_pad only applies if a SHA-256 digest is also appended to the image");
        }
        const alignPast = (offset + this.SEG_HEADER_LEN) % this.IROM_ALIGN;
        const checksumSpace = 16;
        let spaceAfterChecksum = 0;
        if (this.securePad === "1") {
          spaceAfterChecksum = 32 + 4 + 64 + 12;
        } else if (this.securePad === "2") {
          spaceAfterChecksum = 32;
        }
        const padLen = (this.IROM_ALIGN - alignPast - checksumSpace - spaceAfterChecksum) % this.IROM_ALIGN;
        const padSegment = new ImageSegment(0, new Uint8Array(padLen).fill(0), offset);
        checksum2 = this.saveSegment(output, offset, padSegment, checksum2);
        offset += 8 + padLen;
        totalSegments++;
      }
      if (!this.ramOnlyHeader) {
        this.appendChecksum(output, offset, checksum2);
        offset = alignFilePosition(offset, 16);
      }
      const imageLength = offset;
      if (this.ramOnlyHeader) {
        output[1] = ramSegments.length;
      } else {
        output[1] = totalSegments;
      }
      if (this.appendDigest) {
        const shaDigest = await crypto.subtle.digest("SHA-256", output.slice(0, imageLength));
        const digest = new Uint8Array(shaDigest);
        output.set(digest, imageLength);
        offset += 32;
      }
      if (this.padToSize) {
        if (offset % this.padToSize !== 0) {
          const padBy = this.padToSize - offset % this.padToSize;
          const padding = new Uint8Array(padBy);
          padding.fill(255);
          output.set(padding, offset);
          offset += padBy;
        }
      }
      return output;
    }
    loadExtendedHeader(data, offset) {
      const view = new DataView(data.buffer, offset);
      this.wpPin = view.getUint8(0);
      const driveConfig = view.getUint8(1);
      [this.clkDrv, this.qDrv] = this.splitByte(driveConfig);
      const dConfig = view.getUint8(2);
      [this.dDrv, this.csDrv] = this.splitByte(dConfig);
      const hdConfig = view.getUint8(3);
      [this.hdDrv, this.wpDrv] = this.splitByte(hdConfig);
      this.chipId = view.getUint8(4);
      if (this.ROM_LOADER.IMAGE_CHIP_ID !== void 0 && this.chipId !== this.ROM_LOADER.IMAGE_CHIP_ID) {
        console.warn(`Unexpected chip id in image. Expected ${this.ROM_LOADER.IMAGE_CHIP_ID} but value was ${this.chipId}. Is this image for a different chip model?`);
      }
      this.minRev = view.getUint8(5);
      this.minRevFull = view.getUint16(6, true);
      this.maxRevFull = view.getUint16(8, true);
      const appendDigest = view.getUint8(15);
      if (appendDigest === 0 || appendDigest === 1) {
        this.appendDigest = appendDigest === 1;
      } else {
        throw new Error(`Invalid value for append_digest field (0x${appendDigest.toString(16)}). Should be 0 or 1.`);
      }
    }
    saveExtendedHeader(output, offset) {
      var _a;
      const headerBuffer = new ArrayBuffer(16);
      const view = new DataView(headerBuffer);
      view.setUint8(0, this.wpPin);
      view.setUint8(1, this.joinByte(this.clkDrv, this.qDrv));
      view.setUint8(2, this.joinByte(this.dDrv, this.csDrv));
      view.setUint8(3, this.joinByte(this.hdDrv, this.wpDrv));
      view.setUint8(4, (_a = this.ROM_LOADER.IMAGE_CHIP_ID) !== null && _a !== void 0 ? _a : 0);
      view.setUint8(5, this.minRev);
      view.setUint16(6, this.minRevFull, true);
      view.setUint16(8, this.maxRevFull, true);
      for (let i2 = 9; i2 < 15; i2++) {
        view.setUint8(i2, 0);
      }
      view.setUint8(15, this.appendDigest ? 1 : 0);
      output.set(new Uint8Array(headerBuffer), offset);
    }
    splitByte(n) {
      return [n & 15, n >> 4 & 15];
    }
    joinByte(ln, hn) {
      return ln & 15 | (hn & 15) << 4;
    }
    getAlignmentDataNeeded(segment, currentOffset) {
      const alignPast = segment.addr % this.IROM_ALIGN - this.SEG_HEADER_LEN;
      let padLen = this.IROM_ALIGN - currentOffset % this.IROM_ALIGN + alignPast;
      if (padLen === 0 || padLen === this.IROM_ALIGN) {
        return 0;
      }
      padLen -= this.SEG_HEADER_LEN;
      if (padLen < 0) {
        padLen += this.IROM_ALIGN;
      }
      return padLen;
    }
  };

  // node_modules/esptool-js/lib/image/esp8266.js
  init_esp82662();
  var ESP8266ROMFirmwareImage = class extends BaseFirmwareImage {
    constructor(rom, loadFile = null) {
      super(rom);
      this.version = 1;
      this.ROM_LOADER = rom;
      this.flashMode = 0;
      this.flashSizeFreq = 0;
      if (loadFile !== null) {
        this.loadFromFile(loadFile);
      }
    }
    loadFromFile(file) {
      const binaryData = file instanceof Uint8Array ? file : bstrToUi8(file);
      let offset = 0;
      const segments = this.loadCommonHeader(binaryData, offset, ESP_IMAGE_MAGIC);
      offset += 8;
      for (let i2 = 0; i2 < segments; i2++) {
        const segment = this.loadSegment(binaryData, offset);
        offset += 8 + segment.data.length;
      }
      this.checksum = this.readChecksum(binaryData, offset);
      this.verify();
    }
    defaultOutputName(inputFile) {
      return inputFile + "-";
    }
  };
  var ESP8266V2FirmwareImage = class _ESP8266V2FirmwareImage extends BaseFirmwareImage {
    constructor(rom, loadFile = null) {
      super(rom);
      this.version = 2;
      this.ROM_LOADER = rom;
      this.flashMode = 0;
      this.flashSizeFreq = 0;
      if (loadFile !== null) {
        this.loadFromFile(loadFile);
      }
    }
    async loadFromFile(fileStr) {
      const binaryData = fileStr instanceof Uint8Array ? fileStr : bstrToUi8(fileStr);
      let offset = 0;
      const segments = this.loadCommonHeader(binaryData, offset, _ESP8266V2FirmwareImage.IMAGE_V2_MAGIC);
      offset += 8;
      if (segments !== _ESP8266V2FirmwareImage.IMAGE_V2_SEGMENT) {
        console.warn(`Warning: V2 header has unexpected "segment" count ${segments} (usually 4)`);
      }
      const firstFlashMode = this.flashMode;
      const firstFlashSizeFreq = this.flashSizeFreq;
      const firstEntrypoint = this.entrypoint;
      const iromSegment = this.loadSegment(binaryData, offset, true);
      iromSegment.addr = 0;
      iromSegment.includeInChecksum = false;
      offset += 8 + iromSegment.data.length;
      const secondSegments = this.loadCommonHeader(binaryData, offset, ESP_IMAGE_MAGIC);
      offset += 8;
      if (firstFlashMode !== this.flashMode) {
        console.warn(`WARNING: Flash mode value in first header (0x${firstFlashMode.toString(16)}) disagrees with second (0x${this.flashMode.toString(16)}). Using second value.`);
      }
      if (firstFlashSizeFreq !== this.flashSizeFreq) {
        console.warn(`WARNING: Flash size/freq value in first header (0x${firstFlashSizeFreq.toString(16)}) disagrees with second (0x${this.flashSizeFreq.toString(16)}). Using second value.`);
      }
      if (firstEntrypoint !== this.entrypoint) {
        console.warn(`WARNING: Entrypoint address in first header (0x${firstEntrypoint.toString(16)}) disagrees with second header (0x${this.entrypoint.toString(16)}). Using second value.`);
      }
      for (let i2 = 0; i2 < secondSegments; i2++) {
        const segment = this.loadSegment(binaryData, offset);
        offset += 8 + segment.data.length;
      }
      this.checksum = this.readChecksum(binaryData, offset);
      this.verify();
    }
    defaultOutputName(inputFile) {
      const iromSegment = this.getIromSegment();
      let iromOffs = 0;
      if (iromSegment !== null) {
        iromOffs = iromSegment.addr - ESP8266ROM.IROM_MAP_START;
      }
      const baseName = inputFile.replace(/\.[^/.]+$/, "");
      const FLASH_SECTOR_SIZE = 4096;
      const alignedOffset = iromOffs & ~(FLASH_SECTOR_SIZE - 1);
      return `${baseName}-0x${alignedOffset.toString(16).padStart(5, "0")}.bin`;
    }
  };
  ESP8266V2FirmwareImage.IMAGE_V2_MAGIC = 234;
  ESP8266V2FirmwareImage.IMAGE_V2_SEGMENT = 4;

  // node_modules/esptool-js/lib/image/others.js
  var ESP32S2FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32S3FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32C3FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32C2FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.MMU_PAGE_SIZE_CONF = [16384, 32768, 65536];
      this.ROM_LOADER = rom;
    }
  };
  var ESP32C6FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.MMU_PAGE_SIZE_CONF = [8192, 16384, 32768, 65536];
      this.ROM_LOADER = rom;
    }
  };
  var ESP32C61FirmwareImage = class extends ESP32C6FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32C5FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32P4FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32H2FirmwareImage = class extends ESP32C6FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32H21FirmwareImage = class extends ESP32C6FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };
  var ESP32H4FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.MMU_PAGE_SIZE_CONF = [8192, 16384, 32768, 65536];
      this.ROM_LOADER = rom;
    }
  };
  var ESP32S31FirmwareImage = class extends ESP32C5FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.MMU_PAGE_SIZE_CONF = [32768, 65536, 131072, 262144];
      this.ROM_LOADER = rom;
    }
  };
  var ESP32E22FirmwareImage = class extends ESP32FirmwareImage {
    constructor(rom, loadFile = null, appendDigest = true, ramOnlyHeader = false) {
      super(rom, loadFile, appendDigest, ramOnlyHeader);
      this.ROM_LOADER = rom;
    }
  };

  // node_modules/esptool-js/lib/image/index.js
  async function loadFirmwareImage(rom, imageData) {
    const binaryData = imageData instanceof Uint8Array ? imageData : bstrToUi8(imageData);
    const chipName = rom.CHIP_NAME.toLowerCase().replace(/[-()]/g, "");
    let firmwareImageClass;
    if (chipName !== "esp8266") {
      switch (chipName) {
        case "esp32":
          firmwareImageClass = ESP32FirmwareImage;
          break;
        case "esp32s2":
          firmwareImageClass = ESP32S2FirmwareImage;
          break;
        case "esp32s3":
          firmwareImageClass = ESP32S3FirmwareImage;
          break;
        case "esp32s31":
          firmwareImageClass = ESP32S31FirmwareImage;
          break;
        case "esp32c3":
          firmwareImageClass = ESP32C3FirmwareImage;
          break;
        case "esp32c2":
          firmwareImageClass = ESP32C2FirmwareImage;
          break;
        case "esp32c6":
          firmwareImageClass = ESP32C6FirmwareImage;
          break;
        case "esp32c61":
          firmwareImageClass = ESP32C61FirmwareImage;
          break;
        case "esp32c5":
          firmwareImageClass = ESP32C5FirmwareImage;
          break;
        case "esp32e22":
          firmwareImageClass = ESP32E22FirmwareImage;
          break;
        case "esp32h2":
          firmwareImageClass = ESP32H2FirmwareImage;
          break;
        case "esp32h21":
          firmwareImageClass = ESP32H21FirmwareImage;
          break;
        case "esp32h4":
          firmwareImageClass = ESP32H4FirmwareImage;
          break;
        case "esp32p4":
          firmwareImageClass = ESP32P4FirmwareImage;
          break;
        default:
          throw new ESPError(`Unsupported chip name: ${chipName}`);
      }
    } else {
      const magic = binaryData[0];
      if (magic === ESP_IMAGE_MAGIC) {
        firmwareImageClass = ESP8266ROMFirmwareImage;
      } else if (magic === ESP8266V2FirmwareImage.IMAGE_V2_MAGIC) {
        firmwareImageClass = ESP8266V2FirmwareImage;
      } else {
        throw new ESPError(`Invalid image magic number: ${magic}`);
      }
    }
    const image = new firmwareImageClass(rom);
    const imageWithLoad = image;
    if (typeof imageWithLoad.loadFromFile === "function") {
      const loadResult = imageWithLoad.loadFromFile(binaryData);
      if (loadResult instanceof Promise) {
        await loadResult;
      }
    }
    return image;
  }

  // node_modules/esptool-js/lib/targets/index.js
  init_esp322();
  init_esp32c22();
  init_esp32c32();
  init_esp32c52();
  init_esp32c62();
  init_esp32c612();

  // node_modules/esptool-js/lib/targets/esp32e22.js
  init_esp322();
  var ESP32E22ROM = class extends ESP32ROM {
    constructor() {
      super(...arguments);
      this.CHIP_NAME = "ESP32-E22";
      this.IMAGE_CHIP_ID = 31;
      this.USES_MAGIC_VALUE = false;
      this.IROM_MAP_START = 1006632960;
      this.IROM_MAP_END = 1073741824;
      this.DROM_MAP_START = 1006632960;
      this.DROM_MAP_END = 1073741824;
      this.BOOTLOADER_FLASH_OFFSET = 0;
      this.UART_DATE_REG_ADDR = 3272613888 + 140;
      this.UART_CLKDIV_REG = 3272613888 + 20;
      this.EFUSE_BASE = 3288367104;
      this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
      this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
      this.SPI_REG_BASE = 3271569408;
      this.SPI_USR_OFFS = 24;
      this.SPI_USR1_OFFS = 28;
      this.SPI_USR2_OFFS = 32;
      this.SPI_MOSI_DLEN_OFFS = 36;
      this.SPI_MISO_DLEN_OFFS = 40;
      this.SPI_W0_OFFS = 88;
      this.SPI_ADDR_REG_MSB = false;
      this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
      this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY0_SHIFT = 24;
      this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY1_SHIFT = 28;
      this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY2_SHIFT = 0;
      this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY3_SHIFT = 4;
      this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY4_SHIFT = 8;
      this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY5_SHIFT = 12;
      this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 56;
      this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 20;
      this.PURPOSE_VAL_XTS_AES256_KEY_1 = 2;
      this.PURPOSE_VAL_XTS_AES256_KEY_2 = 3;
      this.PURPOSE_VAL_XTS_AES128_KEY = 4;
      this.FLASH_ENCRYPTED_WRITE_ALIGN = 16;
      this.USB_RAM_BLOCK = 2048;
      this.MEMORY_MAP = [
        [0, 65536, "PADDING"],
        [1006632960, 1073741824, "DROM"],
        [822083584, 824180736, "DRAM"],
        [822083584, 824180736, "BYTE_ACCESSIBLE"],
        [805306368, 806486016, "DROM_MASK"],
        [805306368, 806486016, "IROM_MASK"],
        [1006632960, 1073741824, "IROM"],
        [821952512, 824180736, "IRAM"],
        [3221225472, 3221258240, "RTC_IRAM"],
        [3221225472, 3221258240, "RTC_DRAM"]
      ];
      this.EFUSE_MAX_KEY = 5;
      this.KEY_PURPOSES = {
        0: "USER/EMPTY",
        1: "ECDSA_KEY",
        2: "XTS_AES_256_KEY_1",
        3: "XTS_AES_256_KEY_2",
        4: "XTS_AES_128_KEY",
        5: "HMAC_DOWN_ALL",
        6: "HMAC_DOWN_JTAG",
        7: "HMAC_DOWN_DIGITAL_SIGNATURE",
        8: "HMAC_UP",
        9: "SECURE_BOOT_DIGEST0",
        10: "SECURE_BOOT_DIGEST1",
        11: "SECURE_BOOT_DIGEST2",
        12: "KM_INIT_KEY"
      };
    }
    async getPkgVersion(loader) {
      return 0;
    }
    async getMinorChipVersion(loader) {
      return 0;
    }
    async getMajorChipVersion(loader) {
      return 0;
    }
    async getChipRevision(loader) {
      const major = await this.getMajorChipVersion(loader);
      const minor = await this.getMinorChipVersion(loader);
      return major * 100 + minor;
    }
    async getChipDescription(loader) {
      const pkgVer = await this.getPkgVersion(loader);
      const desc = pkgVer === 0 ? "ESP32-E22" : "unknown ESP32-E22";
      const majorRev = await this.getMajorChipVersion(loader);
      const minorRev = await this.getMinorChipVersion(loader);
      return `${desc} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(loader) {
      return ["Wi-Fi 6E (tri-band, 2x2 MU-MIMO)", "BT 5.4 (LE) + Classic", "Dual Core", "500MHz"];
    }
    async readMac(loader) {
      let mac0 = await loader.readReg(this.MAC_EFUSE_REG);
      mac0 = mac0 >>> 0;
      let mac1 = await loader.readReg(this.MAC_EFUSE_REG + 4);
      mac1 = mac1 >>> 0 & 65535;
      const mac = new Uint8Array(6);
      mac[0] = mac1 >> 8 & 255;
      mac[1] = mac1 & 255;
      mac[2] = mac0 >> 24 & 255;
      mac[3] = mac0 >> 16 & 255;
      mac[4] = mac0 >> 8 & 255;
      mac[5] = mac0 & 255;
      return this._d2h(mac[0]) + ":" + this._d2h(mac[1]) + ":" + this._d2h(mac[2]) + ":" + this._d2h(mac[3]) + ":" + this._d2h(mac[4]) + ":" + this._d2h(mac[5]);
    }
    async getKeyBlockPurpose(loader, keyBlock) {
      if (keyBlock < 0 || keyBlock > this.EFUSE_MAX_KEY) {
        throw new Error(`Valid key block numbers must be in range 0-${this.EFUSE_MAX_KEY}`);
      }
      const regShiftDictionary = [
        [this.EFUSE_PURPOSE_KEY0_REG, this.EFUSE_PURPOSE_KEY0_SHIFT],
        [this.EFUSE_PURPOSE_KEY1_REG, this.EFUSE_PURPOSE_KEY1_SHIFT],
        [this.EFUSE_PURPOSE_KEY2_REG, this.EFUSE_PURPOSE_KEY2_SHIFT],
        [this.EFUSE_PURPOSE_KEY3_REG, this.EFUSE_PURPOSE_KEY3_SHIFT],
        [this.EFUSE_PURPOSE_KEY4_REG, this.EFUSE_PURPOSE_KEY4_SHIFT],
        [this.EFUSE_PURPOSE_KEY5_REG, this.EFUSE_PURPOSE_KEY5_SHIFT]
      ];
      const [reg, shift] = regShiftDictionary[keyBlock];
      const registerValue = await loader.readReg(reg);
      return registerValue >> shift & 15;
    }
    checkSpiConnection(loader, spiConnection) {
      if (!spiConnection.every((pin) => pin >= 0 && pin <= 52)) {
        throw new Error("SPI Pin numbers must be in the range 0-52.");
      }
      if (spiConnection.some((pin) => pin === 18 || pin === 19)) {
        loader.info("GPIO pins 18 and 19 are used by USB-OTG, consider using other pins for SPI flash connection.");
      }
    }
    async postConnect(loader) {
      if (await loader.usesUsbOtg()) {
        loader.ESP_RAM_BLOCK = this.USB_RAM_BLOCK;
      }
    }
  };

  // node_modules/esptool-js/lib/targets/index.js
  init_esp32h22();

  // node_modules/esptool-js/lib/targets/esp32h21.js
  init_esp32h22();
  var ESP32H21ROM = class extends ESP32H2ROM {
    constructor() {
      super(...arguments);
      this.CHIP_NAME = "ESP32-H21";
      this.IMAGE_CHIP_ID = 25;
      this.USES_MAGIC_VALUE = false;
      this.UF2_FAMILY_ID = 3067936943;
      this.DR_REG_LP_WDT_BASE = 1611340800;
      this.RTC_CNTL_WDTCONFIG0_REG = this.DR_REG_LP_WDT_BASE + 0;
      this.RTC_CNTL_WDTWPROTECT_REG = this.DR_REG_LP_WDT_BASE + 28;
      this.RTC_CNTL_SWD_CONF_REG = this.DR_REG_LP_WDT_BASE + 32;
      this.RTC_CNTL_SWD_AUTO_FEED_EN = 1 << 18;
      this.RTC_CNTL_SWD_WPROTECT_REG = this.DR_REG_LP_WDT_BASE + 36;
      this.RTC_CNTL_SWD_WKEY = 1356348065;
      this.EFUSE_BASE = 1611350016;
      this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
      this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
      this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
      this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY0_SHIFT = 24;
      this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY1_SHIFT = 28;
      this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY2_SHIFT = 0;
      this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY3_SHIFT = 4;
      this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY4_SHIFT = 8;
      this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY5_SHIFT = 12;
      this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
      this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 20;
      this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_BASE + 52;
      this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 18;
      this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 56;
      this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 20;
      this.KEY_PURPOSES = {
        0: "USER/EMPTY",
        1: "ECDSA_KEY",
        2: "RESERVED",
        4: "XTS_AES_128_KEY",
        5: "HMAC_DOWN_ALL",
        6: "HMAC_DOWN_JTAG",
        7: "HMAC_DOWN_DIGITAL_SIGNATURE",
        8: "HMAC_UP",
        9: "SECURE_BOOT_DIGEST0",
        10: "SECURE_BOOT_DIGEST1",
        11: "SECURE_BOOT_DIGEST2"
      };
    }
    async getPkgVersion(loader) {
      const numWord = 5;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 11 & 7;
    }
    async getMinorChipVersion(loader) {
      const numWord = 5;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 4 & 15;
    }
    async getMajorChipVersion(loader) {
      const numWord = 5;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 8 & 3;
    }
    async getChipRevision(loader) {
      const major = await this.getMajorChipVersion(loader);
      const minor = await this.getMinorChipVersion(loader);
      return major * 100 + minor;
    }
    async getChipDescription(loader) {
      const pkgVer = await this.getPkgVersion(loader);
      const desc = pkgVer === 0 ? "ESP32-H21" : "Unknown ESP32-H21";
      const majorRev = await this.getMajorChipVersion(loader);
      const minorRev = await this.getMinorChipVersion(loader);
      return `${desc} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(loader) {
      return ["BT 5 (LE)", "IEEE802.15.4", "Single Core", "96MHz"];
    }
    async getCrystalFreq(loader) {
      return 32;
    }
    checkSpiConnection(loader, spiConnection) {
      if (!spiConnection.every((pin) => pin >= 0 && pin <= 27)) {
        throw new Error("SPI Pin numbers must be in the range 0-27.");
      }
      if (spiConnection.some((pin) => pin === 26 || pin === 27)) {
        loader.info("GPIO pins 26 and 27 are used by USB-Serial/JTAG, consider using other pins for SPI flash connection.");
      }
    }
  };

  // node_modules/esptool-js/lib/targets/esp32h4.js
  init_esp32c32();
  var ESP32H4ROM = class extends ESP32C3ROM {
    constructor() {
      super(...arguments);
      this.CHIP_NAME = "ESP32-H4";
      this.IMAGE_CHIP_ID = 28;
      this.USES_MAGIC_VALUE = false;
      this.IROM_MAP_START = 1107296256;
      this.IROM_MAP_END = 1115684864;
      this.DROM_MAP_START = 1115684864;
      this.DROM_MAP_END = 1124073472;
      this.BOOTLOADER_FLASH_OFFSET = 8192;
      this.SPI_REG_BASE = 1611239424;
      this.SPI_USR_OFFS = 24;
      this.SPI_USR1_OFFS = 28;
      this.SPI_USR2_OFFS = 32;
      this.SPI_MOSI_DLEN_OFFS = 36;
      this.SPI_MISO_DLEN_OFFS = 40;
      this.SPI_W0_OFFS = 88;
      this.UART_DATE_REG_ADDR = 1610686464 + 124;
      this.EFUSE_BASE = 1611339776;
      this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 68;
      this.MAC_EFUSE_REG = this.EFUSE_BASE + 68;
      this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
      this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY0_SHIFT = 0;
      this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY1_SHIFT = 5;
      this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY2_SHIFT = 10;
      this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY3_SHIFT = 15;
      this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY4_SHIFT = 20;
      this.EFUSE_PURPOSE_KEY5_REG = this.EFUSE_BASE + 52;
      this.EFUSE_PURPOSE_KEY5_SHIFT = 25;
      this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
      this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 14;
      this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_BASE + 48;
      this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 23;
      this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 56;
      this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 5;
      this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG = this.EFUSE_BASE + 56;
      this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT = 19;
      this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY = 2;
      this.PURPOSE_VAL_XTS_AES256_KEY_1 = 2;
      this.PURPOSE_VAL_XTS_AES256_KEY_2 = 3;
      this.PURPOSE_VAL_XTS_AES128_KEY = 4;
      this.FLASH_ENCRYPTED_WRITE_ALIGN = 16;
      this.FLASH_FREQUENCY = {
        "48m": 15,
        "24m": 0,
        "16m": 1,
        "12m": 2
      };
      this.MEMORY_MAP = [
        [0, 65536, "PADDING"],
        [1107296256, 1140850688, "DROM"],
        [1082195968, 1082523648, "DRAM"],
        [1082195968, 1082523648, "BYTE_ACCESSIBLE"],
        [1073741824, 1074069504, "DROM_MASK"],
        [1073741824, 1074069504, "IROM_MASK"],
        [1107296256, 1140850688, "IROM"],
        [1082195968, 1082523648, "IRAM"],
        [1342177280, 1342193664, "RTC_IRAM"],
        [1342177280, 1342193664, "RTC_DRAM"],
        [1610612736, 1611661312, "MEM_INTERNAL2"]
      ];
      this.UF2_FAMILY_ID = 2651564682;
      this.EFUSE_MAX_KEY = 5;
      this.KEY_PURPOSES = {
        0: "USER/EMPTY",
        1: "ECDSA_KEY",
        2: "XTS_AES_256_KEY_FLASH_1",
        3: "XTS_AES_256_KEY_FLASH_2",
        4: "XTS_AES_128_KEY",
        5: "HMAC_DOWN_ALL",
        6: "HMAC_DOWN_JTAG",
        7: "HMAC_DOWN_DIGITAL_SIGNATURE",
        8: "HMAC_UP",
        9: "SECURE_BOOT_DIGEST0",
        10: "SECURE_BOOT_DIGEST1",
        11: "SECURE_BOOT_DIGEST2",
        12: "KM_INIT_KEY",
        13: "XTS_AES_256_KEY_PSRAM_1",
        14: "XTS_AES_256_KEY_PSRAM_2",
        15: "XTS_AES_128_KEY_PSRAM",
        16: "ECDSA_KEY_P192",
        17: "ECDSA_KEY_P384_L",
        18: "ECDSA_KEY_P384_H"
      };
    }
    async getPkgVersion(loader) {
      const numWord = 4;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 12 & 7;
    }
    async getMinorChipVersion(loader) {
      const numWord = 3;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 18 & 15;
    }
    async getMajorChipVersion(loader) {
      const numWord = 3;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 22 & 3;
    }
    async getChipRevision(loader) {
      const major = await this.getMajorChipVersion(loader);
      const minor = await this.getMinorChipVersion(loader);
      return major * 100 + minor;
    }
    async getChipDescription(loader) {
      const pkgVer = await this.getPkgVersion(loader);
      const desc = pkgVer === 0 ? "ESP32-H4 (QFN40)" : "Unknown ESP32-H4";
      const majorRev = await this.getMajorChipVersion(loader);
      const minorRev = await this.getMinorChipVersion(loader);
      return `${desc} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(loader) {
      return ["BT 5 (LE)", "IEEE802.15.4", "Dual Core", "96MHz"];
    }
    async getCrystalFreq(loader) {
      return 32;
    }
    async getKeyBlockPurpose(loader, keyBlock) {
      if (keyBlock < 0 || keyBlock > this.EFUSE_MAX_KEY) {
        throw new Error(`Valid key block numbers must be in range 0-${this.EFUSE_MAX_KEY}`);
      }
      const regShiftDictionary = [
        [this.EFUSE_PURPOSE_KEY0_REG, this.EFUSE_PURPOSE_KEY0_SHIFT],
        [this.EFUSE_PURPOSE_KEY1_REG, this.EFUSE_PURPOSE_KEY1_SHIFT],
        [this.EFUSE_PURPOSE_KEY2_REG, this.EFUSE_PURPOSE_KEY2_SHIFT],
        [this.EFUSE_PURPOSE_KEY3_REG, this.EFUSE_PURPOSE_KEY3_SHIFT],
        [this.EFUSE_PURPOSE_KEY4_REG, this.EFUSE_PURPOSE_KEY4_SHIFT],
        [this.EFUSE_PURPOSE_KEY5_REG, this.EFUSE_PURPOSE_KEY5_SHIFT]
      ];
      const [reg, shift] = regShiftDictionary[keyBlock];
      const registerValue = await loader.readReg(reg);
      return registerValue >> shift & 31;
    }
    checkSpiConnection(loader, spiConnection) {
      if (!spiConnection.every((pin) => pin >= 0 && pin <= 39)) {
        throw new Error("SPI Pin numbers must be in the range 0-39.");
      }
      if (spiConnection.some((pin) => pin === 13 || pin === 14)) {
        loader.info("GPIO pins 13 and 14 are used by USB-Serial/JTAG, consider using other pins for SPI flash connection.");
      }
    }
  };

  // node_modules/esptool-js/lib/targets/index.js
  init_esp32p42();
  init_esp32s22();
  init_esp32s32();

  // node_modules/esptool-js/lib/targets/esp32s31.js
  init_esp32c52();
  var ESP32S31ROM = class extends ESP32C5ROM {
    constructor() {
      super(...arguments);
      this.CHIP_NAME = "ESP32-S31";
      this.IMAGE_CHIP_ID = 32;
      this.USES_MAGIC_VALUE = false;
      this.IROM_MAP_START = 1073741824;
      this.IROM_MAP_END = 1409286144;
      this.DROM_MAP_START = 1073741824;
      this.DROM_MAP_END = 1409286144;
      this.BOOTLOADER_FLASH_OFFSET = 8192;
      this.UART_DATE_REG_ADDR = 540581888 + 140;
      this.UART_CLKDIV_REG = 540581888 + 20;
      this.EFUSE_BASE = 544296960;
      this.EFUSE_BLOCK1_ADDR = this.EFUSE_BASE + 80;
      this.MAC_EFUSE_REG = this.EFUSE_BASE + 80;
      this.SPI_REG_BASE = 542117888;
      this.SPI_USR_OFFS = 24;
      this.SPI_USR1_OFFS = 28;
      this.SPI_USR2_OFFS = 32;
      this.SPI_MOSI_DLEN_OFFS = 36;
      this.SPI_MISO_DLEN_OFFS = 40;
      this.SPI_W0_OFFS = 88;
      this.SPI_ADDR_REG_MSB = false;
      this.EFUSE_RD_REG_BASE = this.EFUSE_BASE + 48;
      this.EFUSE_PURPOSE_KEY0_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY0_SHIFT = 0;
      this.EFUSE_PURPOSE_KEY1_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY1_SHIFT = 5;
      this.EFUSE_PURPOSE_KEY2_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY2_SHIFT = 10;
      this.EFUSE_PURPOSE_KEY3_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY3_SHIFT = 15;
      this.EFUSE_PURPOSE_KEY4_REG = this.EFUSE_BASE + 56;
      this.EFUSE_PURPOSE_KEY4_SHIFT = 20;
      this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT_REG = this.EFUSE_RD_REG_BASE;
      this.EFUSE_DIS_DOWNLOAD_MANUAL_ENCRYPT = 1 << 20;
      this.EFUSE_SPI_BOOT_CRYPT_CNT_REG = this.EFUSE_BASE + 52;
      this.EFUSE_SPI_BOOT_CRYPT_CNT_MASK = 7 << 21;
      this.EFUSE_SECURE_BOOT_EN_REG = this.EFUSE_BASE + 60;
      this.EFUSE_SECURE_BOOT_EN_MASK = 1 << 2;
      this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG = this.EFUSE_BASE + 52;
      this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT = 12;
      this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY = 2;
      this.PURPOSE_VAL_XTS_AES256_KEY_1 = 2;
      this.PURPOSE_VAL_XTS_AES256_KEY_2 = 3;
      this.PURPOSE_VAL_XTS_AES128_KEY = 4;
      this.FLASH_ENCRYPTED_WRITE_ALIGN = 16;
      this.USB_RAM_BLOCK = 2048;
      this.MEMORY_MAP = [
        [0, 65536, "PADDING"],
        [1073741824, 1409286144, "DROM"],
        [788529152, 789053440, "DRAM"],
        [788529152, 789053440, "BYTE_ACCESSIBLE"],
        [796917760, 797245440, "DROM_MASK"],
        [796917760, 797245440, "IROM_MASK"],
        [1073741824, 1409286144, "IROM"],
        [788529152, 789053440, "IRAM"],
        [771751936, 771784704, "RTC_IRAM"],
        [771751936, 771784704, "RTC_DRAM"]
      ];
      this.UF2_FAMILY_ID = 822212545;
      this.EFUSE_MAX_KEY = 4;
      this.KEY_PURPOSES = {
        0: "USER/EMPTY",
        1: "ECDSA_KEY",
        2: "XTS_AES_256_KEY_1",
        3: "XTS_AES_256_KEY_2",
        4: "XTS_AES_128_KEY",
        5: "HMAC_DOWN_ALL",
        6: "HMAC_DOWN_JTAG",
        7: "HMAC_DOWN_DIGITAL_SIGNATURE",
        8: "HMAC_UP",
        9: "SECURE_BOOT_DIGEST0",
        10: "SECURE_BOOT_DIGEST1",
        11: "SECURE_BOOT_DIGEST2",
        12: "KM_INIT_KEY",
        13: "XTS_AES_256_PSRAM_KEY_1",
        14: "XTS_AES_256_PSRAM_KEY_2",
        15: "XTS_AES_128_PSRAM_KEY",
        16: "ECDSA_KEY_P192",
        17: "ECDSA_KEY_P384_L",
        18: "ECDSA_KEY_P384_H",
        19: "SDC_KEY_DIGEST"
      };
    }
    async getPkgVersion(loader) {
      const numWord = 4;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 6 & 3;
    }
    async getMinorChipVersion(loader) {
      const numWord = 3;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 18 & 15;
    }
    async getMajorChipVersion(loader) {
      const numWord = 3;
      return await loader.readReg(this.EFUSE_BLOCK1_ADDR + 4 * numWord) >> 22 & 3;
    }
    async getChipRevision(loader) {
      const major = await this.getMajorChipVersion(loader);
      const minor = await this.getMinorChipVersion(loader);
      return major * 100 + minor;
    }
    async getChipDescription(loader) {
      const pkgVer = await this.getPkgVersion(loader);
      const desc = pkgVer === 0 ? "ESP32-S31" : "unknown ESP32-S31";
      const majorRev = await this.getMajorChipVersion(loader);
      const minorRev = await this.getMinorChipVersion(loader);
      return `${desc} (revision v${majorRev}.${minorRev})`;
    }
    async getChipFeatures(loader) {
      return ["Wi-Fi 6", "BT 5.4 (LE)", "IEEE802.15.4", "Dual Core + LP Core", "300MHz"];
    }
    async getCrystalFreq(loader) {
      return 40;
    }
    async getKeyBlockPurpose(loader, keyBlock) {
      if (keyBlock < 0 || keyBlock > this.EFUSE_MAX_KEY) {
        throw new Error(`Valid key block numbers must be in range 0-${this.EFUSE_MAX_KEY}`);
      }
      const regShiftDictionary = [
        [this.EFUSE_PURPOSE_KEY0_REG, this.EFUSE_PURPOSE_KEY0_SHIFT],
        [this.EFUSE_PURPOSE_KEY1_REG, this.EFUSE_PURPOSE_KEY1_SHIFT],
        [this.EFUSE_PURPOSE_KEY2_REG, this.EFUSE_PURPOSE_KEY2_SHIFT],
        [this.EFUSE_PURPOSE_KEY3_REG, this.EFUSE_PURPOSE_KEY3_SHIFT],
        [this.EFUSE_PURPOSE_KEY4_REG, this.EFUSE_PURPOSE_KEY4_SHIFT]
      ];
      const [reg, shift] = regShiftDictionary[keyBlock];
      const registerValue = await loader.readReg(reg);
      return registerValue >> shift & 31;
    }
    async isFlashEncryptionKeyValid(loader) {
      const purposes = [];
      for (let i2 = 0; i2 <= this.EFUSE_MAX_KEY; i2++) {
        purposes.push(await this.getKeyBlockPurpose(loader, i2));
      }
      if (purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES128_KEY)) {
        return true;
      }
      if (purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES256_KEY_1) && purposes.some((p) => p === this.PURPOSE_VAL_XTS_AES256_KEY_2)) {
        return true;
      }
      const registerValue = await loader.readReg(this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_REG);
      return (registerValue >> this.EFUSE_FORCE_USE_KEY_MANAGER_KEY_SHIFT & this.FORCE_USE_KEY_MANAGER_VAL_XTS_AES_KEY) !== 0;
    }
    checkSpiConnection(loader, spiConnection) {
      if (!spiConnection.every((pin) => pin >= 0 && pin <= 60)) {
        throw new Error("SPI Pin numbers must be in the range 0-60.");
      }
      if (spiConnection.some((pin) => pin === 33 || pin === 34)) {
        loader.info("GPIO pins 33 and 34 are used by USB-Serial/JTAG, consider using other pins for SPI flash connection.");
      }
    }
    async postConnect(loader) {
      if (await loader.usesUsbOtg()) {
        loader.ESP_RAM_BLOCK = this.USB_RAM_BLOCK;
      }
    }
    async changeBaud(loader) {
      await loader.changeBaud();
    }
  };

  // node_modules/esptool-js/lib/targets/index.js
  init_esp82662();
  var CHIP_DEFS = {
    esp8266: new ESP8266ROM(),
    esp32: new ESP32ROM(),
    esp32s2: new ESP32S2ROM(),
    esp32s3: new ESP32S3ROM(),
    esp32s31: new ESP32S31ROM(),
    esp32c3: new ESP32C3ROM(),
    esp32c2: new ESP32C2ROM(),
    esp32c6: new ESP32C6ROM(),
    esp32c61: new ESP32C61ROM(),
    esp32c5: new ESP32C5ROM(),
    esp32e22: new ESP32E22ROM(),
    esp32h2: new ESP32H2ROM(),
    esp32h21: new ESP32H21ROM(),
    esp32p4: new ESP32P4ROM(),
    esp32h4: new ESP32H4ROM()
  };
  var CHIP_LIST = Object.keys(CHIP_DEFS);
  var ROM_LIST = Object.values(CHIP_DEFS);

  // node_modules/esptool-js/lib/types/securityInfo.js
  var SECURITY_INFO_FLAG_MAP = {
    SECURE_BOOT_EN: 1 << 0,
    SECURE_BOOT_AGGRESSIVE_REVOKE: 1 << 1,
    SECURE_DOWNLOAD_ENABLE: 1 << 2,
    SECURE_BOOT_KEY_REVOKE0: 1 << 3,
    SECURE_BOOT_KEY_REVOKE1: 1 << 4,
    SECURE_BOOT_KEY_REVOKE2: 1 << 5,
    SOFT_DIS_JTAG: 1 << 6,
    HARD_DIS_JTAG: 1 << 7,
    DIS_USB: 1 << 8,
    DIS_DOWNLOAD_DCACHE: 1 << 9,
    DIS_DOWNLOAD_ICACHE: 1 << 10
  };
  function parseSecurityFlags(flagsValue) {
    const parsedFlags = {};
    for (const flagName of Object.keys(SECURITY_INFO_FLAG_MAP)) {
      parsedFlags[flagName] = (flagsValue & SECURITY_INFO_FLAG_MAP[flagName]) !== 0;
    }
    return parsedFlags;
  }

  // node_modules/esptool-js/lib/esploader.js
  var ESPRESSIF_VID = 12346;
  var USB_JTAG_SERIAL_PID = 4097;
  async function magic2Chip(magic) {
    switch (magic) {
      case 15736195: {
        const { ESP32ROM: ESP32ROM2 } = await Promise.resolve().then(() => (init_esp322(), esp32_exports2));
        return new ESP32ROM2();
      }
      case 203546735:
      case 1867591791:
      case 2084675695: {
        const { ESP32C2ROM: ESP32C2ROM2 } = await Promise.resolve().then(() => (init_esp32c22(), esp32c2_exports2));
        return new ESP32C2ROM2();
      }
      case 1763790959:
      case 456216687:
      case 1216438383:
      case 1130455151: {
        const { ESP32C3ROM: ESP32C3ROM2 } = await Promise.resolve().then(() => (init_esp32c32(), esp32c3_exports2));
        return new ESP32C3ROM2();
      }
      case 752910447: {
        const { ESP32C6ROM: ESP32C6ROM2 } = await Promise.resolve().then(() => (init_esp32c62(), esp32c6_exports2));
        return new ESP32C6ROM2();
      }
      case 606167151:
      case 871374959:
      case 1333878895: {
        const { ESP32C61ROM: ESP32C61ROM2 } = await Promise.resolve().then(() => (init_esp32c612(), esp32c61_exports2));
        return new ESP32C61ROM2();
      }
      case 285294703:
      case 1675706479:
      case 1607549039:
      case 820080751: {
        const { ESP32C5ROM: ESP32C5ROM2 } = await Promise.resolve().then(() => (init_esp32c52(), esp32c5_exports2));
        return new ESP32C5ROM2();
      }
      case 3619110528:
      case 2548236392: {
        const { ESP32H2ROM: ESP32H2ROM2 } = await Promise.resolve().then(() => (init_esp32h22(), esp32h2_exports2));
        return new ESP32H2ROM2();
      }
      case 9: {
        const { ESP32S3ROM: ESP32S3ROM2 } = await Promise.resolve().then(() => (init_esp32s32(), esp32s3_exports2));
        return new ESP32S3ROM2();
      }
      case 1990: {
        const { ESP32S2ROM: ESP32S2ROM2 } = await Promise.resolve().then(() => (init_esp32s22(), esp32s2_exports2));
        return new ESP32S2ROM2();
      }
      case 4293968129: {
        const { ESP8266ROM: ESP8266ROM2 } = await Promise.resolve().then(() => (init_esp82662(), esp8266_exports2));
        return new ESP8266ROM2();
      }
      case 0:
      case 182303440:
      case 117676761: {
        const { ESP32P4ROM: ESP32P4ROM2 } = await Promise.resolve().then(() => (init_esp32p42(), esp32p4_exports2));
        return new ESP32P4ROM2();
      }
      default:
        return null;
    }
  }
  var ESPLoader = class {
    /**
     * Create a new ESPLoader to perform serial communication
     * such as read/write flash memory and registers using a LoaderOptions object.
     * @param {LoaderOptions} options - LoaderOptions object argument for ESPLoader.
     * ```
     * const myLoader = new ESPLoader({ transport: Transport, baudrate: number, terminal?: IEspLoaderTerminal });
     * ```
     */
    constructor(options) {
      var _a, _b, _c, _d, _e2, _f, _g, _h;
      this.ESP_RAM_BLOCK = 6144;
      this.ESP_FLASH_BEGIN = 2;
      this.ESP_FLASH_DATA = 3;
      this.ESP_FLASH_END = 4;
      this.ESP_MEM_BEGIN = 5;
      this.ESP_MEM_END = 6;
      this.ESP_MEM_DATA = 7;
      this.ESP_WRITE_REG = 9;
      this.ESP_READ_REG = 10;
      this.ESP_SPI_ATTACH = 13;
      this.ESP_CHANGE_BAUDRATE = 15;
      this.ESP_FLASH_DEFL_BEGIN = 16;
      this.ESP_FLASH_DEFL_DATA = 17;
      this.ESP_FLASH_DEFL_END = 18;
      this.ESP_SPI_FLASH_MD5 = 19;
      this.ESP_GET_SECURITY_INFO = 20;
      this.ESP_ERASE_FLASH = 208;
      this.ESP_ERASE_REGION = 209;
      this.ESP_READ_FLASH = 210;
      this.ESP_RUN_USER_CODE = 211;
      this.ESP_IMAGE_MAGIC = 233;
      this.ESP_CHECKSUM_MAGIC = 239;
      this.ROM_INVALID_RECV_MSG = 5;
      this.DEFAULT_TIMEOUT = 3e3;
      this.ERASE_REGION_TIMEOUT_PER_MB = 3e4;
      this.ERASE_WRITE_TIMEOUT_PER_MB = 4e4;
      this.MD5_TIMEOUT_PER_MB = 8e3;
      this.CHIP_ERASE_TIMEOUT = 12e4;
      this.FLASH_READ_TIMEOUT = 1e5;
      this.MAX_TIMEOUT = this.CHIP_ERASE_TIMEOUT * 2;
      this.WRITE_BLOCK_ATTEMPTS = 3;
      this.WRITE_BLOCK_RETRY_DELAY_MS = 150;
      this.SPI_ADDR_REG_MSB = true;
      this.CHIP_DETECT_MAGIC_REG_ADDR = 1073745920;
      this.DETECTED_FLASH_SIZES = {
        18: "256KB",
        19: "512KB",
        20: "1MB",
        21: "2MB",
        22: "4MB",
        23: "8MB",
        24: "16MB",
        25: "32MB",
        26: "64MB",
        27: "128MB",
        28: "256MB",
        32: "64MB",
        33: "128MB",
        34: "256MB",
        50: "256KB",
        51: "512KB",
        52: "1MB",
        53: "2MB",
        54: "4MB",
        55: "8MB",
        56: "16MB",
        57: "32MB",
        58: "64MB"
      };
      this.secureDownloadMode = false;
      this.securityInfoCache = null;
      this.romBaudrate = 115200;
      this.debugLogging = false;
      this.syncStubDetected = false;
      this.IS_STUB = false;
      this.FLASH_WRITE_SIZE = 16384;
      this.transport = options.transport;
      this.baudrate = options.baudrate;
      if (typeof options.romBaudrate !== "undefined") {
        this.romBaudrate = options.romBaudrate;
      }
      this.resetConstructors = {
        classicReset: (transport, resetDelay) => new ClassicReset(transport, resetDelay),
        customReset: (transport, sequenceString) => new CustomReset(transport, sequenceString),
        hardReset: (transport, usingUsbOtg) => new HardReset(transport, usingUsbOtg),
        usbJTAGSerialReset: (transport) => new UsbJtagSerialReset(transport)
      };
      if (options.serialOptions) {
        this.serialOptions = options.serialOptions;
      }
      if (options.terminal) {
        this.terminal = options.terminal;
        this.terminal.clean();
      }
      if (typeof options.debugLogging !== "undefined") {
        this.debugLogging = options.debugLogging;
      }
      if (options.port) {
        this.transport = new Transport(options.port);
      }
      if (typeof options.enableTracing !== "undefined") {
        this.transport.tracing = options.enableTracing;
      }
      if ((_a = options.resetConstructors) === null || _a === void 0 ? void 0 : _a.classicReset) {
        this.resetConstructors.classicReset = (_b = options.resetConstructors) === null || _b === void 0 ? void 0 : _b.classicReset;
      }
      if ((_c = options.resetConstructors) === null || _c === void 0 ? void 0 : _c.customReset) {
        this.resetConstructors.customReset = (_d = options.resetConstructors) === null || _d === void 0 ? void 0 : _d.customReset;
      }
      if ((_e2 = options.resetConstructors) === null || _e2 === void 0 ? void 0 : _e2.hardReset) {
        this.resetConstructors.hardReset = (_f = options.resetConstructors) === null || _f === void 0 ? void 0 : _f.hardReset;
      }
      if ((_g = options.resetConstructors) === null || _g === void 0 ? void 0 : _g.usbJTAGSerialReset) {
        this.resetConstructors.usbJTAGSerialReset = (_h = options.resetConstructors) === null || _h === void 0 ? void 0 : _h.usbJTAGSerialReset;
      }
      this.info("esptool.js");
      this.info("Serial port " + this.transport.getInfo());
    }
    /**
     * Write to ESP Loader constructor's terminal with or without new line.
     * @param {string} str - String to write.
     * @param {boolean} withNewline - Add new line at the end ?
     */
    write(str, withNewline = true) {
      if (this.terminal) {
        if (withNewline) {
          this.terminal.writeLine(str);
        } else {
          this.terminal.write(str);
        }
      } else {
        console.log(str);
      }
    }
    /**
     * Write error message to ESP Loader constructor's terminal with or without new line.
     * @param {string} str - String to write.
     * @param {boolean} withNewline - Add new line at the end ?
     */
    error(str, withNewline = true) {
      this.write(`Error: ${str}`, withNewline);
    }
    /**
     * Write information message to ESP Loader constructor's terminal with or without new line.
     * @param {string} str - String to write.
     * @param {boolean} withNewline - Add new line at the end ?
     */
    info(str, withNewline = true) {
      this.write(str, withNewline);
    }
    /**
     * Write debug message to ESP Loader constructor's terminal with or without new line.
     * @param {string} str - String to write.
     * @param {boolean} withNewline - Add new line at the end ?
     */
    debug(str, withNewline = true) {
      if (this.debugLogging) {
        this.write(`Debug: ${str}`, withNewline);
      }
    }
    /**
     * Convert short integer to byte array
     * @param {number} i - Number to convert.
     * @returns {Uint8Array} Byte array.
     */
    _shortToBytearray(i2) {
      return new Uint8Array([i2 & 255, i2 >> 8 & 255]);
    }
    /**
     * Convert an integer to byte array
     * @param {number} i - Number to convert.
     * @returns {ROM} The chip ROM class related to given magic hex number.
     */
    _intToByteArray(i2) {
      return new Uint8Array([i2 & 255, i2 >> 8 & 255, i2 >> 16 & 255, i2 >> 24 & 255]);
    }
    /**
     * Convert a byte array to integer.
     * @param {number} i - Number to convert.
     * @param {number} j - Number to convert.
     * @param {number} k - Number to convert.
     * @param {number} l - Number to convert.
     * @returns {number} Return a integer number.
     */
    _byteArrayToInt(i2, j2, k, l3) {
      return i2 | j2 << 8 | k << 16 | l3 << 24;
    }
    /**
     * Append a buffer array after another buffer array
     * @param {Uint8Array} arr1 - First array buffer.
     * @param {Uint8Array} arr2 - magic hex number to select ROM.
     * @returns {Uint8Array} Return a 8 bit unsigned array.
     */
    _appendArray(arr1, arr2) {
      const c2 = new Uint8Array(arr1.length + arr2.length);
      c2.set(arr1, 0);
      c2.set(arr2, arr1.length);
      return c2;
    }
    /**
     * Use the device serial port read function with given timeout to create a valid packet.
     * @param {number} op Operation number
     * @param {number} timeout timeout number in milliseconds
     * @returns {[number, Uint8Array]} valid response packet.
     */
    async readPacket(op = null, timeout = this.DEFAULT_TIMEOUT) {
      for (let i2 = 0; i2 < 100; i2++) {
        const p = await this.transport.read(timeout);
        if (!p || p.length < 8) {
          continue;
        }
        const resp = p[0];
        if (resp !== 1) {
          continue;
        }
        const opRet = p[1];
        const val = this._byteArrayToInt(p[4], p[5], p[6], p[7]);
        const data = p.slice(8);
        if (resp == 1) {
          if (op == null || opRet == op) {
            return [val, data];
          } else if (data[0] != 0 && data[1] == this.ROM_INVALID_RECV_MSG) {
            await this.transport.drainInput();
            throw new UnsupportedCommandError();
          }
        }
      }
      throw new ESPError("invalid response");
    }
    /**
     * Write a serial command to the chip
     * @param {number} op - Operation number
     * @param {Uint8Array} data - Unsigned 8 bit array
     * @param {number} chk - channel number
     * @param {boolean} waitResponse - wait for response ?
     * @param {number} timeout - timeout number in milliseconds
     * @returns {Promise<[number, Uint8Array]>} Return a number and a 8 bit unsigned integer array.
     */
    async command(op = null, data = new Uint8Array(0), chk = 0, waitResponse = true, timeout = this.DEFAULT_TIMEOUT) {
      if (op != null) {
        this.transport.flushInput();
        if (this.transport.tracing) {
          this.transport.trace(`command op:0x${op.toString(16).padStart(2, "0")} data len=${data.length} wait_response=${waitResponse ? 1 : 0} timeout=${(timeout / 1e3).toFixed(3)} data=${this.transport.hexConvert(data)}`);
        }
        const pkt = new Uint8Array(8 + data.length);
        pkt[0] = 0;
        pkt[1] = op;
        pkt[2] = this._shortToBytearray(data.length)[0];
        pkt[3] = this._shortToBytearray(data.length)[1];
        pkt[4] = this._intToByteArray(chk)[0];
        pkt[5] = this._intToByteArray(chk)[1];
        pkt[6] = this._intToByteArray(chk)[2];
        pkt[7] = this._intToByteArray(chk)[3];
        let i2;
        for (i2 = 0; i2 < data.length; i2++) {
          pkt[8 + i2] = data[i2];
        }
        await this.transport.write(pkt);
      }
      if (!waitResponse) {
        return [0, new Uint8Array(0)];
      }
      return this.readPacket(op, timeout);
    }
    /**
     * Read a register from chip.
     * @param {number} addr - Register address number
     * @param {number} timeout - Timeout in milliseconds (Default: 3000ms)
     * @returns {number} - Command number value
     */
    async readReg(addr, timeout = this.DEFAULT_TIMEOUT) {
      this.debug(`Read Register:${this.toHex(addr)}`);
      const pkt = this._intToByteArray(addr);
      const val = await this.command(this.ESP_READ_REG, pkt, void 0, void 0, timeout);
      this.debug(`Read Register Value:${val[0]}`);
      return val[0];
    }
    /**
     * Write a number value to register address in chip.
     * @param {number} addr - Register address number
     * @param {number} value - Number value to write in register
     * @param {number} mask - Hex number for mask
     * @param {number} delayUs Delay number
     * @param {number} delayAfterUs Delay after previous delay
     */
    async writeReg(addr, value, mask = 4294967295, delayUs = 0, delayAfterUs = 0) {
      let pkt = this._appendArray(this._intToByteArray(addr), this._intToByteArray(value));
      pkt = this._appendArray(pkt, this._intToByteArray(mask));
      pkt = this._appendArray(pkt, this._intToByteArray(delayUs));
      if (delayAfterUs > 0) {
        pkt = this._appendArray(pkt, this._intToByteArray(this.chip.UART_DATE_REG_ADDR));
        pkt = this._appendArray(pkt, this._intToByteArray(0));
        pkt = this._appendArray(pkt, this._intToByteArray(0));
        pkt = this._appendArray(pkt, this._intToByteArray(delayAfterUs));
      }
      await this.checkCommand("write target memory", this.ESP_WRITE_REG, pkt);
    }
    /**
     * Sync chip by sending sync command.
     * @returns {[number, Uint8Array]} Command result
     */
    async sync() {
      this.debug("Sync");
      const cmd = new Uint8Array(36);
      let i2;
      cmd[0] = 7;
      cmd[1] = 7;
      cmd[2] = 18;
      cmd[3] = 32;
      for (i2 = 0; i2 < 32; i2++) {
        cmd[4 + i2] = 85;
      }
      try {
        let resp = await this.command(8, cmd, void 0, void 0, 100);
        this.syncStubDetected = resp[0] === 0;
        for (let i3 = 0; i3 < 7; i3++) {
          resp = await this.readPacket(8, 100);
          this.syncStubDetected = this.syncStubDetected && resp[0] === 0;
        }
        return resp;
      } catch (e2) {
        this.debug("Sync err " + e2);
        throw e2;
      }
    }
    /**
     * Attempt to connect to the chip by sending a reset sequence and later a sync command.
     * @param {string} mode - Reset mode to use
     * @param {ResetStrategy} resetStrategy - Reset strategy class to use for connect
     * @returns {string} - Returns 'success' or 'error' message.
     */
    async _connectAttempt(mode = "default_reset", resetStrategy) {
      this.debug("_connect_attempt " + mode);
      if (resetStrategy) {
        await resetStrategy.reset();
      }
      const readBytes = this.transport.peek();
      const binaryString = Array.from(readBytes, (byte) => String.fromCharCode(byte)).join("");
      const regex = /boot:(0x[0-9a-fA-F]+)([\s\S]*?waiting for download)?/;
      const match = binaryString.match(regex);
      let bootLogDetected = false, bootMode = "", downloadMode = false;
      if (match) {
        bootLogDetected = true;
        bootMode = match[1];
        downloadMode = !!match[2];
      }
      this.debug(`bootMode:${bootMode} downloadMode:${downloadMode}`);
      let lastError = "";
      for (let i2 = 0; i2 < 5; i2++) {
        try {
          this.debug(`Sync connect attempt ${i2}`);
          this.transport.flushInput();
          const resp = await this.sync();
          this.debug(resp[0].toString());
          return "success";
        } catch (error) {
          this.debug(`Error at sync ${error}`);
          if (error instanceof Error) {
            lastError = error.message;
          } else if (typeof error === "string") {
            lastError = error;
          } else {
            lastError = JSON.stringify(error);
          }
        }
      }
      if (bootLogDetected) {
        lastError = `Wrong boot mode detected (${bootMode}).
        This chip needs to be in download mode.`;
        if (downloadMode) {
          lastError = `Download mode successfully detected, but getting no sync reply:
           The serial TX path seems to be down.`;
        }
      }
      return lastError;
    }
    /**
     * True when Web Serial reports Espressif USB-Serial/JTAG VID/PID.
     * Safe before chip identify/sync (no register reads).
     */
    isUsbJtagSerialPort() {
      return this.transport.getVid() === ESPRESSIF_VID && this.transport.getPid() === USB_JTAG_SERIAL_PID;
    }
    /**
     * True if the host sees this port as Espressif USB-OTG (VID/PID match).
     * Falls back to the chip UARTDEV_BUF_NO helper when Web Serial omits IDs
     * or the USB product ID was customized.
     */
    async usesUsbOtg() {
      const vid = this.transport.getVid();
      const pid = this.transport.getPid();
      if (vid === ESPRESSIF_VID && this.chip.IMAGE_CHIP_ID != null && pid === this.chip.IMAGE_CHIP_ID) {
        return true;
      }
      if (vid === ESPRESSIF_VID && pid === USB_JTAG_SERIAL_PID) {
        return false;
      }
      if (vid !== void 0 && vid !== ESPRESSIF_VID) {
        return false;
      }
      if (typeof this.chip.usesUsbOtg === "function") {
        return await this.chip.usesUsbOtg(this);
      }
      if (typeof this.chip.usingUsbOtg === "function") {
        return await this.chip.usingUsbOtg(this);
      }
      return false;
    }
    /**
     * Cap FLASH_WRITE_SIZE to USB_RAM_BLOCK when the stub is talking over
     * USB-OTG. Matches esptool.py's stub USB buffer limit; USB-Serial/JTAG
     * and USB-UART bridges keep the 16 KB default.
     */
    async applyUsbFlashWriteSize() {
      const usbRamBlock = this.chip.USB_RAM_BLOCK;
      if (!usbRamBlock) {
        return;
      }
      if (await this.usesUsbOtg()) {
        this.FLASH_WRITE_SIZE = usbRamBlock;
        this.debug(`Using USB_RAM_BLOCK (0x${usbRamBlock.toString(16)}) for FLASH_WRITE_SIZE (USB-OTG)`);
      }
    }
    /**
     * Constructs a sequence of reset strategies based on the OS,
     * used ESP chip, external settings, and environment variables.
     * Returns a tuple of one or more reset strategies to be tried sequentially.
     * @param {string} mode - Reset mode to use
     * @returns {ResetStrategy[]} - Array of reset strategies
     */
    constructResetSequence(mode) {
      if (mode === "no_reset") {
        return [];
      }
      if (mode === "usb_reset" || this.isUsbJtagSerialPort()) {
        if (this.resetConstructors.usbJTAGSerialReset) {
          this.debug("using USB JTAG Serial Reset");
          return [this.resetConstructors.usbJTAGSerialReset(this.transport)];
        }
      } else {
        const DEFAULT_RESET_DELAY = 50;
        const EXTRA_DELAY = DEFAULT_RESET_DELAY + 500;
        if (this.resetConstructors.classicReset) {
          this.debug("using Classic Serial Reset");
          return [
            this.resetConstructors.classicReset(this.transport, DEFAULT_RESET_DELAY),
            this.resetConstructors.classicReset(this.transport, EXTRA_DELAY)
          ];
        }
      }
      return [];
    }
    /**
     * Open the serial port and sync with the ROM bootloader.
     * Does not identify the chip.
     * @param {Before} mode - Reset mode to use. Example: 'default_reset' | 'no_reset'
     * @param {number} attempts - Number of connection attempts
     */
    async openAndSync(mode, attempts) {
      this.securityInfoCache = null;
      let resp;
      this.info("Connecting...", false);
      await this.transport.connect(this.romBaudrate, this.serialOptions);
      this.transport.readLoop();
      const resetSequences = this.constructResetSequence(mode);
      for (let i2 = 0; i2 < attempts; i2++) {
        const resetSequence = resetSequences.length > 0 ? resetSequences[i2 % resetSequences.length] : null;
        resp = await this._connectAttempt(mode, resetSequence);
        if (resp === "success") {
          break;
        }
      }
      if (resp !== "success") {
        throw new ESPError("Failed to connect with the device");
      }
      this.debug("Connect attempt successful.");
      this.info("\n\r", false);
    }
    /**
     * Perform a connection to chip.
     * @param {string} mode - Reset mode to use. Example: 'default_reset' | 'no_reset'
     * @param {number} attempts - Number of connection attempts
     * @param {boolean} detecting - Detect the connected chip
     */
    async connect(mode = "default_reset", attempts = 7, detecting = true) {
      await this.openAndSync(mode, attempts);
      if (!detecting) {
        return;
      }
      this.info("Detecting chip type... ");
      try {
        this.applyDetectedChip(await this.identifyChip());
      } catch (error) {
        if (error instanceof UnexpectedChipIdError || error instanceof UnexpectedChipMagicError) {
          throw error;
        }
        if (!(error instanceof ESPError)) {
          throw error;
        }
        this.info(" Autodetection failed, trying again...");
        await this.transport.disconnect();
        await this.openAndSync(mode, attempts);
        this.info("Detecting chip type... ");
        this.applyDetectedChip(await this.identifyChipByMagic());
      }
    }
    /**
     * Identify the connected chip using GET_SECURITY_INFO chip-id, then magic-register fallback.
     * @returns {Promise<ROM>} Detected chip ROM
     */
    async identifyChip() {
      try {
        const chipId = await this.getChipId();
        const chip = this.romFromChipId(chipId);
        if (chip === null) {
          throw new UnexpectedChipIdError(chipId);
        }
        await this.readSecureDownloadMode();
        return chip;
      } catch (error) {
        if (error instanceof UnexpectedChipIdError) {
          throw error;
        }
        if (error instanceof UnsupportedCommandError || error instanceof MissingChipIdError) {
          this.debug("GET_SECURITY_INFO not supported, falling back to magic value");
        } else {
          throw error;
        }
      }
      return this.identifyChipByMagic();
    }
    /**
     * Map a GET_SECURITY_INFO chip ID to a registered ROM instance.
     * @param {number} chipId Chip ID from GET_SECURITY_INFO
     * @returns {ROM | null} Matching ROM, or null if the ID is unknown
     */
    romFromChipId(chipId) {
      for (const cls of ROM_LIST) {
        if (cls.USES_MAGIC_VALUE) {
          continue;
        }
        if (chipId === cls.IMAGE_CHIP_ID) {
          return cls;
        }
      }
      return null;
    }
    /**
     * Read GET_SECURITY_INFO flags and update secure download mode.
     * @returns {Promise<boolean>} Whether secure download mode is enabled
     */
    async readSecureDownloadMode() {
      const securityInfo = await this.getSecurityInfo();
      this.secureDownloadMode = securityInfo.parsedFlags.SECURE_DOWNLOAD_ENABLE;
      return this.secureDownloadMode;
    }
    /**
     * Identify the chip from the magic register, or ESP32-S2 in secure download mode.
     * @returns {Promise<ROM>} Detected chip ROM
     */
    async identifyChipByMagic() {
      try {
        return await this.chipFromMagicValue();
      } catch (error) {
        if (error instanceof UnsupportedCommandError) {
          await this.readSecureDownloadMode();
          return CHIP_DEFS.esp32s2;
        }
        throw error;
      }
    }
    /**
     * Store the detected ROM on the loader.
     * @param {ROM} chip Detected chip ROM
     */
    applyDetectedChip(chip) {
      this.chip = chip;
      if (chip.SPI_ADDR_REG_MSB !== void 0) {
        this.SPI_ADDR_REG_MSB = chip.SPI_ADDR_REG_MSB;
      }
    }
    async chipFromMagicValue() {
      const chipMagicValue = await this.readReg(this.CHIP_DETECT_MAGIC_REG_ADDR) >>> 0;
      this.debug("Chip Magic " + chipMagicValue.toString(16));
      const chip = await magic2Chip(chipMagicValue);
      if (chip === null) {
        throw new UnexpectedChipMagicError(chipMagicValue);
      }
      return chip;
    }
    /**
     * Read GET_SECURITY_INFO (0x14): flags, flash crypt count, key purposes, chip id, API version.
     * Tries the 20-byte layout first (ESP32-S3 and later), then 12 bytes (ESP32-S2).
     * @param {boolean} cache Return a previously parsed result when available
     * @returns {Promise<SecurityInfo>} Parsed security information
     */
    async getSecurityInfo(cache = true) {
      if (cache && this.securityInfoCache !== null) {
        return this.securityInfoCache;
      }
      let res;
      let esp32s2 = false;
      try {
        res = await this.checkCommand("get security info", this.ESP_GET_SECURITY_INFO, new Uint8Array(0), 0, 20);
      } catch (error) {
        if (error instanceof UnsupportedCommandError) {
          throw error;
        }
        res = await this.checkCommand("get security info", this.ESP_GET_SECURITY_INFO, new Uint8Array(0), 0, 12);
        esp32s2 = true;
      }
      const flags = this._byteArrayToInt(res[0], res[1], res[2], res[3]) >>> 0;
      const securityInfo = {
        flags,
        flashCryptCnt: res[4],
        keyPurposes: Array.from(res.slice(5, 12)),
        chipId: esp32s2 ? null : this._byteArrayToInt(res[12], res[13], res[14], res[15]) >>> 0,
        apiVersion: esp32s2 ? null : this._byteArrayToInt(res[16], res[17], res[18], res[19]) >>> 0,
        parsedFlags: parseSecurityFlags(flags)
      };
      this.securityInfoCache = securityInfo;
      return securityInfo;
    }
    /**
     * Get the CHIP ID from ESP_GET_SECURITY_INFO.
     * @returns {number} Chip ID number
     */
    async getChipId() {
      const chipId = (await this.getSecurityInfo()).chipId;
      if (chipId === null) {
        throw new MissingChipIdError();
      }
      this.debug("get_chip_id " + chipId.toString(16));
      return chipId;
    }
    /**
     * Connect and detect the existing chip.
     * @param {string} mode Reset mode to use for connection.
     * @param {number} attempts - Number of connection attempts
     */
    async detectChip(mode = "default_reset", attempts = 7) {
      await this.connect(mode, attempts, true);
      if (this.chip != null) {
        this.info(this.chip.CHIP_NAME);
      } else {
        this.info("unknown chip! detectchip has failed.");
      }
    }
    /**
     * Execute the command and check the command response.
     * @param {string} opDescription Command operation description.
     * @param {number} op Command operation number
     * @param {Uint8Array} data Command value
     * @param {number} chk Checksum to use
     * @param {number} responseDataLength Length of the response data to expect
     * @param {number} timeout TImeout number in milliseconds (ms)
     * @returns {number} Command result
     */
    async checkCommand(opDescription = "", op = null, data = new Uint8Array(0), chk = 0, responseDataLength = 0, timeout = this.DEFAULT_TIMEOUT) {
      this.debug("check_command " + opDescription);
      const STATUS_BYTES_LENGTH = 2;
      const resp = await this.command(op, data, chk, void 0, timeout);
      if (resp && resp[1] && resp[1].length < responseDataLength + STATUS_BYTES_LENGTH) {
        const statusBytes2 = resp[1].slice(0, 2);
        if (statusBytes2[0] !== 0) {
          throw new ESPError(`Failed to ${opDescription} failed with status ${statusBytes2}`);
        } else {
          throw new ESPError(`Failed to ${opDescription}.
 Only got ${resp[1].length} bytes of data.`);
        }
      }
      const statusBytes = resp[1].slice(responseDataLength, responseDataLength + STATUS_BYTES_LENGTH);
      if (statusBytes[0] !== 0) {
        throw new ESPError(`Failed to ${opDescription} failed with status ${statusBytes}`);
      }
      if (responseDataLength > 0) {
        return resp[1].slice(0, responseDataLength);
      } else {
        return resp[0];
      }
    }
    /**
     * Start downloading an application image to RAM
     * @param {number} size Image size number
     * @param {number} blocks Number of data blocks
     * @param {number} blocksize Size of each data block
     * @param {number} offset Image offset number
     */
    async memBegin(size2, blocks, blocksize, offset) {
      if (this.IS_STUB) {
        const loadStart = offset;
        const loadEnd = offset + size2;
        const chipRevision = this.chip.getChipRevision ? await this.chip.getChipRevision(this) : void 0;
        const stub = await getStubJsonByChipName(this.chip.CHIP_NAME, chipRevision);
        if (stub) {
          const areasToCheck = [
            [stub.bss_start || stub.data_start, stub.data_start + stub.decodedData.length],
            [stub.text_start, stub.text_start + stub.decodedText.length]
          ];
          for (const [stubStart, stubEnd] of areasToCheck) {
            if (loadStart < stubEnd && loadEnd > stubStart) {
              throw new ESPError(`Software loader is resident at 0x${stubStart.toString(16).padStart(8, "0")}-0x${stubEnd.toString(16).padStart(8, "0")}.
            Can't load binary at overlapping address range 0x${loadStart.toString(16).padStart(8, "0")}-0x${loadEnd.toString(16).padStart(8, "0")}.
            Either change binary loading address, or use the no-stub option to disable the software loader.`);
            }
          }
        }
      }
      this.debug("mem_begin " + size2 + " " + blocks + " " + blocksize + " " + offset.toString(16));
      let pkt = this._appendArray(this._intToByteArray(size2), this._intToByteArray(blocks));
      pkt = this._appendArray(pkt, this._intToByteArray(blocksize));
      pkt = this._appendArray(pkt, this._intToByteArray(offset));
      await this.checkCommand("enter RAM download mode", this.ESP_MEM_BEGIN, pkt);
    }
    /**
     * Get the checksum for given unsigned 8-bit array
     * @param {Uint8Array} data Unsigned 8-bit integer array
     * @param {number} state Initial checksum
     * @returns {number} - Array checksum
     */
    checksum(data, state = this.ESP_CHECKSUM_MAGIC) {
      for (let i2 = 0; i2 < data.length; i2++) {
        state ^= data[i2];
      }
      return state;
    }
    /**
     * Send a block of image to RAM
     * @param {Uint8Array} buffer Unsigned 8-bit array
     * @param {number} seq Sequence number
     */
    async memBlock(buffer, seq) {
      let pkt = this._appendArray(this._intToByteArray(buffer.length), this._intToByteArray(seq));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, buffer);
      const checksum2 = this.checksum(buffer);
      await this.checkCommand("write to target RAM", this.ESP_MEM_DATA, pkt, checksum2);
    }
    /**
     * Leave RAM download mode and run application
     * @param {number} entrypoint - Entrypoint number
     */
    async memFinish(entrypoint) {
      const isEntry = entrypoint === 0 ? 1 : 0;
      const pkt = this._appendArray(this._intToByteArray(isEntry), this._intToByteArray(entrypoint));
      await this.checkCommand("leave RAM download mode", this.ESP_MEM_END, pkt, void 0, void 0, 200);
    }
    /**
     * Configure SPI flash pins
     * @param {number} hspiArg -  Argument for SPI attachment
     */
    async flashSpiAttach(hspiArg) {
      const pkt = this._intToByteArray(hspiArg);
      await this.checkCommand("configure SPI flash pins", this.ESP_SPI_ATTACH, pkt);
    }
    /**
     * Scale timeouts which are size-specific.
     * @param {number} secondsPerMb Seconds per megabytes as number
     * @param {number} sizeBytes Size bytes number
     * @returns {number} - Scaled timeout for specified size.
     */
    timeoutPerMb(secondsPerMb, sizeBytes) {
      const result = secondsPerMb * (sizeBytes / 1e6);
      if (result < 3e3) {
        return 3e3;
      } else {
        return result;
      }
    }
    /**
     * Start downloading to Flash (performs an erase)
     * @param {number} size Size to erase
     * @param {number} offset Offset to erase
     * @returns {number} Number of blocks (of size self.FLASH_WRITE_SIZE) to write.
     */
    async flashBegin(size2, offset) {
      const numBlocks = Math.floor((size2 + this.FLASH_WRITE_SIZE - 1) / this.FLASH_WRITE_SIZE);
      const eraseSize = this.chip.getEraseSize(offset, size2);
      const d2 = /* @__PURE__ */ new Date();
      const t1 = d2.getTime();
      let timeout = 3e3;
      if (this.IS_STUB == false) {
        timeout = this.timeoutPerMb(this.ERASE_REGION_TIMEOUT_PER_MB, size2);
      }
      this.debug("flash begin " + eraseSize + " " + numBlocks + " " + this.FLASH_WRITE_SIZE + " " + offset + " " + size2);
      let pkt = this._appendArray(this._intToByteArray(eraseSize), this._intToByteArray(numBlocks));
      pkt = this._appendArray(pkt, this._intToByteArray(this.FLASH_WRITE_SIZE));
      pkt = this._appendArray(pkt, this._intToByteArray(offset));
      if (this.IS_STUB == false) {
        pkt = this._appendArray(pkt, this._intToByteArray(0));
      }
      await this.checkCommand("enter Flash download mode", this.ESP_FLASH_BEGIN, pkt, void 0, void 0, timeout);
      const t2 = d2.getTime();
      if (size2 != 0 && this.IS_STUB == false) {
        this.info("Took " + (t2 - t1) / 1e3 + "." + (t2 - t1) % 1e3 + "s to erase flash block");
      }
      return numBlocks;
    }
    /**
     * Start downloading compressed data to Flash (performs an erase)
     * @param {number} size Write size
     * @param {number} compsize Compressed size
     * @param {number} offset Offset for write
     * @returns {number} Returns number of blocks (size self.FLASH_WRITE_SIZE) to write.
     */
    async flashDeflBegin(size2, compsize, offset) {
      const numBlocks = Math.floor((compsize + this.FLASH_WRITE_SIZE - 1) / this.FLASH_WRITE_SIZE);
      const eraseBlocks = Math.floor((size2 + this.FLASH_WRITE_SIZE - 1) / this.FLASH_WRITE_SIZE);
      const d2 = /* @__PURE__ */ new Date();
      const t1 = d2.getTime();
      let writeSize, timeout;
      if (this.IS_STUB) {
        writeSize = size2;
        timeout = this.DEFAULT_TIMEOUT;
      } else {
        writeSize = eraseBlocks * this.FLASH_WRITE_SIZE;
        timeout = this.timeoutPerMb(this.ERASE_REGION_TIMEOUT_PER_MB, writeSize);
      }
      this.info("Compressed " + size2 + " bytes to " + compsize + "...");
      let pkt = this._appendArray(this._intToByteArray(writeSize), this._intToByteArray(numBlocks));
      pkt = this._appendArray(pkt, this._intToByteArray(this.FLASH_WRITE_SIZE));
      pkt = this._appendArray(pkt, this._intToByteArray(offset));
      if ((this.chip.CHIP_NAME === "ESP32-S2" || this.chip.CHIP_NAME === "ESP32-S3" || this.chip.CHIP_NAME === "ESP32-C3" || this.chip.CHIP_NAME === "ESP32-C2") && this.IS_STUB === false) {
        pkt = this._appendArray(pkt, this._intToByteArray(0));
      }
      await this.checkCommand("enter compressed flash mode", this.ESP_FLASH_DEFL_BEGIN, pkt, void 0, void 0, timeout);
      const t2 = d2.getTime();
      if (size2 != 0 && this.IS_STUB === false) {
        this.info("Took " + (t2 - t1) / 1e3 + "." + (t2 - t1) % 1e3 + "s to erase flash block");
      }
      return numBlocks;
    }
    /**
     * Write block to flash, retry up to WRITE_BLOCK_ATTEMPTS times on failure.
     * @param {Uint8Array} data Unsigned 8-bit array data.
     * @param {number} seq Sequence number
     * @param {number} timeout Timeout in milliseconds (ms)
     * @returns {Promise<void>} Promise that resolves when the block is written.
     */
    async flashBlock(data, seq, timeout) {
      let pkt = this._appendArray(this._intToByteArray(data.length), this._intToByteArray(seq));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, data);
      const checksum2 = this.checksum(data);
      for (let attemptsLeft = this.WRITE_BLOCK_ATTEMPTS - 1; attemptsLeft >= 0; attemptsLeft--) {
        try {
          await this.checkCommand("write to target Flash after seq " + seq, this.ESP_FLASH_DATA, pkt, checksum2, void 0, timeout);
          return;
        } catch (e2) {
          if (attemptsLeft === 0) {
            throw e2;
          }
          this.debug(`Block ${seq} write failed (${e2}), retrying with ${attemptsLeft} attempts left...`);
          await sleep(this.WRITE_BLOCK_RETRY_DELAY_MS);
        }
      }
    }
    /**
     * Write compressed block to flash, retry up to WRITE_BLOCK_ATTEMPTS times on failure.
     * @param {Uint8Array} data Unsigned int 8-bit array data to write
     * @param {number} seq Sequence number
     * @param {number} timeout Timeout in milliseconds (ms)
     */
    async flashDeflBlock(data, seq, timeout) {
      let pkt = this._appendArray(this._intToByteArray(data.length), this._intToByteArray(seq));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, data);
      const checksum2 = this.checksum(data);
      this.debug(`flash_defl_block ${Array.from(data.slice(0, 2)).map((b2) => b2.toString(16)).join(" ")}`);
      for (let attemptsLeft = this.WRITE_BLOCK_ATTEMPTS - 1; attemptsLeft >= 0; attemptsLeft--) {
        try {
          await this.checkCommand("write compressed data to flash after seq " + seq, this.ESP_FLASH_DEFL_DATA, pkt, checksum2, void 0, timeout);
          return;
        } catch (e2) {
          if (attemptsLeft === 0) {
            throw e2;
          }
          this.debug(`Compressed block ${seq} write failed (${e2}), retrying with ${attemptsLeft} attempts left...`);
          await sleep(this.WRITE_BLOCK_RETRY_DELAY_MS);
        }
      }
    }
    /**
     * Leave flash mode and run/reboot
     * @param {boolean} reboot Reboot after leaving flash mode ?
     * @param {number} timeout Timeout in milliseconds (ms)
     * @returns {Promise<void>} Promise that resolves when the flash mode is left.
     */
    async flashFinish(reboot = false, timeout = this.DEFAULT_TIMEOUT) {
      const val = reboot ? 0 : 1;
      const pkt = this._intToByteArray(val);
      await this.checkCommand("leave Flash mode", this.ESP_FLASH_END, pkt, void 0, void 0, timeout);
    }
    /**
     * Leave compressed flash mode and run/reboot
     * @param {boolean} reboot Reboot after leaving flash mode ?
     * @param {number} timeout Timeout in milliseconds (ms)
     * @returns {Promise<void>} Promise that resolves when the compressed flash mode is left.
     */
    async flashDeflFinish(reboot = false, timeout = this.DEFAULT_TIMEOUT) {
      const val = reboot ? 0 : 1;
      const pkt = this._intToByteArray(val);
      await this.checkCommand("leave compressed flash mode", this.ESP_FLASH_DEFL_END, pkt, void 0, void 0, timeout);
    }
    /**
     * Run an arbitrary SPI flash command.
     *
     * This function uses the "USR_COMMAND" functionality in the ESP
     * SPI hardware, rather than the precanned commands supported by
     * hardware. So the value of spiflashCommand is an actual command
     * byte, sent over the wire.
     *
     * After writing command byte, writes 'data' to MOSI and then
     * reads back 'readBits' of reply on MISO. Result is a number.
     * @param {number} spiflashCommand Command to execute in SPI
     * @param {Uint8Array} data Data to send
     * @param {number} readBits Number of bits to read
     * @param {number} addr Address to use
     * @param {number} addrLen Length of address
     * @param {number} dummyLen length of dummy
     * @returns {number} Register SPI_W0_REG value
     */
    async runSpiflashCommand(spiflashCommand, data, readBits, addr = null, addrLen = 0, dummyLen = 0) {
      const SPI_USR_COMMAND = 1 << 31;
      const SPI_USR_ADDR = 1 << 30;
      const SPI_USR_DUMMY = 1 << 29;
      const SPI_USR_MISO = 1 << 28;
      const SPI_USR_MOSI = 1 << 27;
      const base = this.chip.SPI_REG_BASE;
      const SPI_CMD_REG = base + 0;
      const SPI_ADDR_REG = base + 4;
      const SPI_USR_REG = base + this.chip.SPI_USR_OFFS;
      const SPI_USR1_REG = base + this.chip.SPI_USR1_OFFS;
      const SPI_USR2_REG = base + this.chip.SPI_USR2_OFFS;
      const SPI_W0_REG = base + this.chip.SPI_W0_OFFS;
      let setDataLengths;
      if (this.chip.SPI_MOSI_DLEN_OFFS != null) {
        setDataLengths = async (mosiBits, misoBits) => {
          const SPI_MOSI_DLEN_REG = base + this.chip.SPI_MOSI_DLEN_OFFS;
          const SPI_MISO_DLEN_REG = base + this.chip.SPI_MISO_DLEN_OFFS;
          if (mosiBits > 0) {
            await this.writeReg(SPI_MOSI_DLEN_REG, mosiBits - 1);
          }
          if (misoBits > 0) {
            await this.writeReg(SPI_MISO_DLEN_REG, misoBits - 1);
          }
          let flags2 = 0;
          if (dummyLen > 0) {
            flags2 |= dummyLen - 1;
          }
          if (addrLen > 0) {
            flags2 |= addrLen - 1 << SPI_USR_ADDR_LEN_SHIFT;
          }
          if (flags2) {
            await this.writeReg(SPI_USR1_REG, flags2);
          }
        };
      } else {
        setDataLengths = async (mosiBits, misoBits) => {
          const SPI_DATA_LEN_REG = SPI_USR1_REG;
          const SPI_MOSI_BITLEN_S = 17;
          const SPI_MISO_BITLEN_S = 8;
          const mosiMask = mosiBits === 0 ? 0 : mosiBits - 1;
          const misoMask = misoBits === 0 ? 0 : misoBits - 1;
          let flags2 = misoMask << SPI_MISO_BITLEN_S | mosiMask << SPI_MOSI_BITLEN_S;
          if (dummyLen > 0) {
            flags2 |= dummyLen - 1;
          }
          if (addrLen > 0) {
            flags2 |= addrLen - 1 << SPI_USR_ADDR_LEN_SHIFT;
          }
          await this.writeReg(SPI_DATA_LEN_REG, flags2);
        };
      }
      const SPI_CMD_USR = 1 << 18;
      const SPI_USR2_COMMAND_LEN_SHIFT = 28;
      const SPI_USR_ADDR_LEN_SHIFT = 26;
      if (readBits > 32) {
        throw new ESPError("Reading more than 32 bits back from a SPI flash operation is unsupported");
      }
      if (data.length > 64) {
        throw new ESPError("Writing more than 64 bytes of data with one SPI command is unsupported");
      }
      const dataBits = data.length * 8;
      const oldSpiUsr = await this.readReg(SPI_USR_REG);
      const oldSpiUsr2 = await this.readReg(SPI_USR2_REG);
      let flags = SPI_USR_COMMAND;
      if (readBits > 0) {
        flags |= SPI_USR_MISO;
      }
      if (dataBits > 0) {
        flags |= SPI_USR_MOSI;
      }
      if (addrLen > 0) {
        flags |= SPI_USR_ADDR;
      }
      if (dummyLen > 0) {
        flags |= SPI_USR_DUMMY;
      }
      await setDataLengths(dataBits, readBits);
      await this.writeReg(SPI_USR_REG, flags);
      let val = 7 << SPI_USR2_COMMAND_LEN_SHIFT | spiflashCommand;
      await this.writeReg(SPI_USR2_REG, val);
      if (addr && addrLen > 0) {
        if (this.SPI_ADDR_REG_MSB) {
          addr = addr << 32 - addrLen;
        }
        await this.writeReg(SPI_ADDR_REG, addr);
      }
      if (dataBits == 0) {
        await this.writeReg(SPI_W0_REG, 0);
      } else {
        data = padTo(data, 4, 0);
        const words = [];
        for (let i3 = 0; i3 < data.length; i3 += 4) {
          words.push((data[i3] | data[i3 + 1] << 8 | data[i3 + 2] << 16 | data[i3 + 3] << 24) >>> 0);
        }
        let nextReg = SPI_W0_REG;
        for (const word of words) {
          await this.writeReg(nextReg, word);
          nextReg += 4;
        }
      }
      await this.writeReg(SPI_CMD_REG, SPI_CMD_USR);
      let i2;
      for (i2 = 0; i2 < 10; i2++) {
        val = await this.readReg(SPI_CMD_REG) & SPI_CMD_USR;
        if (val == 0) {
          break;
        }
      }
      if (i2 === 10) {
        throw new ESPError("SPI command did not complete in time");
      }
      const status = await this.readReg(SPI_W0_REG);
      await this.writeReg(SPI_USR_REG, oldSpiUsr);
      await this.writeReg(SPI_USR2_REG, oldSpiUsr2);
      return status;
    }
    /**
     * Read flash id by executing the SPIFLASH_RDID flash command.
     * @returns {Promise<number>} Register SPI_W0_REG value
     */
    async readFlashId() {
      const SPIFLASH_RDID = 159;
      const pkt = new Uint8Array(0);
      return await this.runSpiflashCommand(SPIFLASH_RDID, pkt, 24);
    }
    /**
     * Execute the erase flash command
     * @returns {Promise<number | Uint8Array>} Erase flash command result
     */
    async eraseFlash() {
      this.info("Erasing flash (this may take a while)...");
      let d2 = /* @__PURE__ */ new Date();
      const t1 = d2.getTime();
      const ret = await this.checkCommand("erase flash", this.ESP_ERASE_FLASH, void 0, void 0, void 0, this.CHIP_ERASE_TIMEOUT);
      d2 = /* @__PURE__ */ new Date();
      const t2 = d2.getTime();
      this.info("Chip erase completed successfully in " + (t2 - t1) / 1e3 + "s");
      return ret;
    }
    /**
     * Convert a number or unsigned 8-bit array to hex string
     * @param {number | Uint8Array } buffer Data to convert to hex string.
     * @returns {string} A hex string
     */
    toHex(buffer) {
      return Array.prototype.map.call(buffer, (x2) => ("00" + x2.toString(16)).slice(-2)).join("");
    }
    /**
     * Calculate the MD5 Checksum command
     * @param {number} addr Address number
     * @param {number} size Package size
     * @returns {string} MD5 Checksum string
     */
    async flashMd5sum(addr, size2) {
      const timeout = this.timeoutPerMb(this.MD5_TIMEOUT_PER_MB, size2);
      let pkt = this._appendArray(this._intToByteArray(addr), this._intToByteArray(size2));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      pkt = this._appendArray(pkt, this._intToByteArray(0));
      const RESP_DATA_LEN = 32;
      const RESP_DATA_LEN_STUB = 16;
      const RESP_DATA_LEN_TO_USE = this.IS_STUB ? RESP_DATA_LEN_STUB : RESP_DATA_LEN;
      const res = await this.checkCommand("calculate md5sum", this.ESP_SPI_FLASH_MD5, pkt, void 0, RESP_DATA_LEN_TO_USE, timeout);
      const strmd5 = this.toHex(res);
      return strmd5;
    }
    /**
     * Read data from flash memory of the chip.
     * This function reads a specified amount of data from the flash memory starting at a given address.
     * It sends a read command to the chip and processes the response packets until the requested size is read.
     * @param {number} addr - The starting address in flash memory to read from.
     * @param {number} size - The number of bytes to read from flash memory.
     * @param {FlashReadCallback} onPacketReceived - Optional callback function to handle each received packet.
     * @returns {Promise<Uint8Array>} A promise that resolves to the data read from flash memory as a Uint8Array.
     * @throws {ESPError} If the read operation fails or an unexpected response is received.
     */
    async readFlash(addr, size2, onPacketReceived = null) {
      let pkt = this._appendArray(this._intToByteArray(addr), this._intToByteArray(size2));
      pkt = this._appendArray(pkt, this._intToByteArray(4096));
      pkt = this._appendArray(pkt, this._intToByteArray(1024));
      const res = await this.checkCommand("read flash", this.ESP_READ_FLASH, pkt);
      if (res != 0) {
        throw new ESPError("Failed to read memory: " + res);
      }
      let resp = new Uint8Array(0);
      while (resp.length < size2) {
        const packet = await this.transport.read(this.FLASH_READ_TIMEOUT);
        if (packet instanceof Uint8Array) {
          if (packet.length > 0) {
            resp = this._appendArray(resp, packet);
            await this.transport.write(this._intToByteArray(resp.length));
            if (onPacketReceived) {
              onPacketReceived(packet, resp.length, size2);
            }
          }
        } else {
          throw new ESPError("Failed to read memory: " + packet);
        }
      }
      return resp;
    }
    /**
     * Upload the flasher ROM bootloader (flasher stub) to the chip.
     * @returns {ROM} The Chip ROM
     */
    async runStub() {
      if (this.syncStubDetected) {
        this.info("Stub is already running. No upload is necessary.");
        this.IS_STUB = true;
        await this.applyUsbFlashWriteSize();
        return this.chip;
      }
      if (this.secureDownloadMode) {
        this.info("Stub flasher is not supported in Secure Download Mode, it has been disabled.");
        return this.chip;
      }
      const chipRevision = this.chip.getChipRevision ? await this.chip.getChipRevision(this) : void 0;
      const stubFlasher = await getStubJsonByChipName(this.chip.CHIP_NAME, chipRevision);
      if (stubFlasher === void 0) {
        this.info(`Stub flasher is not yet supported on ${this.chip.CHIP_NAME}, it has been disabled.`);
        return this.chip;
      }
      this.info("Uploading stub...");
      const stub = [stubFlasher.decodedText, stubFlasher.decodedData];
      for (let i2 = 0; i2 < stub.length; i2++) {
        if (stub[i2]) {
          const offs = i2 === 0 ? stubFlasher.text_start : stubFlasher.data_start;
          const length = stub[i2].length;
          const blocks = Math.floor((length + this.ESP_RAM_BLOCK - 1) / this.ESP_RAM_BLOCK);
          await this.memBegin(length, blocks, this.ESP_RAM_BLOCK, offs);
          for (let seq = 0; seq < blocks; seq++) {
            const fromOffs = seq * this.ESP_RAM_BLOCK;
            const toOffs = fromOffs + this.ESP_RAM_BLOCK;
            await this.memBlock(stub[i2].slice(fromOffs, toOffs), seq);
          }
        }
      }
      this.info("Running stub...");
      await this.memFinish(stubFlasher.entry);
      const packetResult = await this.transport.read(this.DEFAULT_TIMEOUT);
      const packetStr = String.fromCharCode(...packetResult);
      if (packetStr !== "OHAI") {
        throw new ESPError(`Failed to start stub. Unexpected response ${packetStr}`);
      }
      this.info("Stub running...");
      this.IS_STUB = true;
      await this.applyUsbFlashWriteSize();
      return this.chip;
    }
    /**
     * Probe whether the chip still answers a register read.
     * Used after a baud-rate port reopen; sync() is unsuitable because the stub
     * answers SYNC once, not eight times like the ROM.
     */
    async isResponsive(attempts = 2) {
      for (let i2 = 0; i2 < attempts; i2++) {
        try {
          await this.readReg(this.CHIP_DETECT_MAGIC_REG_ADDR, 500);
          return true;
        } catch (error) {
          this.debug(`Responsiveness probe failed: ${error}`);
          this.transport.flushInput();
        }
      }
      return false;
    }
    /**
     * Change the chip baudrate.
     */
    async changeBaud() {
      if (this.secureDownloadMode) {
        this.info("Baud rate change is not supported in secure download mode. Keeping 115200 baud.");
        return;
      }
      this.info("Changing baudrate to " + this.baudrate);
      const secondArg = this.IS_STUB ? this.romBaudrate : 0;
      const pkt = this._appendArray(this._intToByteArray(this.baudrate), this._intToByteArray(secondArg));
      await this.command(this.ESP_CHANGE_BAUDRATE, pkt);
      this.info("Changed");
      this.info("If the chip does not respond to any further commands, consider using a lower baud rate.");
      await sleep(50);
      this.securityInfoCache = null;
      let portReopened = false;
      let baudChangeError;
      try {
        portReopened = await this.transport.changeBaudrate(this.baudrate, this.serialOptions);
      } catch (error) {
        baudChangeError = error;
        this.debug(`Host baud-rate change failed: ${error}`);
      }
      await this.transport.drainInput();
      if (!baudChangeError && await this.isResponsive()) {
        return;
      }
      if (baudChangeError) {
        this.info(`Unable to use ${this.baudrate} baud. Continuing at ${this.romBaudrate} baud.`);
      } else if (portReopened) {
        this.info(`The board reset while the serial port was reopened. Continuing at ${this.romBaudrate} baud.`);
      } else {
        this.info(`The board stopped responding after changing baud rate. Continuing at ${this.romBaudrate} baud.`);
      }
      await this.transport.disconnect();
      await sleep(50);
      this.baudrate = this.romBaudrate;
      this.IS_STUB = false;
      await this.connect("default_reset", 7, false);
      await this.runStub();
    }
    /**
     * Execute the main function of ESPLoader.
     * @param {string} mode Reset mode to use
     * @returns {string} chip ROM
     */
    async main(mode = "default_reset") {
      await this.detectChip(mode);
      let chip;
      if (this.secureDownloadMode) {
        this.info("WARNING: Connected chip is in Secure Download Mode. Register reads (chip description, features, MAC) are not supported.");
        chip = this.chip.CHIP_NAME;
        this.info("Chip is " + chip);
      } else {
        chip = await this.chip.getChipDescription(this);
        if (this.chip.getChipRevision) {
          const chipRevision = await this.chip.getChipRevision(this);
          this.info("Chip Revision: " + chipRevision);
        }
        this.info("Chip is " + chip);
        this.info("Features: " + await this.chip.getChipFeatures(this));
        this.info("Crystal is " + await this.chip.getCrystalFreq(this) + "MHz");
        this.info("MAC: " + await this.chip.readMac(this));
        await this.chip.readMac(this);
        if (typeof this.chip.postConnect != "undefined") {
          await this.chip.postConnect(this);
        }
      }
      await this.runStub();
      if (this.romBaudrate !== this.baudrate) {
        await this.changeBaud();
      }
      if (!this.secureDownloadMode) {
        try {
          const flashId = await this.readFlashId();
          this.info("Flash ID: " + flashId.toString(16));
          if (flashId === 16777215 || flashId === 0) {
            this.info(`WARNING: Failed to communicate with the flash chip,
read/write operations will fail.
Try checking the chip connections or removing
any other hardware connected to IOs.`);
          }
        } catch (error) {
          throw new ESPError("Unable to verify flash chip connection " + error);
        }
      }
      return chip;
    }
    /**
     * Get flash size bytes from flash size string.
     * @param {string} flashSize Flash Size string
     * @returns {number} Flash size bytes
     */
    flashSizeBytes(flashSize) {
      let flashSizeB = -1;
      this.transport.trace(`Flash size string ${flashSize}`);
      if (flashSize.toString().indexOf("KB") !== -1) {
        flashSizeB = parseInt(flashSize.toString().slice(0, flashSize.toString().indexOf("KB"))) * 1024;
      } else if (flashSize.toString().indexOf("MB") !== -1) {
        flashSizeB = parseInt(flashSize.toString().slice(0, flashSize.toString().indexOf("MB"))) * 1024 * 1024;
      }
      this.transport.trace(`Flash size in bytes ${flashSizeB}`);
      return flashSizeB;
    }
    /**
     * Parse a given flash size string to a number
     * @param {string} flsz Flash size to request
     * @returns {number} Flash size number
     */
    parseFlashSizeArg(flsz) {
      if (typeof this.chip.FLASH_SIZES[flsz] === "undefined") {
        throw new ESPError("Flash size " + flsz + " is not supported by this chip type. Supported sizes: " + this.chip.FLASH_SIZES);
      }
      return this.chip.FLASH_SIZES[flsz];
    }
    /**
     * Update the image flash parameters with given arguments.
     * @param {Uint8Array} image binary image as Uint8Array
     * @param {number} address flash address number
     * @param {FlashModeValues} flashMode Flash mode string
     * @param {FlashFreqValues} flashFreq Flash frequency string
     * @param {FlashSizeValues} flashSize Already-resolved flash size (`"keep"` or a concrete size such as `"8MB"`).
     * `"detect"` is not accepted here; resolve it in `writeFlash` first.
     * @returns {Uint8Array} modified image Uint8Array
     */
    async _updateImageFlashParams(image, address, flashMode = "keep", flashFreq = "keep", flashSize = "keep") {
      this.debug(`_update_image_flash_params ${flashSize} ${flashMode} ${flashFreq}`);
      if (image.length < 8) {
        return image;
      }
      if (address != this.chip.BOOTLOADER_FLASH_OFFSET) {
        return image;
      }
      if (flashSize === "keep" && flashMode === "keep" && flashFreq === "keep") {
        this.info("Not changing the image");
        return image;
      }
      const magic = image[0];
      let aFlashMode = image[2];
      const flashSizeFreq = image[3];
      if (magic !== this.ESP_IMAGE_MAGIC) {
        this.info("Warning: Image file at 0x" + address.toString(16) + " doesn't look like an image file, so not changing any flash settings.");
        return image;
      }
      try {
        const imageObject = await loadFirmwareImage(this.chip, image);
        imageObject.verify();
      } catch (error) {
        this.debug(`Warning: Image file at 0x${address.toString(16)} is not a valid ${this.chip.CHIP_NAME} image, so not changing any flash settings.`);
        return image;
      }
      const shaAppended = this.chip.CHIP_NAME !== "ESP8266" && image[8 + 15] === 49;
      if (flashMode !== "keep") {
        const flashModes = { qio: 0, qout: 1, dio: 2, dout: 3 };
        aFlashMode = flashModes[flashMode];
      }
      let aFlashFreq = flashSizeFreq & 15;
      if (flashFreq !== "keep") {
        const flashFreqs = { "40m": 0, "26m": 1, "20m": 2, "80m": 15 };
        aFlashFreq = flashFreqs[flashFreq];
      }
      let aFlashSize = flashSizeFreq & 240;
      if (flashSize !== "keep") {
        aFlashSize = this.parseFlashSizeArg(flashSize);
      }
      const flashParams = aFlashMode << 8 | aFlashFreq + aFlashSize;
      this.info("Flash params set to " + flashParams.toString(16));
      const updatedImage = new Uint8Array(image);
      if (image[2] !== aFlashMode) {
        updatedImage[2] = aFlashMode;
      }
      if (image[3] !== aFlashFreq + aFlashSize) {
        updatedImage[3] = aFlashFreq + aFlashSize;
      }
      if (shaAppended) {
        const imageObject = await loadFirmwareImage(this.chip, updatedImage);
        const imageDataBeforeSha = updatedImage.slice(0, imageObject.datalength);
        const imageDataAfterSha = updatedImage.slice(imageObject.datalength + imageObject.SHA256_DIGEST_LEN);
        const shaDigestCalculated = await crypto.subtle.digest("SHA-256", imageDataAfterSha);
        const shaDigestCalculatedUintArray = new Uint8Array(shaDigestCalculated);
        const finalImage = new Uint8Array(imageDataBeforeSha.length + shaDigestCalculatedUintArray.length + imageDataAfterSha.length);
        finalImage.set(imageDataBeforeSha, 0);
        finalImage.set(shaDigestCalculatedUintArray, imageDataBeforeSha.length);
        finalImage.set(imageDataAfterSha, imageDataBeforeSha.length + shaDigestCalculatedUintArray.length);
        const imageStoredSha = finalImage.slice(imageObject.datalength, imageObject.datalength + imageObject.SHA256_DIGEST_LEN);
        if (this.transport.hexify(shaDigestCalculatedUintArray) === this.transport.hexify(imageStoredSha)) {
          this.info("SHA digest in image updated");
        } else {
          this.info(`WARNING: SHA recalculation for binary failed!
	Expected calculated SHA: ${this.transport.hexify(shaDigestCalculatedUintArray)}
	SHA stored in binary:    ${this.transport.hexify(imageStoredSha)}`);
        }
        return finalImage;
      }
      return updatedImage;
    }
    /**
     * Write set of file images into given address based on given FlashOptions object.
     * When `options.flashSize` is `"detect"`, the flash ID is read before any file is written
     * (including images that are not at `BOOTLOADER_FLASH_OFFSET`) so the bounds check can
     * use a concrete size. Throws if the flash ID cannot be read or mapped.
     * @param {FlashOptions} options FlashOptions to configure how and what to write into flash.
     */
    async writeFlash(options) {
      this.debug("EspLoader program");
      for (let i2 = 0; i2 < options.fileArray.length; i2++) {
        if (!(options.fileArray[i2].data instanceof Uint8Array)) {
          throw new ESPError(`File ${i2 + 1} data must be a Uint8Array`);
        }
      }
      let resolvedFlashSize = options.flashSize;
      if (options.flashSize === "detect") {
        this.info("Configuring flash size...");
        const detectedFlashSize = await this.detectFlashSize();
        if (!detectedFlashSize) {
          throw new ESPError("Could not auto-detect Flash size. Set flash size explicitly or check the flash connection.");
        }
        this.info("Detected flash size set to " + detectedFlashSize);
        resolvedFlashSize = detectedFlashSize;
      }
      if (resolvedFlashSize !== "keep") {
        const flashEnd = this.flashSizeBytes(resolvedFlashSize);
        if (flashEnd < 0) {
          throw new ESPError(`Invalid flash size: ${resolvedFlashSize}`);
        }
        for (let i2 = 0; i2 < options.fileArray.length; i2++) {
          if (options.fileArray[i2].data.length + options.fileArray[i2].address > flashEnd) {
            throw new ESPError(`File ${i2 + 1} doesn't fit in the available flash`);
          }
        }
      }
      if (this.IS_STUB === true && options.eraseAll === true) {
        await this.eraseFlash();
      }
      let image, address;
      for (let i2 = 0; i2 < options.fileArray.length; i2++) {
        this.debug("Data Length " + options.fileArray[i2].data.length);
        image = options.fileArray[i2].data;
        this.debug("Image Length " + image.length);
        if (image.length === 0) {
          this.debug("Warning: File is empty");
          continue;
        }
        image = padTo(image, 4);
        address = options.fileArray[i2].address;
        image = await this._updateImageFlashParams(image, address, options.flashMode, options.flashFreq, resolvedFlashSize);
        let calcmd5 = null;
        if (options.calculateMD5Hash) {
          calcmd5 = options.calculateMD5Hash(image);
          this.debug("Image MD5 " + calcmd5);
        }
        const uncsize = image.length;
        let blocks;
        if (options.compress) {
          const compressedImage = deflate_1(image, { level: 9 });
          image = compressedImage;
          blocks = await this.flashDeflBegin(uncsize, image.length, address);
        } else {
          blocks = await this.flashBegin(uncsize, address);
        }
        let seq = 0;
        let bytesSent = 0;
        const totalBytes = image.length;
        if (options.reportProgress)
          options.reportProgress(i2, 0, totalBytes);
        let d2 = /* @__PURE__ */ new Date();
        const t1 = d2.getTime();
        let timeout = 5e3;
        const inflate2 = new Inflate_1({ chunkSize: 1 });
        let totalLenUncompressed = 0;
        inflate2.onData = function(chunk) {
          totalLenUncompressed += chunk.byteLength;
        };
        let imageOffset = 0;
        while (imageOffset < image.length) {
          this.debug("Write loop " + address + " " + seq + " " + blocks);
          this.info("Writing at 0x" + (address + (options.compress ? totalLenUncompressed : bytesSent)).toString(16) + "... (" + Math.floor(100 * (seq + 1) / blocks) + "%)");
          const blockSize = Math.min(this.FLASH_WRITE_SIZE, image.length - imageOffset);
          const block = image.slice(imageOffset, imageOffset + blockSize);
          const isLastBlock = imageOffset + blockSize >= image.length;
          if (options.compress) {
            const lenUncompressedPrevious = totalLenUncompressed;
            inflate2.push(block, isLastBlock);
            const blockUncompressed = totalLenUncompressed - lenUncompressedPrevious;
            let blockTimeout = 3e3;
            if (this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, blockUncompressed) > 3e3) {
              blockTimeout = this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, blockUncompressed);
            }
            if (this.IS_STUB === false) {
              timeout = blockTimeout;
            }
            await this.flashDeflBlock(block, seq, timeout);
            if (this.IS_STUB) {
              timeout = blockTimeout;
            }
          } else {
            let dataToSend = block;
            if (block.length < this.FLASH_WRITE_SIZE) {
              dataToSend = new Uint8Array(this.FLASH_WRITE_SIZE).fill(255);
              dataToSend.set(block);
            }
            let blockTimeout = 3e3;
            if (this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, dataToSend.length) > 3e3) {
              blockTimeout = this.timeoutPerMb(this.ERASE_WRITE_TIMEOUT_PER_MB, dataToSend.length);
            }
            if (this.IS_STUB === false) {
              timeout = blockTimeout;
            }
            await this.flashBlock(dataToSend, seq, timeout);
            if (this.IS_STUB) {
              timeout = blockTimeout;
            }
          }
          bytesSent += block.length;
          imageOffset += blockSize;
          seq++;
          if (options.reportProgress)
            options.reportProgress(i2, bytesSent, totalBytes);
        }
        if (this.IS_STUB) {
          if (options.compress) {
            await this.flashDeflFinish(false, timeout);
          } else {
            await this.flashFinish(false, timeout);
          }
        }
        d2 = /* @__PURE__ */ new Date();
        const t = d2.getTime() - t1;
        if (options.compress) {
          this.info("Wrote " + uncsize + " bytes (" + bytesSent + " compressed) at 0x" + address.toString(16) + " in " + t / 1e3 + " seconds.");
        } else {
          this.info("Wrote " + bytesSent + " bytes at 0x" + address.toString(16) + " in " + t / 1e3 + " seconds.");
        }
        if (calcmd5) {
          this.info("File  md5: " + calcmd5);
          const res = await this.flashMd5sum(address, uncsize);
          this.info("Flash md5: " + res);
          if (new String(res).valueOf() != new String(calcmd5).valueOf()) {
            throw new ESPError("MD5 of file does not match data in flash!");
          } else {
            this.info("Hash of data verified.");
          }
        }
      }
      this.info("Leaving...");
    }
    /**
     * Read SPI flash manufacturer and device id.
     */
    async flashId() {
      this.debug("flash_id");
      const flashid = await this.readFlashId();
      this.info("Manufacturer: " + (flashid & 255).toString(16));
      const flidLowbyte = flashid >> 16 & 255;
      this.info("Device: " + (flashid >> 8 & 255).toString(16) + flidLowbyte.toString(16));
      this.info("Detected flash size: " + this.DETECTED_FLASH_SIZES[flidLowbyte]);
    }
    /**
     * Detect attached flash size from the SPI flash ID.
     * @returns {Promise<string | undefined>} Detected size string, or undefined if the flash ID could not be read / mapped.
     */
    async detectFlashSize() {
      this.debug("detectFlashSize");
      const flashid = await this.readFlashId();
      const sizeId = flashid >> 16 & 255;
      const flashSizeStr = this.DETECTED_FLASH_SIZES[sizeId];
      if (!flashSizeStr) {
        this.info("Could not auto-detect Flash size");
        return void 0;
      }
      this.info("Auto-detected Flash size: " + flashSizeStr);
      return flashSizeStr;
    }
    /**
     * Soft reset the device chip. Soft reset with run user code is the closest.
     * @param {boolean} stayInBootloader Flag to indicate if to stay in bootloader
     */
    async softReset(stayInBootloader) {
      if (!this.IS_STUB) {
        if (stayInBootloader) {
          return;
        }
        await this.flashBegin(0, 0);
        await this.flashFinish(false);
      } else if (this.chip.CHIP_NAME != "ESP8266") {
        throw new ESPError("Soft resetting is currently only supported on ESP8266");
      } else {
        if (stayInBootloader) {
          await this.flashBegin(0, 0);
          await this.flashFinish(true);
        } else {
          await this.command(this.ESP_RUN_USER_CODE, void 0, void 0, false);
        }
      }
    }
    /**
     * Execute this function to execute after operation reset functions.
     * @param {After} mode After operation mode. Default is 'hard_reset'.
     * @param { boolean } usingUsbOtg For 'hard_reset'. When omitted, detected via usesUsbOtg()
     * @param {string} sequenceString For 'custom_reset' to specify the custom reset sequence string
     */
    async after(mode = "hard_reset", usingUsbOtg, sequenceString) {
      switch (mode) {
        case "hard_reset":
          if (this.resetConstructors.hardReset) {
            this.info("Hard resetting via RTS pin...");
            const usbOtg = usingUsbOtg !== null && usingUsbOtg !== void 0 ? usingUsbOtg : await this.usesUsbOtg();
            const hardReset = this.resetConstructors.hardReset(this.transport, usbOtg);
            await hardReset.reset();
          }
          break;
        case "soft_reset":
          this.info("Soft resetting...");
          await this.softReset(false);
          break;
        case "no_reset_stub":
          this.info("Staying in flasher stub.");
          break;
        case "custom_reset":
          if (!sequenceString) {
            this.info("Custom reset sequence not provided, doing nothing.");
          }
          if (!this.resetConstructors.customReset) {
            this.info("Custom reset constructor not available, doing nothing.");
          }
          if (this.resetConstructors.customReset && sequenceString) {
            this.info("Custom resetting using sequence " + sequenceString);
            const customReset = this.resetConstructors.customReset(this.transport, sequenceString);
            await customReset.reset();
          }
          break;
        default:
          this.info("Staying in bootloader.");
          if (this.IS_STUB) {
            this.softReset(true);
          }
          break;
      }
    }
  };

  // node_modules/esptool-js/lib/index.js
  init_rom();

  // src/web/install-plan.js
  var import_buffer4 = __toESM(require_buffer(), 1);

  // src/web/launcher-platform.js
  var import_buffer2 = __toESM(require_buffer(), 1);
  var createHash = () => ({ update: (value) => ({ digest: () => import_buffer2.Buffer.from(md5(value)) }) });
  function readFlashTable(bytes) {
    if (bytes.length !== 4096) throw new Error("Invalid table size");
    const rows = [];
    let end = 0;
    while (end < 3072 && bytes.readUInt16LE(end) === 20650) {
      rows.push({
        type: bytes.readUInt8(end + 2),
        subtype: bytes.readUInt8(end + 3),
        offset: bytes.readUInt32LE(end + 4),
        size: bytes.readUInt32LE(end + 8),
        flags: bytes.readUInt32LE(end + 28),
        label: bytes.subarray(end + 12, end + 28).toString().replace(/\0.*$/su, "")
      });
      end += 32;
    }
    if (!end || end >= 3072 || bytes.readUInt16LE(end) !== 60395 || !createHash("md5").update(bytes.subarray(0, end)).digest().equals(bytes.subarray(end + 16, end + 32))) throw new Error("Invalid partition MD5");
    const used = rows.filter((row) => row.size).sort((a2, b2) => a2.offset - b2.offset);
    let previousEnd = 36864;
    for (const row of used) {
      if (row.offset < previousEnd || row.offset + row.size > 33554432 || row.offset % 4096 || row.size % 4096)
        throw new Error("Invalid partition range");
      previousEnd = row.offset + row.size;
    }
    return { bytes: import_buffer2.Buffer.from(bytes), rows };
  }
  function encode(rows) {
    const bytes = import_buffer2.Buffer.alloc(4096, 255);
    rows.forEach((row, index) => {
      const at22 = index * 32;
      bytes.writeUInt16LE(20650, at22);
      bytes[at22 + 2] = row.type;
      bytes[at22 + 3] = row.subtype;
      bytes.writeUInt32LE(row.offset, at22 + 4);
      bytes.writeUInt32LE(row.size, at22 + 8);
      bytes.fill(0, at22 + 12, at22 + 32);
      bytes.write(row.label, at22 + 12, 16, "ascii");
      bytes.writeUInt32LE(row.flags, at22 + 28);
    });
    const at2 = rows.length * 32;
    bytes.writeUInt16LE(60395, at2);
    createHash("md5").update(bytes.subarray(0, at2)).digest().copy(bytes, at2 + 16);
    return readFlashTable(bytes);
  }
  function initialFlashTable(multi) {
    const data = (label, subtype, offset, size2) => ({ label, type: 1, subtype, offset, size: size2, flags: 0 });
    const factory = {
      label: multi ? "factory" : "launcher",
      type: 0,
      subtype: 0,
      offset: 65536,
      size: multi ? 3145728 : 16646144,
      flags: 0
    };
    return encode(multi ? [
      data("nvs", 2, 36864, 20480),
      data("otadata", 0, 57344, 8192),
      factory,
      ...Array.from({ length: 16 }, (_2, i2) => ({ label: `ota_${i2}`, type: 0, subtype: 16 + i2, offset: 13697024, size: 0, flags: 0 })),
      data("nvs_keys", 4, 13697024, 4096),
      data("phy_init", 1, 13701120, 4096),
      data("app_nvs", 2, 13705216, 65536),
      data("agent_nvs", 2, 13770752, 65536),
      data("font_cjk", 153, 13836288, 2293760),
      data("pt_guard", 6, 16130048, 16384),
      data("appdata", 129, 16777216, 16777216)
    ] : [
      data("nvs", 2, 36864, 24576),
      data("phy_init", 1, 61440, 4096),
      factory,
      data("pt_bak", 6, 16711680, 4096),
      data("otadata", 0, 16715776, 8192),
      data("appdata", 129, 16777216, 16777216)
    ]);
  }
  function isLauncherTable(table) {
    const expected = initialFlashTable(true).rows;
    return table.rows.length === expected.length && expected.every((want) => {
      const got = table.rows.find((row) => row.type === want.type && row.subtype === want.subtype && (want.type === 0 && want.subtype === 0 || row.label === want.label));
      if (!got || got.flags !== 0) return false;
      if (want.type === 0 && want.subtype >= 16 && want.subtype < 32)
        return got.size === 0 ? got.offset === 13697024 : got.offset >= 3211264 && got.offset + got.size <= 13697024 && got.offset % 65536 === 0 && got.size % 65536 === 0;
      return got.offset === want.offset && got.size === want.size;
    });
  }
  function allocateLauncherSlot(table, imageBytes) {
    if (!isLauncherTable(table)) throw new Error("Unsupported launcher table");
    const slots = table.rows.filter((row) => row.type === 0 && row.subtype >= 16 && row.subtype < 32);
    const empty = slots.find((row) => row.size === 0);
    const size2 = Math.ceil((imageBytes + 57344) / 65536) * 65536;
    const used = slots.filter((row) => row.size).sort((a2, b2) => a2.offset - b2.offset);
    let offset = 3211264;
    for (const row of used) {
      if (row.offset - offset >= size2) break;
      offset = row.offset + row.size;
    }
    if (!empty || offset + size2 > 13697024) throw new Error("No launcher space");
    const rows = table.rows.map((row) => row === empty ? { ...row, offset, size: size2 } : row);
    return {
      table: encode(rows),
      slot: empty.subtype - 16,
      offset,
      size: size2,
      freeBytes: 10485760 - used.reduce((sum, row) => sum + row.size, 0)
    };
  }
  function journalGeneration(bytes) {
    if (bytes.length !== 8192 || bytes.subarray(0, 8).toString() !== "ALPTJ001" || bytes.readUInt32LE(12) !== 4096 || crc32(bytes.subarray(32, 4128)) !== bytes.readUInt32LE(16) || crc32(bytes.subarray(0, 20)) !== bytes.readUInt32LE(20)) return null;
    return bytes.readUInt32LE(8);
  }
  function buildJournal(table, generation, previous) {
    if (generation >= 4294967295) throw new Error("Journal generation exhausted");
    const bytes = import_buffer2.Buffer.alloc(8192, 255);
    bytes.write("ALPTJ001");
    bytes.writeUInt32LE(generation, 8);
    bytes.writeUInt32LE(4096, 12);
    bytes.writeUInt32LE(crc32(table.bytes), 16);
    bytes.writeUInt32LE(crc32(bytes.subarray(0, 20)), 20);
    if (previous) previous.copy(bytes, 24, 24, 32);
    table.bytes.copy(bytes, 32);
    return bytes;
  }
  function releaseLauncherSlots(table, slots) {
    return encode(table.rows.map((row) => row.type === 0 && slots.includes(row.subtype - 16) ? { ...row, offset: 13697024, size: 0 } : row));
  }

  // src/web/slot-cover.js
  var import_buffer3 = __toESM(require_buffer(), 1);
  var slotCoverBytes = 57344;
  var side = 132;
  var headerBytes = 64;
  var projectBytes = headerBytes - 24;
  var maxImageBytes = 4 * 1024 * 1024;
  function encodeSlotCoverPixels(rgba, project) {
    const name = import_buffer3.Buffer.from(project, "ascii");
    if (name.length >= projectBytes) throw new Error("Cover project name is too long.");
    if (rgba.length !== side * side * 4) throw new Error("Cover pixels have the wrong size.");
    const pixels = import_buffer3.Buffer.alloc(side * side * 3);
    for (let i2 = 0; i2 < side * side; i2++) {
      const r = rgba[i2 * 4], g2 = rgba[i2 * 4 + 1], b2 = rgba[i2 * 4 + 2];
      pixels.writeUInt16BE(r >> 3 << 11 | g2 >> 2 << 5 | b2 >> 3, i2 * 2);
      pixels[side * side * 2 + i2] = rgba[i2 * 4 + 3];
    }
    const reserve = import_buffer3.Buffer.alloc(slotCoverBytes, 255);
    reserve.fill(0, 0, headerBytes);
    reserve.write("SDGCOVER", 0, "ascii");
    reserve[8] = 1;
    reserve[9] = 1;
    reserve.writeUInt16LE(side, 10);
    reserve.writeUInt16LE(side, 12);
    reserve.writeUInt32LE(pixels.length, 16);
    reserve.writeUInt32LE(crc32(pixels), 20);
    name.copy(reserve, 24);
    pixels.copy(reserve, headerBytes);
    return reserve;
  }
  var emptySlotCover = () => import_buffer3.Buffer.alloc(slotCoverBytes, 255);
  async function encodeSlotCover(image, project) {
    if (!image.length || image.length > maxImageBytes) throw new Error("Application cover is too large.");
    const bitmap = await createImageBitmap(new Blob([image]));
    try {
      const canvas = new OffscreenCanvas(side, side), context = canvas.getContext("2d", { willReadFrequently: true });
      const crop = Math.min(bitmap.width, bitmap.height);
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, (bitmap.width - crop) / 2, (bitmap.height - crop) / 2, crop, crop, 0, 0, side, side);
      context.globalCompositeOperation = "destination-in";
      context.beginPath();
      context.arc(66, 66, 64, 0, Math.PI * 2);
      context.fill();
      return encodeSlotCoverPixels(context.getImageData(0, 0, side, side).data, project);
    } finally {
      bitmap.close();
    }
  }

  // src/web/install-plan.js
  var multiHashes = /* @__PURE__ */ new Set([
    "ccc48302d4127954f2524acac2e55fcbfef9edf6583a831429d2c5d5c7fc77a0",
    "d61d3f6723e3199be124b3796df5dfc59f8162b9876218641ebe924c9bd47cf9"
  ]);
  var platformFiles = [
    { name: "sugarat-platform-bootloader.bin", bytes: 20832, sha256: "43563a35a605f7051ea5545cce31b223b9856d131f7564490149ba3eb12d5a3b" }
  ];
  function multiCompatible(release) {
    return release.bot ? release.official === true || release.reviewStatus === "approved" : multiHashes.has(release.firmware.sha256);
  }
  function updatesItself(version) {
    const match = /^(\d+)\.(\d+)\.(\d+)/u.exec(version || "");
    if (!match) return false;
    const major = Number(match[1]), minor = Number(match[2]);
    return major > 1 || major === 1 && minor >= 1;
  }
  async function prepareInstall({ detail: detail2, bytes, identity, mode, read, asset, latestLauncher: latestLauncher2, slotCover }) {
    if (detail2.publishedVersion.product.id !== 1 || detail2.publishedVersion.hardwareRevision.id !== 1) throw new Error("Only the documented Sugarat V1 badge with 32 MiB Flash is supported.");
    const observed = [], images = [];
    const capture = async (offset, count) => {
      const data = import_buffer4.Buffer.from(await read(offset, count));
      if (data.length !== count) throw new Error("Incomplete device read.");
      observed.push({ offset, data });
      return data;
    };
    const liveBytes = await capture(32768, 4096), factory = await capture(65536, 512);
    let live = null, factoryIdentity = null;
    try {
      live = readFlashTable(liveBytes);
    } catch {
    }
    try {
      factoryIdentity = applicationIdentity(factory);
    } catch {
    }
    const deviceLauncher = live !== null && isLauncherTable(live) && factoryIdentity?.project === launcherProject ? factoryIdentity.version : null;
    const add = (name, offset, data) => images.push({ name, offset, data: import_buffer4.Buffer.from(data) });
    const bundled = async (name, offset) => {
      const file = [...platformFiles, ...radioFiles].find((row) => row.name === name), data = await asset(name);
      if (!file || data.length !== file.bytes || sha(data) !== file.sha256) throw new Error("Platform firmware checksum failed.");
      add(name, offset, data);
    };
    const launcherRelease = isLauncherPlay(detail2) ? { bytes, identity, release: detail2.publishedVersion } : null;
    const installedApps = [];
    const result = (launcher2, written, slot = {}) => ({
      images,
      observed,
      mode,
      launcher: launcher2,
      installedApps,
      replacing: launcher2 === "install_required",
      project: identity.project,
      version: identity.version,
      deviceLauncher,
      launcherVersion: written?.identity.version ?? null,
      launcherRelease: written?.release ?? null,
      // Multi mode erases otadata, so the launcher, not the play, is the image that starts after the reset.
      startup: mode === "multi" ? { project: launcherProject, version: written?.identity.version ?? deviceLauncher } : { project: identity.project, version: identity.version },
      ...slot
    });
    if (mode === "single") {
      if (launcherRelease) throw new Error("The launcher installs only in multiple-application mode.");
      if (bytes.length > 16646144) throw new Error("Application exceeds single-mode capacity.");
      if (isRadioDemo(detail2)) {
        if (sha(bytes) !== detail2.publishedVersion.firmware.sha256) throw new Error("Radio application checksum failed.");
        await bundled("sugarat-radio-bootloader.bin", 0);
        const partition = radioFiles.find((file) => file.offset === 32768), partitionBytes = import_buffer4.Buffer.from(await asset(partition.name));
        if (partitionBytes.length !== partition.bytes || sha(partitionBytes) !== partition.sha256) throw new Error("Radio partition checksum failed.");
        const table2 = import_buffer4.Buffer.concat([partitionBytes, import_buffer4.Buffer.alloc(4096 - partitionBytes.length, 255)]);
        readFlashTable(table2);
        add("single-nvs.bin", 36864, import_buffer4.Buffer.alloc(28672, 255));
        add("single-backup.bin", 16711680, table2);
        if (live?.rows.some((row) => row.label === "pt_guard" && row.offset === 16130048)) add("retired-journals.bin", 16130048, import_buffer4.Buffer.alloc(16384, 255));
        add("application.bin", 65536, bytes);
        add(partition.name, 32768, table2);
        await bundled("sugarat-radio-ota_data_initial.bin", 16715776);
        return { ...result("not_needed", null), replacing: true };
      }
      await bundled("sugarat-platform-bootloader.bin", 0);
      add("single-nvs.bin", 36864, import_buffer4.Buffer.alloc(28672, 255));
      const table = initialFlashTable(false);
      add("single-backup.bin", 16711680, table.bytes);
      if (live?.rows.some((row) => row.label === "pt_guard" && row.offset === 16130048)) add("retired-journals.bin", 16130048, import_buffer4.Buffer.alloc(16384, 255));
      add("application.bin", 65536, bytes);
      add("partition-table.bin", 32768, table.bytes);
      add("otadata.bin", 16715776, import_buffer4.Buffer.alloc(8192, 255));
      return { ...result("not_needed", null), replacing: true };
    }
    if (mode !== "multi") throw new Error("Unsupported installation mode.");
    if (!launcherRelease && !multiCompatible(detail2.publishedVersion)) throw new Error("This published firmware has not been reviewed for multi-application installation. Choose single application.");
    const fetchLauncher = async () => {
      const launcher2 = await latestLauncher2();
      if (launcher2.identity.project !== launcherProject) throw new Error("The community launcher download is not the Sugarat launcher.");
      return launcher2;
    };
    const addCover = async (offset) => {
      const reserve = import_buffer4.Buffer.from(await slotCover());
      if (reserve.length !== slotCoverBytes) throw new Error("Application cover could not be prepared.");
      add("application-cover.bin", offset, reserve);
    };
    if (deviceLauncher === null) {
      const launcher2 = launcherRelease ?? await fetchLauncher();
      let table = initialFlashTable(true), allocation2 = null;
      const factoryRow = table.rows.find((row) => row.type === 0 && row.subtype === 0);
      if (launcher2.bytes.length > factoryRow.size) throw new Error("The launcher exceeds its factory partition.");
      if (!launcherRelease) {
        allocation2 = allocateLauncherSlot(table, bytes.length);
        table = allocation2.table;
      }
      await bundled("sugarat-platform-bootloader.bin", 0);
      if (!live?.rows.some((row) => row.type === 1 && row.subtype === 2 && row.offset === 36864)) add("blank-nvs.bin", 36864, import_buffer4.Buffer.alloc(20480, 255));
      add("retired-backup.bin", 16711680, import_buffer4.Buffer.alloc(4096, 255));
      add("launcher.bin", 65536, launcher2.bytes);
      if (allocation2) {
        add("application.bin", allocation2.offset, bytes);
        await addCover(allocation2.offset + allocation2.size - slotCoverBytes);
      }
      add("table-journal.bin", 16130048, import_buffer4.Buffer.concat([buildJournal(table, 1), import_buffer4.Buffer.alloc(8192, 255)]));
      add("otadata.bin", 57344, import_buffer4.Buffer.alloc(8192, 255));
      add("partition-table.bin", 32768, table.bytes);
      return result("install_required", launcher2, allocation2 ? { slot: allocation2.slot, slotBytes: allocation2.size, freeBytes: allocation2.freeBytes } : {});
    }
    const replacedSlots = [];
    for (const row of live.rows.filter((row2) => row2.type === 0 && row2.subtype >= 16 && row2.subtype < 32 && row2.size)) {
      const header = await capture(row.offset, 512);
      try {
        const app2 = applicationIdentity(header);
        installedApps.push(`${app2.project} \xB7 ${app2.version}`);
        if (app2.project === identity.project) replacedSlots.push(row.subtype - 16);
      } catch {
        installedApps.push(row.label);
      }
    }
    const launcher = launcherRelease ?? (updatesItself(deviceLauncher) ? null : await fetchLauncher());
    if (launcher) {
      const factoryRow = live.rows.find((row) => row.type === 0 && row.subtype === 0);
      if (launcher.bytes.length > factoryRow.size) throw new Error("The launcher exceeds its factory partition.");
      add("launcher.bin", factoryRow.offset, launcher.bytes);
    }
    if (launcherRelease) {
      add("otadata.bin", 57344, import_buffer4.Buffer.alloc(8192, 255));
      return result(launcherRelease.identity.version === deviceLauncher ? "ready" : "update_required", launcherRelease);
    }
    const allocation = allocateLauncherSlot(live, bytes.length);
    allocation.table = releaseLauncherSlots(allocation.table, replacedSlots);
    const guard = await capture(16130048, 16384), first = guard.subarray(0, 8192), second = guard.subarray(8192);
    const firstGeneration = journalGeneration(first), secondGeneration = journalGeneration(second);
    const useFirst = firstGeneration !== null && (secondGeneration === null || firstGeneration >= secondGeneration);
    const generation = useFirst ? firstGeneration : secondGeneration, predecessor = useFirst ? first : second;
    if (generation === null || !same(predecessor.subarray(32, 4128), live.bytes)) throw new Error("Launcher journal does not match the live partition table.");
    add("application.bin", allocation.offset, bytes);
    await addCover(allocation.offset + allocation.size - slotCoverBytes);
    add("table-journal.bin", useFirst ? 16138240 : 16130048, buildJournal(allocation.table, generation + 1, predecessor));
    add("partition-table.bin", 32768, allocation.table.bytes);
    add("otadata.bin", 57344, import_buffer4.Buffer.alloc(8192, 255));
    return result(launcher ? "update_required" : "ready", launcher, { slot: allocation.slot, slotBytes: allocation.size, freeBytes: allocation.freeBytes });
  }

  // src/web/install-execution.js
  async function executeInstallPlan({ loader, plan, mac, read = (offset, count) => loader.readFlash(offset, count), event = () => {
  }, log = () => {
  } }) {
    event("preparing");
    if (await loader.chip.readMac(loader) !== mac) throw new Error("The connected device changed.");
    for (const captured of plan.observed) if (!same(await read(captured.offset, captured.data.length), captured.data)) throw new Error("The device layout changed. Reconnect and inspect it again.");
    const total = plan.images.reduce((sum, file) => sum + file.data.length, 0);
    let completed = 0;
    const verify = async (file) => {
      if ((await loader.flashMd5sum(file.offset, file.data.length)).toLowerCase() !== md5hex(file.data)) throw new Error(`Read-back verification failed: ${file.name}`);
      log(`Verified ${file.name}
`);
    };
    for (const file of plan.images) {
      event("writing", completed * 100 / total);
      log(`Writing ${file.name} at 0x${file.offset.toString(16)} (${file.data.length} bytes)
`);
      await loader.writeFlash({
        fileArray: [{ data: file.data, address: file.offset }],
        flashMode: "keep",
        flashFreq: "keep",
        flashSize: "keep",
        eraseAll: false,
        compress: true,
        calculateMD5Hash: md5hex,
        reportProgress: (_index, written, count) => event("writing", (completed + file.data.length * written / count) * 100 / total)
      });
      await verify(file);
      completed += file.data.length;
    }
    event("verifying");
    const files = plan.images.filter((file, at2, all) => !all.slice(at2 + 1).some((later) => file.offset < later.offset + later.data.length && later.offset < file.offset + file.data.length));
    for (const file of files) await verify(file);
  }

  // src/web/flash-reader.js
  var le32 = (value) => {
    const bytes = new Uint8Array(4);
    new DataView(bytes.buffer).setUint32(0, value >>> 0, true);
    return bytes;
  };
  var same2 = (a2, b2) => a2.length === b2.length && a2.every((byte, index) => byte === b2[index]);
  var backupRead = { packetSize: 1024, inFlight: 2, segment: 262144 };
  var FlashReadError = class extends Error {
  };
  var DeviceLostError = class extends FlashReadError {
  };
  var connected = (transport) => !transport.device || Boolean(transport.device.readable);
  async function readOnce(loader, offset, size2, { packetSize, inFlight, timeout, onBytes }) {
    const { transport } = loader;
    const args = new Uint8Array(16);
    [offset, size2, packetSize, inFlight].forEach((value, index) => args.set(le32(value), index * 4));
    const data = new Uint8Array(size2);
    let received = 0;
    try {
      await loader.checkCommand("read flash", loader.ESP_READ_FLASH, args);
      while (received < size2) {
        const packet = await transport.read(timeout);
        const expected = Math.min(packetSize, size2 - received);
        if (!(packet instanceof Uint8Array) || packet.length !== expected) throw new FlashReadError(`Flash packet at 0x${(offset + received).toString(16)} had ${packet?.length ?? 0} of ${expected} bytes.`);
        data.set(packet, received);
        received += packet.length;
        await transport.write(le32(received));
        onBytes?.(received);
      }
      const digest = await transport.read(timeout);
      if (!(digest instanceof Uint8Array) || !same2(digest, md5(data))) throw new FlashReadError(`Flash read at 0x${offset.toString(16)} failed its MD5 check.`);
      return data;
    } catch (error) {
      if (connected(transport)) {
        try {
          await transport.write(le32(size2));
        } catch {
        }
        await transport.drainInput(150, 1500);
      }
      throw error;
    }
  }
  async function readFlashVerified(loader, offset, size2, { packetSize = 128, inFlight = 1, timeout = 3e3, attempts = 3, segment = 65536, onProgress } = {}) {
    const result = new Uint8Array(size2);
    for (let done = 0; done < size2; ) {
      const count = Math.min(segment, size2 - done);
      for (let attempt = 1; ; attempt++) {
        if (!connected(loader.transport)) throw new DeviceLostError("The badge disconnected while it was being read. Reconnect it and try again.");
        try {
          result.set(await readOnce(loader, offset + done, count, { packetSize, inFlight, timeout, onBytes: (bytes) => onProgress?.(done + bytes, size2) }), done);
          break;
        } catch (error) {
          if (!connected(loader.transport)) throw new DeviceLostError("The badge disconnected while it was being read. Reconnect it and try again.");
          if (attempt >= attempts) throw new FlashReadError(`The badge did not return Flash data reliably after ${attempts} attempts. Reconnect the USB cable and try again. (${error.message})`);
        }
      }
      done += count;
    }
    return result;
  }

  // src/web/serial-installer.js
  var active2 = null;
  var downloadModeSteps = `<ol class="live-boot-steps">
  <li><strong>Unplug the USB cable from the device</strong></li>
  <li><strong>Press and hold BOOT, then release it; the screen shows POWER</strong></li>
  <li><strong>Press BOOT briefly to turn the device on</strong></li>
  <li><strong>Plug the USB cable back in</strong></li>
</ol>`;
  var steps = [["downloading", "Download"], ["checking", "Check device"], ["preparing", "Prepare"], ["writing", "Write"], ["verifying", "Verify"], ["starting", "Restart"]];
  function openInstaller(play) {
    const next = installerAction(active2, play);
    if (next === "show-active") {
      if (!active2.dialog.open) active2.dialog.showModal();
      return;
    }
    if (next === "replace") {
      void active2.close().then(() => openInstaller(play));
      return;
    }
    const dialog = document.createElement("dialog");
    dialog.className = "live-dialog live-install";
    dialog.setAttribute("aria-label", "Install on device");
    document.body.append(dialog);
    const job = { dialog, play, mode: null, phase: "mode", log: "", transport: null, loader: null, plan: null, written: false, verified: false, busy: false, progress: null, controller: new AbortController() };
    active2 = job;
    const shortcut = document.createElement("button");
    shortcut.className = "live-install-shortcut";
    shortcut.textContent = "Installation progress";
    shortcut.hidden = true;
    document.body.append(shortcut);
    shortcut.onclick = () => {
      dialog.showModal();
      shortcut.hidden = true;
    };
    const beforeUnload = (event) => {
      if (job.busy) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    dialog.addEventListener("close", () => {
      if (active2 === job && job.busy) shortcut.hidden = false;
    });
    const terminal = { clean() {
    }, writeLine: (value) => log(value + "\n"), write: (value) => log(value) };
    function log(value) {
      job.log = (job.log + value).slice(-24e3);
      const pre = dialog.querySelector("[data-install-log]");
      if (pre) pre.textContent = job.log;
    }
    function phase(name, progress = null) {
      job.phase = name;
      job.progress = progress;
      render();
    }
    function fail(error) {
      job.error = error.message || String(error);
      job.downloadMode = !job.written && needsDownloadMode(job.error);
      log("\n" + job.error + "\n");
      phase("failed");
    }
    async function release(reset = false) {
      if (job.transport && reset) try {
        await resetToApplication(job.transport);
      } catch (error) {
        log("Reset not confirmed: " + error.message + "\n");
      }
      if (job.transport) try {
        await job.transport.disconnect();
      } catch (error) {
        log("Port cleanup: " + error.message + "\n");
      }
      job.transport = null;
      job.loader = null;
      job.releaseLock?.();
      job.releaseLock = null;
    }
    async function close() {
      if (job.busy) {
        dialog.close();
        shortcut.hidden = false;
        return;
      }
      job.controller.abort();
      await release(job.phase === "ready");
      dialog.close();
      dialog.remove();
      shortcut.remove();
      window.removeEventListener("beforeunload", beforeUnload);
      if (active2 === job) active2 = null;
    }
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      void close();
    });
    const action = (text2, key, classes = "dev-dark", disabled = false) => `<button type="button" class="dev-button ${classes}" data-install-action="${key}" ${disabled ? "disabled" : ""}>${text2}</button>`;
    const supported = () => serialCompatibility().supported;
    const launcherPlay = isLauncherPlay(play);
    function planEffect(plan) {
      const from = esc(plan.deviceLauncher), to = esc(plan.launcherVersion);
      if (plan.mode === "single") return "This replaces the current firmware, launcher and device settings.";
      if (plan.launcher === "install_required") return launcherPlay ? `Writes the bootloader, the multi-application partition table and Sugarat launcher v${to}, replacing the firmware on the device without migrating it. Existing Wi-Fi settings are kept when the device has them.` : `One write installs the bootloader, the multi-application partition table, Sugarat launcher v${to} and this play. The previous firmware is replaced, not migrated; existing Wi-Fi settings are kept when the device has them.`;
      if (plan.launcher === "update_required") return launcherPlay ? `Replaces launcher v${from} with v${to}. Installed plays, Wi-Fi and application data are kept.` : `Launcher v${from} cannot update itself, so this write also replaces it with v${to} and installs this play in a free slot. Other plays, Wi-Fi and application data are kept.`;
      return launcherPlay ? `Launcher v${from} is already installed. Writing it again keeps installed plays, Wi-Fi and application data.` : "Keeps the launcher and existing plays and installs this play in a free slot. A previous version of the same play is replaced only after the new image verifies.";
    }
    function render() {
      const release2 = play.publishedVersion, buildVersion = expectedApplicationVersion(release2);
      const versionNote = buildVersion === release2.version ? "" : `<p class="live-install-note">Community release v${esc(release2.version)} uses the verified firmware build v${esc(buildVersion)}.</p>`;
      const reviewed = multiCompatible(release2);
      let body;
      if (!supported() && ["mode", "connect"].includes(job.phase)) body = `<p class="dev-eyebrow">BROWSER COMPATIBILITY</p><h2>Switch browsers to install.</h2>${browserNotice(play.id)}<p>You can browse plays and download firmware in this browser. No device connection or write has started.</p>${action("Close", "close", "dev-border")}`;
      else if (launcherPlay && job.phase === "mode") body = `<p class="dev-eyebrow">SUGARAT LAUNCHER</p><h2>Install the launcher.</h2><p>${esc(play.title)} \xB7 v${esc(release2.version)}</p><p>${esc(launcherUsbOnly)}</p><p>The launcher keeps installed plays side by side and opens them from its home screen. The connected device is checked before anything is written.</p>${action("Continue", "multi")}`;
      else if (job.phase === "mode") body = `<p class="dev-eyebrow">INSTALL THIS PLAY</p><h2>How should it run?</h2><p>${esc(play.title)} \xB7 v${esc(release2.version)}</p>${versionNote}${isRadioDemo(play) ? '<p class="live-demo-note">Local test listing \xB7 real radio firmware. This build is for the Sugarat V1 badge with 32 MiB Flash.</p>' : ""}<div class="live-install-modes"><button class="live-mode" data-install-action="multi" ${reviewed ? "" : "disabled"}><strong>Multiple applications${reviewed ? ' <em class="live-mode-tag">Recommended</em>' : ""}</strong><span>${reviewed ? "Install into the launcher's app list next to other plays. The launcher is installed too when the device has none." : "This version has not passed community review and installs only in single mode."}</span></button><button class="live-mode" data-install-action="single"><strong>Single application</strong><span>Boot straight into this play. Replaces the launcher, other plays and device settings.</span></button></div><p class="dev-fine">Compatibility and available space are checked on the connected device.</p>`;
      else if (job.phase === "connect") body = `<p class="dev-eyebrow">01 / ENVIRONMENT & CONNECTION</p><h2>${supported() ? "Connect your badge." : "Use a browser with USB serial."}</h2><ul class="live-checklist"><li>${window.isSecureContext ? "\u2713" : "\xD7"} Secure page or localhost</li><li>${"serial" in navigator ? "\u2713" : "\xD7"} Browser Web Serial support</li><li>USB data cable \xB7 close other serial tools</li></ul>${!supported() ? "<p>Open this page in desktop Chrome or Edge over HTTPS or localhost. Safari on Mac cannot install firmware through this workflow.</p>" : '<p>Connect your Sugarat badge with a data cable. Select its USB serial port in the browser prompt.</p><details class="live-boot-help"><summary>Connection keeps failing? Use download mode</summary>' + downloadModeSteps + "</details>"}<label class="live-consent"><input type="checkbox" data-board-consent ${job.boardConsent ? "checked" : ""}> I have the Sugarat V1 round badge with 32 MiB Flash. I agree to reset it for inspection.</label><div class="dev-actions">${action("Connect & inspect", "connect", "dev-dark", !supported())}${launcherPlay ? "" : action("Change mode", "mode", "dev-border")}</div><p class="dev-fine">No firmware is written during this check.</p>`;
      else if (job.phase === "ready") {
        const plan = job.plan;
        body = `<p class="live-connected">\u25CF Device checked</p><h2>Ready to install.</h2><p>${esc(play.title)} \xB7 v${esc(release2.version)}</p>${versionNote}<dl class="live-metadata"><div><dt>Device</dt><dd>ESP32-S3 \xB7 32 MiB \xB7 ${esc(job.mac)}</dd></div><div><dt>Hardware</dt><dd>${esc(release2.hardwareRevision.name)} \xB7 confirmed by you</dd></div><div><dt>Mode</dt><dd>${plan.mode === "multi" ? "Multiple applications" : "Single application"}</dd></div><div><dt>Launcher</dt><dd>${plan.deviceLauncher ? `v${esc(plan.deviceLauncher)} on the device \xB7 ${plan.installedApps.length} ${plan.installedApps.length === 1 ? "play" : "plays"} installed` : "No Sugarat launcher on the device"}</dd></div>${plan.slotBytes ? `<div><dt>App space</dt><dd>${(plan.slotBytes / 1048576).toFixed(2)} MiB required \xB7 ${(plan.freeBytes / 1048576).toFixed(2)} MiB free before installation</dd></div>` : ""}</dl><p>${planEffect(plan)}</p>${plan.installedApps.length ? `<details><summary>Existing applications (${plan.installedApps.length})</summary><ul>${plan.installedApps.map((name) => `<li>${esc(name)}</li>`).join("")}</ul></details>` : ""}<details class="live-write-plan"><summary>Files and write locations</summary><ul>${plan.images.map((file) => `<li>${esc(file.name)} \xB7 0x${file.offset.toString(16)} \xB7 ${file.data.length.toLocaleString()} bytes</li>`).join("")}</ul></details><label class="live-consent"><input type="checkbox" data-write-consent> I accept the changes above and have saved any backup I need.</label><div class="dev-actions">${action("Install on device", "write")}${action("Back up device first", "backup", "dev-border")}${launcherPlay ? "" : action("Change mode", "mode", "dev-border")}</div><details><summary>Author\u2019s testing statement</summary><p class="live-preserve">${esc(play.testing || "Not provided")}</p></details>`;
      } else if (job.phase === "completed") body = `<p class="dev-eyebrow">INSTALLATION RESULT</p><h2>${job.started ? "Firmware started." : "Written and verified."}</h2><p>The firmware bytes have been verified on your device. ${job.started ? `Startup logs confirmed ${esc(job.plan.startup.project)} v${esc(job.plan.startup.version)}.` : "Application startup was not confirmed. Disconnect and power-cycle the badge if its screen stays black."}</p><p>${launcherPlay ? "The launcher home screen should appear on your badge." : job.mode === "multi" ? "Select this play from the launcher on your badge." : "Check the screen and controls on your badge."} Screen, touch, network and audio still need your confirmation.</p><div class="dev-actions">${action("Done", "close")}${action("Install again", "mode", "dev-border")}</div>`;
      else if (job.phase === "failed" && job.downloadMode) body = `<p class="dev-eyebrow">ONE MORE STEP</p><h2>Put your badge in download mode.</h2><p>The badge did not answer the automatic restart. This can happen while the current app keeps it busy. No firmware was written.</p>${downloadModeSteps}<div class="dev-actions">${action("Connect again", "reconnect", "dev-dark", !supported())}${action("Close", "close", "dev-border")}</div><p class="dev-fine">Select the badge\u2019s USB serial port in the browser prompt.</p>`;
      else if (job.phase === "failed") body = `<p class="dev-eyebrow">${job.verified ? "RESTART NEEDS ATTENTION" : "INSTALLATION STOPPED"}</p><h2>${job.written ? "Check your device." : "Let\u2019s try that again."}</h2><p role="alert">${esc(job.error)}</p><p>${job.verified ? "Written bytes were verified. Restart the badge and check its screen." : job.written ? "The write may be incomplete. Keep the badge connected. Re-enter download mode and reinstall before using it." : "No firmware write was started."}</p><div class="dev-actions">${action("Retry connection", "retry")}${action("Close", "close", "dev-border")}</div>`;
      else {
        const titles = { downloading: "Downloading this release\u2026", checking: "Inspecting your device\u2026", preparing: "Preparing the installation\u2026", writing: "Writing your new play\u2026", verifying: "Verifying written bytes\u2026", starting: "Restarting the badge\u2026", backup: "Reading a full device backup\u2026" };
        body = `<p class="dev-eyebrow">${job.phase === "backup" ? "DEVICE BACKUP" : "INSTALLATION IN PROGRESS"}</p><h2>${titles[job.phase] || "Preparing\u2026"}</h2><p>${job.phase === "backup" ? "Save the downloaded BIN somewhere safe. Keep this tab open and the cable connected." : "Keep the USB cable connected. You can minimise this dialog while the operation continues."}</p><progress ${job.progress === null ? "" : `value="${job.progress}"`} max="100" aria-label="${esc(titles[job.phase] || "Installation progress")}"></progress><p class="live-progress-value">${job.progress === null ? "Working\u2026" : Math.floor(job.progress) + "%"}</p><ol class="live-install-steps">${steps.map(([key, name]) => `<li ${key === job.phase ? 'aria-current="step"' : ""}>${name}</li>`).join("")}</ol>${action("Minimise", "minimise", "dev-border")}`;
      }
      dialog.innerHTML = `<button type="button" class="live-dialog-close" data-install-action="close" aria-label="${job.busy ? "Minimise installation" : "Close installation"}">${job.busy ? "\u2212" : "\xD7"}</button><div class="live-install-grid"><aside>${cover(play, true)}<h3>${esc(play.title)}</h3><p>Release ${esc(release2.version)}${buildVersion === release2.version ? "" : ` \xB7 firmware ${esc(buildVersion)}`}</p><span class="live-status-tag">${esc(job.phase)}</span></aside><section class="live-install-panel">${body}${job.note ? `<p class="live-install-note" role="status">${esc(job.note)}</p>` : ""}<details class="live-install-logs"><summary>Technical log</summary><pre data-install-log></pre></details></section></div>`;
      dialog.querySelector("[data-install-log]").textContent = job.log;
    }
    async function connect(port) {
      job.busy = true;
      job.note = "";
      job.written = false;
      job.verified = false;
      job.started = false;
      job.resetConfirmed = false;
      try {
        if (navigator.locks) {
          let accept, reject;
          const acquired = new Promise((yes, no) => {
            accept = yes;
            reject = no;
          });
          void navigator.locks.request("sugarat-web-installer", { ifAvailable: true }, (lock) => {
            if (!lock) {
              reject(new Error("Another Sugarat browser tab is using the installer."));
              return;
            }
            return new Promise((resolve) => {
              job.releaseLock = resolve;
              accept();
            });
          }).catch(reject);
          await acquired;
        }
        phase("downloading");
        const current2 = await detail(play.id, job.controller.signal);
        if (!current2.releases?.some((row) => row.id === play.publishedVersion.id) && current2.publishedVersion?.id !== play.publishedVersion.id) throw new Error("This published release changed. Reopen its details.");
        const bytes = await getPackage(play, job.controller.signal, (received, total) => {
          job.progress = received * 100 / total;
          const progress = dialog.querySelector("progress");
          if (progress) progress.value = job.progress;
          const value = dialog.querySelector(".live-progress-value");
          if (value) value.textContent = Math.floor(job.progress) + "%";
        }, { allowLauncherDownload: launcherPlay });
        const identity = validateApplication(bytes, releaseOf(play), { allowLauncher: launcherPlay });
        phase("checking");
        job.transport = new Transport(port, true);
        job.loader = new ESPLoader({ transport: job.transport, baudrate: 115200, terminal, debugLogging: false, serialOptions: { bufferSize: 65536 } });
        await job.loader.main();
        const security = await job.loader.getSecurityInfo();
        const encryptionEnabled = [...security.flashCryptCnt.toString(2)].filter((bit) => bit === "1").length % 2 === 1;
        if (job.loader.chip.CHIP_NAME !== "ESP32-S3" || await job.loader.detectFlashSize() !== "32MB") throw new Error("Device mismatch: this installer requires an ESP32-S3 with 32 MiB Flash.");
        if (security.parsedFlags.SECURE_BOOT_EN || security.parsedFlags.SECURE_DOWNLOAD_ENABLE || encryptionEnabled) throw new Error("Secure Boot or Flash Encryption is enabled. Installation is not supported.");
        job.mac = await job.loader.chip.readMac(job.loader);
        if (!/^([a-f0-9]{2}:){5}[a-f0-9]{2}$/i.test(job.mac)) throw new Error("Device identity could not be read.");
        job.plan = await prepareInstall({
          detail: play,
          bytes,
          identity,
          mode: job.mode,
          read: (offset, count) => readFlashVerified(job.loader, offset, count),
          asset: async (name) => {
            const response = await fetch((radioFiles.some((file) => file.name === name) ? radioBase : "/assets/firmware/") + name, { signal: job.controller.signal });
            if (!response.ok) throw new Error("Platform firmware is unavailable.");
            return new Uint8Array(await response.arrayBuffer());
          },
          latestLauncher: () => {
            log("Downloading the newest Sugarat launcher\n");
            return latestLauncher(job.controller.signal);
          },
          slotCover: async () => {
            if (!play.coverUrl) return emptySlotCover();
            const response = await fetch(coverUrl(play), { signal: job.controller.signal, mode: "cors", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
            if (!response.ok) throw new Error("Application cover is unavailable.");
            return encodeSlotCover(new Uint8Array(await response.arrayBuffer()), identity.project);
          }
        });
        phase("ready");
      } catch (error) {
        await release(true);
        fail(error);
      } finally {
        job.busy = false;
        render();
      }
    }
    async function write() {
      job.busy = true;
      job.note = "";
      try {
        if (job.plan.launcherRelease && !launcherPlay) await assertLatestLauncher(job.plan.launcherRelease, job.controller.signal);
        await executeInstallPlan({
          loader: job.loader,
          plan: job.plan,
          mac: job.mac,
          log,
          read: (offset, count) => readFlashVerified(job.loader, offset, count),
          event: (name, progress = null) => {
            if (name === "writing") job.written = true;
            if (job.phase !== name) phase(name, progress);
            else {
              job.progress = progress;
              const bar = dialog.querySelector("progress");
              if (bar && progress !== null) bar.value = progress;
              const value = dialog.querySelector(".live-progress-value");
              if (value && progress !== null) value.textContent = Math.floor(progress) + "%";
            }
          }
        });
        job.verified = true;
        phase("starting");
        const startup = await restartAndObserve({ transport: job.transport, identity: job.plan.startup, log });
        job.resetConfirmed = startup.resetSent;
        job.started = startup.started;
        if (startup.failed) throw new Error("Application startup failed: " + startup.message);
        if (startup.message) {
          job.note = startup.message;
          log(startup.message + "\n");
        }
        await release(false);
        phase("completed");
      } catch (error) {
        await release(false);
        fail(error);
      } finally {
        job.busy = false;
        render();
      }
    }
    async function backup() {
      job.busy = true;
      job.note = "";
      phase("backup", 0);
      try {
        const bytes = await readFlashVerified(job.loader, 0, 33554432, { ...backupRead, onProgress: (count, total) => {
          const progress = dialog.querySelector("progress");
          if (progress) progress.value = count * 100 / total;
        } });
        if (bytes.length !== 33554432) throw new Error("The backup is incomplete.");
        const href = URL.createObjectURL(new Blob([bytes])), link = document.createElement("a");
        link.href = href;
        link.download = `sugarat-backup-${job.mac.replaceAll(":", "")}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.bin`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(href), 6e4);
        job.note = "Full device backup read. Save the downloaded file before installation.";
        phase("ready");
      } catch (error) {
        await release(false);
        fail(error);
      } finally {
        job.busy = false;
        render();
      }
    }
    function choosePort() {
      job.busy = true;
      navigator.serial.requestPort().then((port) => connect(port)).catch((error) => {
        job.busy = false;
        job.note = error.name === "NotFoundError" ? "No port selected. Connect the badge and try again." : error.message;
        render();
      });
    }
    dialog.addEventListener("click", (event) => {
      const button = event.target.closest("[data-install-action]");
      if (!button || button.disabled) return;
      const key = button.dataset.installAction;
      if (key === "close" || key === "minimise") {
        void close();
        return;
      }
      if (job.busy) return;
      if (key === "single" && !launcherPlay || key === "multi") {
        job.mode = key;
        phase("connect");
      }
      if (key === "mode" || key === "retry") {
        job.busy = true;
        void release(!job.written).then(() => {
          job.busy = false;
          job.note = "";
          phase(key === "mode" ? "mode" : "connect");
        });
      }
      if (key === "connect") {
        if (!supported()) {
          render();
          return;
        }
        if (!dialog.querySelector("[data-board-consent]")?.checked) {
          job.note = "Confirm the board model and reset permission to continue.";
          render();
          return;
        }
        job.boardConsent = true;
        choosePort();
      }
      if (key === "reconnect" && supported()) choosePort();
      if (key === "write") {
        if (!dialog.querySelector("[data-write-consent]")?.checked) {
          job.note = "Accept the reviewed installation plan before writing.";
          render();
          return;
        }
        void write();
      }
      if (key === "backup") void backup();
    });
    job.close = close;
    render();
    dialog.showModal();
  }
  var releaseOf = (play) => play.publishedVersion;

  // node_modules/qrcode-generator/dist/qrcode.mjs
  var qrcode = function(typeNumber, errorCorrectionLevel) {
    const PAD0 = 236;
    const PAD1 = 17;
    let _typeNumber = typeNumber;
    const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    let _modules = null;
    let _moduleCount = 0;
    let _dataCache = null;
    const _dataList = [];
    const _this = {};
    const makeImpl = function(test, maskPattern) {
      _moduleCount = _typeNumber * 4 + 17;
      _modules = (function(moduleCount) {
        const modules = new Array(moduleCount);
        for (let row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (let col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      })(_moduleCount);
      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);
      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }
      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }
      mapData(_dataCache, maskPattern);
    };
    const setupPositionProbePattern = function(row, col) {
      for (let r = -1; r <= 7; r += 1) {
        if (row + r <= -1 || _moduleCount <= row + r) continue;
        for (let c2 = -1; c2 <= 7; c2 += 1) {
          if (col + c2 <= -1 || _moduleCount <= col + c2) continue;
          if (0 <= r && r <= 6 && (c2 == 0 || c2 == 6) || 0 <= c2 && c2 <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c2 && c2 <= 4) {
            _modules[row + r][col + c2] = true;
          } else {
            _modules[row + r][col + c2] = false;
          }
        }
      }
    };
    const getBestMaskPattern = function() {
      let minLostPoint = 0;
      let pattern = 0;
      for (let i2 = 0; i2 < 8; i2 += 1) {
        makeImpl(true, i2);
        const lostPoint = QRUtil.getLostPoint(_this);
        if (i2 == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i2;
        }
      }
      return pattern;
    };
    const setupTimingPattern = function() {
      for (let r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = r % 2 == 0;
      }
      for (let c2 = 8; c2 < _moduleCount - 8; c2 += 1) {
        if (_modules[6][c2] != null) {
          continue;
        }
        _modules[6][c2] = c2 % 2 == 0;
      }
    };
    const setupPositionAdjustPattern = function() {
      const pos = QRUtil.getPatternPosition(_typeNumber);
      for (let i2 = 0; i2 < pos.length; i2 += 1) {
        for (let j2 = 0; j2 < pos.length; j2 += 1) {
          const row = pos[i2];
          const col = pos[j2];
          if (_modules[row][col] != null) {
            continue;
          }
          for (let r = -2; r <= 2; r += 1) {
            for (let c2 = -2; c2 <= 2; c2 += 1) {
              if (r == -2 || r == 2 || c2 == -2 || c2 == 2 || r == 0 && c2 == 0) {
                _modules[row + r][col + c2] = true;
              } else {
                _modules[row + r][col + c2] = false;
              }
            }
          }
        }
      }
    };
    const setupTypeNumber = function(test) {
      const bits = QRUtil.getBCHTypeNumber(_typeNumber);
      for (let i2 = 0; i2 < 18; i2 += 1) {
        const mod = !test && (bits >> i2 & 1) == 1;
        _modules[Math.floor(i2 / 3)][i2 % 3 + _moduleCount - 8 - 3] = mod;
      }
      for (let i2 = 0; i2 < 18; i2 += 1) {
        const mod = !test && (bits >> i2 & 1) == 1;
        _modules[i2 % 3 + _moduleCount - 8 - 3][Math.floor(i2 / 3)] = mod;
      }
    };
    const setupTypeInfo = function(test, maskPattern) {
      const data = _errorCorrectionLevel << 3 | maskPattern;
      const bits = QRUtil.getBCHTypeInfo(data);
      for (let i2 = 0; i2 < 15; i2 += 1) {
        const mod = !test && (bits >> i2 & 1) == 1;
        if (i2 < 6) {
          _modules[i2][8] = mod;
        } else if (i2 < 8) {
          _modules[i2 + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i2][8] = mod;
        }
      }
      for (let i2 = 0; i2 < 15; i2 += 1) {
        const mod = !test && (bits >> i2 & 1) == 1;
        if (i2 < 8) {
          _modules[8][_moduleCount - i2 - 1] = mod;
        } else if (i2 < 9) {
          _modules[8][15 - i2 - 1 + 1] = mod;
        } else {
          _modules[8][15 - i2 - 1] = mod;
        }
      }
      _modules[_moduleCount - 8][8] = !test;
    };
    const mapData = function(data, maskPattern) {
      let inc = -1;
      let row = _moduleCount - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      const maskFunc = QRUtil.getMaskFunction(maskPattern);
      for (let col = _moduleCount - 1; col > 0; col -= 2) {
        if (col == 6) col -= 1;
        while (true) {
          for (let c2 = 0; c2 < 2; c2 += 1) {
            if (_modules[row][col - c2] == null) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) == 1;
              }
              const mask = maskFunc(row, col - c2);
              if (mask) {
                dark = !dark;
              }
              _modules[row][col - c2] = dark;
              bitIndex -= 1;
              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };
    const createBytes = function(buffer, rsBlocks) {
      let offset = 0;
      let maxDcCount = 0;
      let maxEcCount = 0;
      const dcdata = new Array(rsBlocks.length);
      const ecdata = new Array(rsBlocks.length);
      for (let r = 0; r < rsBlocks.length; r += 1) {
        const dcCount = rsBlocks[r].dataCount;
        const ecCount = rsBlocks[r].totalCount - dcCount;
        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);
        dcdata[r] = new Array(dcCount);
        for (let i2 = 0; i2 < dcdata[r].length; i2 += 1) {
          dcdata[r][i2] = 255 & buffer.getBuffer()[i2 + offset];
        }
        offset += dcCount;
        const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
        const modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (let i2 = 0; i2 < ecdata[r].length; i2 += 1) {
          const modIndex = i2 + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i2] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
        }
      }
      let totalCodeCount = 0;
      for (let i2 = 0; i2 < rsBlocks.length; i2 += 1) {
        totalCodeCount += rsBlocks[i2].totalCount;
      }
      const data = new Array(totalCodeCount);
      let index = 0;
      for (let i2 = 0; i2 < maxDcCount; i2 += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i2 < dcdata[r].length) {
            data[index] = dcdata[r][i2];
            index += 1;
          }
        }
      }
      for (let i2 = 0; i2 < maxEcCount; i2 += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i2 < ecdata[r].length) {
            data[index] = ecdata[r][i2];
            index += 1;
          }
        }
      }
      return data;
    };
    const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
      const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
      const buffer = qrBitBuffer();
      for (let i2 = 0; i2 < dataList.length; i2 += 1) {
        const data = dataList[i2];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
        data.write(buffer);
      }
      let totalDataCount = 0;
      for (let i2 = 0; i2 < rsBlocks.length; i2 += 1) {
        totalDataCount += rsBlocks[i2].dataCount;
      }
      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }
      while (true) {
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }
      return createBytes(buffer, rsBlocks);
    };
    _this.addData = function(data, mode) {
      mode = mode || "Byte";
      let newData = null;
      switch (mode) {
        case "Numeric":
          newData = qrNumber(data);
          break;
        case "Alphanumeric":
          newData = qrAlphaNum(data);
          break;
        case "Byte":
          newData = qr8BitByte(data);
          break;
        case "Kanji":
          newData = qrKanji(data);
          break;
        default:
          throw "mode:" + mode;
      }
      _dataList.push(newData);
      _dataCache = null;
    };
    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + "," + col;
      }
      return _modules[row][col];
    };
    _this.getModuleCount = function() {
      return _moduleCount;
    };
    _this.make = function() {
      if (_typeNumber < 1) {
        let typeNumber2 = 1;
        for (; typeNumber2 < 40; typeNumber2++) {
          const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
          const buffer = qrBitBuffer();
          for (let i2 = 0; i2 < _dataList.length; i2++) {
            const data = _dataList[i2];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          let totalDataCount = 0;
          for (let i2 = 0; i2 < rsBlocks.length; i2++) {
            totalDataCount += rsBlocks[i2].dataCount;
          }
          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }
        _typeNumber = typeNumber2;
      }
      makeImpl(false, getBestMaskPattern());
    };
    _this.createTableTag = function(cellSize, margin2) {
      cellSize = cellSize || 2;
      margin2 = typeof margin2 == "undefined" ? cellSize * 4 : margin2;
      let qrHtml = "";
      qrHtml += '<table style="';
      qrHtml += " border-width: 0px; border-style: none;";
      qrHtml += " border-collapse: collapse;";
      qrHtml += " padding: 0px; margin: " + margin2 + "px;";
      qrHtml += '">';
      qrHtml += "<tbody>";
      for (let r = 0; r < _this.getModuleCount(); r += 1) {
        qrHtml += "<tr>";
        for (let c2 = 0; c2 < _this.getModuleCount(); c2 += 1) {
          qrHtml += '<td style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: 0px;";
          qrHtml += " width: " + cellSize + "px;";
          qrHtml += " height: " + cellSize + "px;";
          qrHtml += " background-color: ";
          qrHtml += _this.isDark(r, c2) ? "#000000" : "#ffffff";
          qrHtml += ";";
          qrHtml += '"/>';
        }
        qrHtml += "</tr>";
      }
      qrHtml += "</tbody>";
      qrHtml += "</table>";
      return qrHtml;
    };
    _this.createSvgTag = function(cellSize, margin2, alt, title) {
      let opts = {};
      if (typeof arguments[0] == "object") {
        opts = arguments[0];
        cellSize = opts.cellSize;
        margin2 = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }
      cellSize = cellSize || 2;
      margin2 = typeof margin2 == "undefined" ? cellSize * 4 : margin2;
      alt = typeof alt === "string" ? { text: alt } : alt || {};
      alt.text = alt.text || null;
      alt.id = alt.text ? alt.id || "qrcode-description" : null;
      title = typeof title === "string" ? { text: title } : title || {};
      title.text = title.text || null;
      title.id = title.text ? title.id || "qrcode-title" : null;
      const size2 = _this.getModuleCount() * cellSize + margin2 * 2;
      let c2, mc, r, mr, qrSvg = "", rect;
      rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size2 + 'px" height="' + size2 + 'px"' : "";
      qrSvg += ' viewBox="0 0 ' + size2 + " " + size2 + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
      qrSvg += ">";
      qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
      qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';
      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin2;
        for (c2 = 0; c2 < _this.getModuleCount(); c2 += 1) {
          if (_this.isDark(r, c2)) {
            mc = c2 * cellSize + margin2;
            qrSvg += "M" + mc + "," + mr + rect;
          }
        }
      }
      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += "</svg>";
      return qrSvg;
    };
    _this.createDataURL = function(cellSize, margin2) {
      cellSize = cellSize || 2;
      margin2 = typeof margin2 == "undefined" ? cellSize * 4 : margin2;
      const size2 = _this.getModuleCount() * cellSize + margin2 * 2;
      const min = margin2;
      const max = size2 - margin2;
      return createDataURL(size2, size2, function(x2, y2) {
        if (min <= x2 && x2 < max && min <= y2 && y2 < max) {
          const c2 = Math.floor((x2 - min) / cellSize);
          const r = Math.floor((y2 - min) / cellSize);
          return _this.isDark(r, c2) ? 0 : 1;
        } else {
          return 1;
        }
      });
    };
    _this.createImgTag = function(cellSize, margin2, alt) {
      cellSize = cellSize || 2;
      margin2 = typeof margin2 == "undefined" ? cellSize * 4 : margin2;
      const size2 = _this.getModuleCount() * cellSize + margin2 * 2;
      let img = "";
      img += "<img";
      img += ' src="';
      img += _this.createDataURL(cellSize, margin2);
      img += '"';
      img += ' width="';
      img += size2;
      img += '"';
      img += ' height="';
      img += size2;
      img += '"';
      if (alt) {
        img += ' alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += "/>";
      return img;
    };
    const escapeXml = function(s) {
      let escaped = "";
      for (let i2 = 0; i2 < s.length; i2 += 1) {
        const c2 = s.charAt(i2);
        switch (c2) {
          case "<":
            escaped += "&lt;";
            break;
          case ">":
            escaped += "&gt;";
            break;
          case "&":
            escaped += "&amp;";
            break;
          case '"':
            escaped += "&quot;";
            break;
          default:
            escaped += c2;
            break;
        }
      }
      return escaped;
    };
    const _createHalfASCII = function(margin2) {
      const cellSize = 1;
      margin2 = typeof margin2 == "undefined" ? cellSize * 2 : margin2;
      const size2 = _this.getModuleCount() * cellSize + margin2 * 2;
      const min = margin2;
      const max = size2 - margin2;
      let y2, x2, r1, r2, p;
      const blocks = {
        "\u2588\u2588": "\u2588",
        "\u2588 ": "\u2580",
        " \u2588": "\u2584",
        "  ": " "
      };
      const blocksLastLineNoMargin = {
        "\u2588\u2588": "\u2580",
        "\u2588 ": "\u2580",
        " \u2588": " ",
        "  ": " "
      };
      let ascii = "";
      for (y2 = 0; y2 < size2; y2 += 2) {
        r1 = Math.floor((y2 - min) / cellSize);
        r2 = Math.floor((y2 + 1 - min) / cellSize);
        for (x2 = 0; x2 < size2; x2 += 1) {
          p = "\u2588";
          if (min <= x2 && x2 < max && min <= y2 && y2 < max && _this.isDark(r1, Math.floor((x2 - min) / cellSize))) {
            p = " ";
          }
          if (min <= x2 && x2 < max && min <= y2 + 1 && y2 + 1 < max && _this.isDark(r2, Math.floor((x2 - min) / cellSize))) {
            p += " ";
          } else {
            p += "\u2588";
          }
          ascii += margin2 < 1 && y2 + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
        }
        ascii += "\n";
      }
      if (size2 % 2 && margin2 > 0) {
        return ascii.substring(0, ascii.length - size2 - 1) + Array(size2 + 1).join("\u2580");
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.createASCII = function(cellSize, margin2) {
      cellSize = cellSize || 1;
      if (cellSize < 2) {
        return _createHalfASCII(margin2);
      }
      cellSize -= 1;
      margin2 = typeof margin2 == "undefined" ? cellSize * 2 : margin2;
      const size2 = _this.getModuleCount() * cellSize + margin2 * 2;
      const min = margin2;
      const max = size2 - margin2;
      let y2, x2, r, p;
      const white = Array(cellSize + 1).join("\u2588\u2588");
      const black = Array(cellSize + 1).join("  ");
      let ascii = "";
      let line = "";
      for (y2 = 0; y2 < size2; y2 += 1) {
        r = Math.floor((y2 - min) / cellSize);
        line = "";
        for (x2 = 0; x2 < size2; x2 += 1) {
          p = 1;
          if (min <= x2 && x2 < max && min <= y2 && y2 < max && _this.isDark(r, Math.floor((x2 - min) / cellSize))) {
            p = 0;
          }
          line += p ? white : black;
        }
        for (r = 0; r < cellSize; r += 1) {
          ascii += line + "\n";
        }
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      const length = _this.getModuleCount();
      for (let row = 0; row < length; row++) {
        for (let col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? "black" : "white";
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    };
    return _this;
  };
  qrcode.stringToBytes = function(s) {
    const bytes = [];
    for (let i2 = 0; i2 < s.length; i2 += 1) {
      const c2 = s.charCodeAt(i2);
      bytes.push(c2 & 255);
    }
    return bytes;
  };
  qrcode.createStringToBytes = function(unicodeData, numChars) {
    const unicodeMap = (function() {
      const bin = base64DecodeInputStream(unicodeData);
      const read = function() {
        const b2 = bin.read();
        if (b2 == -1) throw "eof";
        return b2;
      };
      let count = 0;
      const unicodeMap2 = {};
      while (true) {
        const b0 = bin.read();
        if (b0 == -1) break;
        const b1 = read();
        const b2 = read();
        const b3 = read();
        const k = String.fromCharCode(b0 << 8 | b1);
        const v = b2 << 8 | b3;
        unicodeMap2[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + " != " + numChars;
      }
      return unicodeMap2;
    })();
    const unknownChar = "?".charCodeAt(0);
    return function(s) {
      const bytes = [];
      for (let i2 = 0; i2 < s.length; i2 += 1) {
        const c2 = s.charCodeAt(i2);
        if (c2 < 128) {
          bytes.push(c2);
        } else {
          const b2 = unicodeMap[s.charAt(i2)];
          if (typeof b2 == "number") {
            if ((b2 & 255) == b2) {
              bytes.push(b2);
            } else {
              bytes.push(b2 >>> 8);
              bytes.push(b2 & 255);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };
  var QRMode = {
    MODE_NUMBER: 1 << 0,
    MODE_ALPHA_NUM: 1 << 1,
    MODE_8BIT_BYTE: 1 << 2,
    MODE_KANJI: 1 << 3
  };
  var QRErrorCorrectionLevel = {
    L: 1,
    M: 0,
    Q: 3,
    H: 2
  };
  var QRMaskPattern = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  };
  var QRUtil = (function() {
    const PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    const _this = {};
    const getBCHDigit = function(data) {
      let digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };
    _this.getBCHTypeInfo = function(data) {
      let d2 = data << 10;
      while (getBCHDigit(d2) - getBCHDigit(G15) >= 0) {
        d2 ^= G15 << getBCHDigit(d2) - getBCHDigit(G15);
      }
      return (data << 10 | d2) ^ G15_MASK;
    };
    _this.getBCHTypeNumber = function(data) {
      let d2 = data << 12;
      while (getBCHDigit(d2) - getBCHDigit(G18) >= 0) {
        d2 ^= G18 << getBCHDigit(d2) - getBCHDigit(G18);
      }
      return data << 12 | d2;
    };
    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };
    _this.getMaskFunction = function(maskPattern) {
      switch (maskPattern) {
        case QRMaskPattern.PATTERN000:
          return function(i2, j2) {
            return (i2 + j2) % 2 == 0;
          };
        case QRMaskPattern.PATTERN001:
          return function(i2, j2) {
            return i2 % 2 == 0;
          };
        case QRMaskPattern.PATTERN010:
          return function(i2, j2) {
            return j2 % 3 == 0;
          };
        case QRMaskPattern.PATTERN011:
          return function(i2, j2) {
            return (i2 + j2) % 3 == 0;
          };
        case QRMaskPattern.PATTERN100:
          return function(i2, j2) {
            return (Math.floor(i2 / 2) + Math.floor(j2 / 3)) % 2 == 0;
          };
        case QRMaskPattern.PATTERN101:
          return function(i2, j2) {
            return i2 * j2 % 2 + i2 * j2 % 3 == 0;
          };
        case QRMaskPattern.PATTERN110:
          return function(i2, j2) {
            return (i2 * j2 % 2 + i2 * j2 % 3) % 2 == 0;
          };
        case QRMaskPattern.PATTERN111:
          return function(i2, j2) {
            return (i2 * j2 % 3 + (i2 + j2) % 2) % 2 == 0;
          };
        default:
          throw "bad maskPattern:" + maskPattern;
      }
    };
    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      let a2 = qrPolynomial([1], 0);
      for (let i2 = 0; i2 < errorCorrectLength; i2 += 1) {
        a2 = a2.multiply(qrPolynomial([1, QRMath.gexp(i2)], 0));
      }
      return a2;
    };
    _this.getLengthInBits = function(mode, type) {
      if (1 <= type && type < 10) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 10;
          case QRMode.MODE_ALPHA_NUM:
            return 9;
          case QRMode.MODE_8BIT_BYTE:
            return 8;
          case QRMode.MODE_KANJI:
            return 8;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 27) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 12;
          case QRMode.MODE_ALPHA_NUM:
            return 11;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 10;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 41) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 14;
          case QRMode.MODE_ALPHA_NUM:
            return 13;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 12;
          default:
            throw "mode:" + mode;
        }
      } else {
        throw "type:" + type;
      }
    };
    _this.getLostPoint = function(qrcode2) {
      const moduleCount = qrcode2.getModuleCount();
      let lostPoint = 0;
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          let sameCount = 0;
          const dark = qrcode2.isDark(row, col);
          for (let r = -1; r <= 1; r += 1) {
            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }
            for (let c2 = -1; c2 <= 1; c2 += 1) {
              if (col + c2 < 0 || moduleCount <= col + c2) {
                continue;
              }
              if (r == 0 && c2 == 0) {
                continue;
              }
              if (dark == qrcode2.isDark(row + r, col + c2)) {
                sameCount += 1;
              }
            }
          }
          if (sameCount > 5) {
            lostPoint += 3 + sameCount - 5;
          }
        }
      }
      ;
      for (let row = 0; row < moduleCount - 1; row += 1) {
        for (let col = 0; col < moduleCount - 1; col += 1) {
          let count = 0;
          if (qrcode2.isDark(row, col)) count += 1;
          if (qrcode2.isDark(row + 1, col)) count += 1;
          if (qrcode2.isDark(row, col + 1)) count += 1;
          if (qrcode2.isDark(row + 1, col + 1)) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
            lostPoint += 40;
          }
        }
      }
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
            lostPoint += 40;
          }
        }
      }
      let darkCount = 0;
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount; row += 1) {
          if (qrcode2.isDark(row, col)) {
            darkCount += 1;
          }
        }
      }
      const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;
      return lostPoint;
    };
    return _this;
  })();
  var QRMath = (function() {
    const EXP_TABLE = new Array(256);
    const LOG_TABLE = new Array(256);
    for (let i2 = 0; i2 < 8; i2 += 1) {
      EXP_TABLE[i2] = 1 << i2;
    }
    for (let i2 = 8; i2 < 256; i2 += 1) {
      EXP_TABLE[i2] = EXP_TABLE[i2 - 4] ^ EXP_TABLE[i2 - 5] ^ EXP_TABLE[i2 - 6] ^ EXP_TABLE[i2 - 8];
    }
    for (let i2 = 0; i2 < 255; i2 += 1) {
      LOG_TABLE[EXP_TABLE[i2]] = i2;
    }
    const _this = {};
    _this.glog = function(n) {
      if (n < 1) {
        throw "glog(" + n + ")";
      }
      return LOG_TABLE[n];
    };
    _this.gexp = function(n) {
      while (n < 0) {
        n += 255;
      }
      while (n >= 256) {
        n -= 255;
      }
      return EXP_TABLE[n];
    };
    return _this;
  })();
  var qrPolynomial = function(num, shift) {
    if (typeof num.length == "undefined") {
      throw num.length + "/" + shift;
    }
    const _num = (function() {
      let offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      const _num2 = new Array(num.length - offset + shift);
      for (let i2 = 0; i2 < num.length - offset; i2 += 1) {
        _num2[i2] = num[i2 + offset];
      }
      return _num2;
    })();
    const _this = {};
    _this.getAt = function(index) {
      return _num[index];
    };
    _this.getLength = function() {
      return _num.length;
    };
    _this.multiply = function(e2) {
      const num2 = new Array(_this.getLength() + e2.getLength() - 1);
      for (let i2 = 0; i2 < _this.getLength(); i2 += 1) {
        for (let j2 = 0; j2 < e2.getLength(); j2 += 1) {
          num2[i2 + j2] ^= QRMath.gexp(QRMath.glog(_this.getAt(i2)) + QRMath.glog(e2.getAt(j2)));
        }
      }
      return qrPolynomial(num2, 0);
    };
    _this.mod = function(e2) {
      if (_this.getLength() - e2.getLength() < 0) {
        return _this;
      }
      const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e2.getAt(0));
      const num2 = new Array(_this.getLength());
      for (let i2 = 0; i2 < _this.getLength(); i2 += 1) {
        num2[i2] = _this.getAt(i2);
      }
      for (let i2 = 0; i2 < e2.getLength(); i2 += 1) {
        num2[i2] ^= QRMath.gexp(QRMath.glog(e2.getAt(i2)) + ratio);
      }
      return qrPolynomial(num2, 0).mod(e2);
    };
    return _this;
  };
  var QRRSBlock = (function() {
    const RS_BLOCK_TABLE = [
      // L
      // M
      // Q
      // H
      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];
    const qrRSBlock = function(totalCount, dataCount) {
      const _this2 = {};
      _this2.totalCount = totalCount;
      _this2.dataCount = dataCount;
      return _this2;
    };
    const _this = {};
    const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case QRErrorCorrectionLevel.L:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectionLevel.M:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectionLevel.Q:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectionLevel.H:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
      const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
      if (typeof rsBlock == "undefined") {
        throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
      }
      const length = rsBlock.length / 3;
      const list2 = [];
      for (let i2 = 0; i2 < length; i2 += 1) {
        const count = rsBlock[i2 * 3 + 0];
        const totalCount = rsBlock[i2 * 3 + 1];
        const dataCount = rsBlock[i2 * 3 + 2];
        for (let j2 = 0; j2 < count; j2 += 1) {
          list2.push(qrRSBlock(totalCount, dataCount));
        }
      }
      return list2;
    };
    return _this;
  })();
  var qrBitBuffer = function() {
    const _buffer = [];
    let _length = 0;
    const _this = {};
    _this.getBuffer = function() {
      return _buffer;
    };
    _this.getAt = function(index) {
      const bufIndex = Math.floor(index / 8);
      return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
    };
    _this.put = function(num, length) {
      for (let i2 = 0; i2 < length; i2 += 1) {
        _this.putBit((num >>> length - i2 - 1 & 1) == 1);
      }
    };
    _this.getLengthInBits = function() {
      return _length;
    };
    _this.putBit = function(bit) {
      const bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }
      if (bit) {
        _buffer[bufIndex] |= 128 >>> _length % 8;
      }
      _length += 1;
    };
    return _this;
  };
  var qrNumber = function(data) {
    const _mode = QRMode.MODE_NUMBER;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const data2 = _data;
      let i2 = 0;
      while (i2 + 2 < data2.length) {
        buffer.put(strToNum(data2.substring(i2, i2 + 3)), 10);
        i2 += 3;
      }
      if (i2 < data2.length) {
        if (data2.length - i2 == 1) {
          buffer.put(strToNum(data2.substring(i2, i2 + 1)), 4);
        } else if (data2.length - i2 == 2) {
          buffer.put(strToNum(data2.substring(i2, i2 + 2)), 7);
        }
      }
    };
    const strToNum = function(s) {
      let num = 0;
      for (let i2 = 0; i2 < s.length; i2 += 1) {
        num = num * 10 + chatToNum(s.charAt(i2));
      }
      return num;
    };
    const chatToNum = function(c2) {
      if ("0" <= c2 && c2 <= "9") {
        return c2.charCodeAt(0) - "0".charCodeAt(0);
      }
      throw "illegal char :" + c2;
    };
    return _this;
  };
  var qrAlphaNum = function(data) {
    const _mode = QRMode.MODE_ALPHA_NUM;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const s = _data;
      let i2 = 0;
      while (i2 + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i2)) * 45 + getCode(s.charAt(i2 + 1)),
          11
        );
        i2 += 2;
      }
      if (i2 < s.length) {
        buffer.put(getCode(s.charAt(i2)), 6);
      }
    };
    const getCode = function(c2) {
      if ("0" <= c2 && c2 <= "9") {
        return c2.charCodeAt(0) - "0".charCodeAt(0);
      } else if ("A" <= c2 && c2 <= "Z") {
        return c2.charCodeAt(0) - "A".charCodeAt(0) + 10;
      } else {
        switch (c2) {
          case " ":
            return 36;
          case "$":
            return 37;
          case "%":
            return 38;
          case "*":
            return 39;
          case "+":
            return 40;
          case "-":
            return 41;
          case ".":
            return 42;
          case "/":
            return 43;
          case ":":
            return 44;
          default:
            throw "illegal char :" + c2;
        }
      }
    };
    return _this;
  };
  var qr8BitByte = function(data) {
    const _mode = QRMode.MODE_8BIT_BYTE;
    const _data = data;
    const _bytes = qrcode.stringToBytes(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _bytes.length;
    };
    _this.write = function(buffer) {
      for (let i2 = 0; i2 < _bytes.length; i2 += 1) {
        buffer.put(_bytes[i2], 8);
      }
    };
    return _this;
  };
  var qrKanji = function(data) {
    const _mode = QRMode.MODE_KANJI;
    const _data = data;
    const stringToBytes2 = qrcode.stringToBytes;
    !(function(c2, code) {
      const test = stringToBytes2(c2);
      if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
        throw "sjis not supported.";
      }
    })("\u53CB", 38726);
    const _bytes = stringToBytes2(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };
    _this.write = function(buffer) {
      const data2 = _bytes;
      let i2 = 0;
      while (i2 + 1 < data2.length) {
        let c2 = (255 & data2[i2]) << 8 | 255 & data2[i2 + 1];
        if (33088 <= c2 && c2 <= 40956) {
          c2 -= 33088;
        } else if (57408 <= c2 && c2 <= 60351) {
          c2 -= 49472;
        } else {
          throw "illegal char at " + (i2 + 1) + "/" + c2;
        }
        c2 = (c2 >>> 8 & 255) * 192 + (c2 & 255);
        buffer.put(c2, 13);
        i2 += 2;
      }
      if (i2 < data2.length) {
        throw "illegal char at " + (i2 + 1);
      }
    };
    return _this;
  };
  var byteArrayOutputStream = function() {
    const _bytes = [];
    const _this = {};
    _this.writeByte = function(b2) {
      _bytes.push(b2 & 255);
    };
    _this.writeShort = function(i2) {
      _this.writeByte(i2);
      _this.writeByte(i2 >>> 8);
    };
    _this.writeBytes = function(b2, off, len) {
      off = off || 0;
      len = len || b2.length;
      for (let i2 = 0; i2 < len; i2 += 1) {
        _this.writeByte(b2[i2 + off]);
      }
    };
    _this.writeString = function(s) {
      for (let i2 = 0; i2 < s.length; i2 += 1) {
        _this.writeByte(s.charCodeAt(i2));
      }
    };
    _this.toByteArray = function() {
      return _bytes;
    };
    _this.toString = function() {
      let s = "";
      s += "[";
      for (let i2 = 0; i2 < _bytes.length; i2 += 1) {
        if (i2 > 0) {
          s += ",";
        }
        s += _bytes[i2];
      }
      s += "]";
      return s;
    };
    return _this;
  };
  var base64EncodeOutputStream = function() {
    let _buffer = 0;
    let _buflen = 0;
    let _length = 0;
    let _base64 = "";
    const _this = {};
    const writeEncoded = function(b2) {
      _base64 += String.fromCharCode(encode2(b2 & 63));
    };
    const encode2 = function(n) {
      if (n < 0) {
        throw "n:" + n;
      } else if (n < 26) {
        return 65 + n;
      } else if (n < 52) {
        return 97 + (n - 26);
      } else if (n < 62) {
        return 48 + (n - 52);
      } else if (n == 62) {
        return 43;
      } else if (n == 63) {
        return 47;
      } else {
        throw "n:" + n;
      }
    };
    _this.writeByte = function(n) {
      _buffer = _buffer << 8 | n & 255;
      _buflen += 8;
      _length += 1;
      while (_buflen >= 6) {
        writeEncoded(_buffer >>> _buflen - 6);
        _buflen -= 6;
      }
    };
    _this.flush = function() {
      if (_buflen > 0) {
        writeEncoded(_buffer << 6 - _buflen);
        _buffer = 0;
        _buflen = 0;
      }
      if (_length % 3 != 0) {
        const padlen = 3 - _length % 3;
        for (let i2 = 0; i2 < padlen; i2 += 1) {
          _base64 += "=";
        }
      }
    };
    _this.toString = function() {
      return _base64;
    };
    return _this;
  };
  var base64DecodeInputStream = function(str) {
    const _str = str;
    let _pos = 0;
    let _buffer = 0;
    let _buflen = 0;
    const _this = {};
    _this.read = function() {
      while (_buflen < 8) {
        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw "unexpected end of file./" + _buflen;
        }
        const c2 = _str.charAt(_pos);
        _pos += 1;
        if (c2 == "=") {
          _buflen = 0;
          return -1;
        } else if (c2.match(/^\s$/)) {
          continue;
        }
        _buffer = _buffer << 6 | decode(c2.charCodeAt(0));
        _buflen += 6;
      }
      const n = _buffer >>> _buflen - 8 & 255;
      _buflen -= 8;
      return n;
    };
    const decode = function(c2) {
      if (65 <= c2 && c2 <= 90) {
        return c2 - 65;
      } else if (97 <= c2 && c2 <= 122) {
        return c2 - 97 + 26;
      } else if (48 <= c2 && c2 <= 57) {
        return c2 - 48 + 52;
      } else if (c2 == 43) {
        return 62;
      } else if (c2 == 47) {
        return 63;
      } else {
        throw "c:" + c2;
      }
    };
    return _this;
  };
  var gifImage = function(width, height) {
    const _width = width;
    const _height = height;
    const _data = new Array(width * height);
    const _this = {};
    _this.setPixel = function(x2, y2, pixel) {
      _data[y2 * _width + x2] = pixel;
    };
    _this.write = function(out) {
      out.writeString("GIF87a");
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(128);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(255);
      out.writeByte(255);
      out.writeByte(255);
      out.writeString(",");
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);
      const lzwMinCodeSize = 2;
      const raster = getLZWRaster(lzwMinCodeSize);
      out.writeByte(lzwMinCodeSize);
      let offset = 0;
      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }
      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0);
      out.writeString(";");
    };
    const bitOutputStream = function(out) {
      const _out = out;
      let _bitLength = 0;
      let _bitBuffer = 0;
      const _this2 = {};
      _this2.write = function(data, length) {
        if (data >>> length != 0) {
          throw "length over";
        }
        while (_bitLength + length >= 8) {
          _out.writeByte(255 & (data << _bitLength | _bitBuffer));
          length -= 8 - _bitLength;
          data >>>= 8 - _bitLength;
          _bitBuffer = 0;
          _bitLength = 0;
        }
        _bitBuffer = data << _bitLength | _bitBuffer;
        _bitLength = _bitLength + length;
      };
      _this2.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };
      return _this2;
    };
    const getLZWRaster = function(lzwMinCodeSize) {
      const clearCode = 1 << lzwMinCodeSize;
      const endCode = (1 << lzwMinCodeSize) + 1;
      let bitLength = lzwMinCodeSize + 1;
      const table = lzwTable();
      for (let i2 = 0; i2 < clearCode; i2 += 1) {
        table.add(String.fromCharCode(i2));
      }
      table.add(String.fromCharCode(clearCode));
      table.add(String.fromCharCode(endCode));
      const byteOut = byteArrayOutputStream();
      const bitOut = bitOutputStream(byteOut);
      bitOut.write(clearCode, bitLength);
      let dataIndex = 0;
      let s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      while (dataIndex < _data.length) {
        const c2 = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;
        if (table.contains(s + c2)) {
          s = s + c2;
        } else {
          bitOut.write(table.indexOf(s), bitLength);
          if (table.size() < 4095) {
            if (table.size() == 1 << bitLength) {
              bitLength += 1;
            }
            table.add(s + c2);
          }
          s = c2;
        }
      }
      bitOut.write(table.indexOf(s), bitLength);
      bitOut.write(endCode, bitLength);
      bitOut.flush();
      return byteOut.toByteArray();
    };
    const lzwTable = function() {
      const _map = {};
      let _size = 0;
      const _this2 = {};
      _this2.add = function(key) {
        if (_this2.contains(key)) {
          throw "dup key:" + key;
        }
        _map[key] = _size;
        _size += 1;
      };
      _this2.size = function() {
        return _size;
      };
      _this2.indexOf = function(key) {
        return _map[key];
      };
      _this2.contains = function(key) {
        return typeof _map[key] != "undefined";
      };
      return _this2;
    };
    return _this;
  };
  var createDataURL = function(width, height, getPixel) {
    const gif = gifImage(width, height);
    for (let y2 = 0; y2 < height; y2 += 1) {
      for (let x2 = 0; x2 < width; x2 += 1) {
        gif.setPixel(x2, y2, getPixel(x2, y2));
      }
    }
    const b2 = byteArrayOutputStream();
    gif.write(b2);
    const base64 = base64EncodeOutputStream();
    const bytes = b2.toByteArray();
    for (let i2 = 0; i2 < bytes.length; i2 += 1) {
      base64.writeByte(bytes[i2]);
    }
    base64.flush();
    return "data:image/gif;base64," + base64;
  };
  var qrcode_default = qrcode;
  var stringToBytes = qrcode.stringToBytes;

  // src/web/desktop-poster-badge.js
  var size = 760;
  var screenRadius = 0.948;
  var [a, d, g, b, e, h2, c, f, i] = [
    0.353605601506,
    0.023106485089,
    0.044800594407,
    -0.008267739154,
    0.28718019552,
    0.003836609843,
    0.020251334466,
    0.002737298698,
    0.222729815155
  ];
  async function loadDesktopBadge() {
    const image = new Image();
    image.src = "/assets/hardware/desktop-poster-badge.png";
    await image.decode();
    return image;
  }
  function drawDesktopBadge(ctx, shell, cover2, emptyLabel) {
    const screen = document.createElement("canvas");
    screen.width = screen.height = 512;
    const paint = screen.getContext("2d", { willReadFrequently: true });
    if (!paint) throw new Error("A screen canvas is required");
    paint.fillStyle = "#08090b";
    paint.fillRect(0, 0, 512, 512);
    if (cover2) {
      const side2 = Math.min(cover2.naturalWidth, cover2.naturalHeight);
      paint.drawImage(cover2, (cover2.naturalWidth - side2) / 2, (cover2.naturalHeight - side2) / 2, side2, side2, 0, 0, 512, 512);
    } else {
      paint.fillStyle = "#e6cab0";
      paint.font = "500 30px system-ui, sans-serif";
      paint.textAlign = "center";
      paint.textBaseline = "middle";
      paint.fillText(emptyLabel, 256, 256, 420);
    }
    const source = paint.getImageData(0, 0, 512, 512).data;
    const projection = document.createElement("canvas");
    projection.width = projection.height = size;
    const projected = projection.getContext("2d");
    if (!projected) throw new Error("A projection canvas is required");
    const image = projected.createImageData(size, size);
    for (let row = 0; row < size; row++) {
      const y2 = 1 - (row + 0.5) * 2 / size;
      for (let column = 0; column < size; column++) {
        const x2 = (column + 0.5) * 2 / size - 1;
        const w2 = (g * x2 + h2 * y2 + i) * screenRadius;
        const u = (a * x2 + b * y2 + c) / w2;
        const v = (d * x2 + e * y2 + f) / w2;
        const distance = u * u + v * v;
        if (distance >= 1) continue;
        const sample = 4 * (Math.floor((1 - v) * 256) * 512 + Math.floor((1 + u) * 256));
        const pixel = 4 * (row * size + column);
        image.data[pixel] = source[sample];
        image.data[pixel + 1] = source[sample + 1];
        image.data[pixel + 2] = source[sample + 2];
        image.data[pixel + 3] = Math.min(255, (1 - Math.sqrt(distance)) * 58e3);
      }
    }
    projected.putImageData(image, 0, 0);
    ctx.save();
    ctx.translate(540, 1051);
    ctx.scale(1, 0.19);
    const shadow = ctx.createRadialGradient(0, 0, 10, 0, 0, 292);
    shadow.addColorStop(0, "#080402d9");
    shadow.addColorStop(1, "#08040200");
    ctx.fillStyle = shadow;
    ctx.fillRect(-292, -292, 584, 584);
    ctx.restore();
    ctx.drawImage(shell, 135, 394);
    ctx.drawImage(projection, 135, 394);
  }

  // src/web/play-share-poster.ts
  var posterWidth = 1080;
  var posterHeight = 1440;
  function playShareUrl(id) {
    return `https://www.sugarat.ai/playground/community.html?play=${id}`;
  }
  var margin = 80;
  var textWidth = posterWidth - 2 * margin;
  var fonts = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  function font(ctx, size2, weight = 400) {
    ctx.font = `${weight} ${size2}px ${fonts}`;
  }
  function textLines(ctx, text2, width, limit) {
    const segments = new Intl.Segmenter(void 0, { granularity: "grapheme" });
    const lines = [];
    let line = "";
    for (const { segment } of segments.segment(text2.trim().replace(/\s+/gu, " "))) {
      if (ctx.measureText(line + segment).width <= width) {
        line += segment;
        continue;
      }
      if (lines.length === limit - 1) {
        const visible = Array.from(segments.segment(line), (part) => part.segment);
        while (ctx.measureText(visible.join("") + "\u2026").width > width) visible.pop();
        return [...lines, visible.join("").trimEnd() + "\u2026"];
      }
      const space = line.lastIndexOf(" ");
      if (/^[a-z\d]+$/iu.test(segment) && space > 0 && space >= line.length * 0.65) {
        lines.push(line.slice(0, space));
        line = line.slice(space + 1) + segment;
      } else {
        lines.push(line.trimEnd());
        line = segment.trimStart();
      }
    }
    return line ? [...lines, line] : lines;
  }
  function ellipse(ctx, x2, y2, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x2, y2, rx, ry, 0, 0, 2 * Math.PI);
  }
  async function loadCover(url, signal) {
    if (url === null) return null;
    const request = AbortSignal.any([signal, AbortSignal.timeout(5e3)]);
    let objectUrl;
    try {
      const response = await fetch(url, { mode: "cors", cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: request });
      if (!response.ok) return null;
      objectUrl = URL.createObjectURL(await response.blob());
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      request.throwIfAborted();
      return image;
    } catch (_coverError) {
      signal.throwIfAborted();
      return null;
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }
  function drawQr(ctx, url) {
    const qr = qrcode_default(0, "M");
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    const pixels = Math.floor(172 / (count + 8));
    const side2 = (count + 8) * pixels;
    const x2 = 976 - side2, y2 = 1164 + Math.floor((207 - side2) / 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x2, y2, side2, side2);
    ctx.fillStyle = "#110d0b";
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) ctx.fillRect(x2 + (col + 4) * pixels, y2 + (row + 4) * pixels, pixels, pixels);
      }
    }
  }
  async function renderPlaySharePoster(artwork, signal) {
    const [cover2, shell] = await Promise.all([
      loadCover(artwork.coverUrl, signal).then((image) => image ?? loadCover(artwork.fallbackCoverUrl ?? null, signal)),
      loadDesktopBadge()
    ]);
    signal.throwIfAborted();
    const canvas = document.createElement("canvas");
    canvas.width = posterWidth;
    canvas.height = posterHeight;
    const ctx = canvas.getContext("2d");
    if (ctx === null) throw new Error("Poster needs a 2D canvas");
    const glow = ctx.createRadialGradient(550, 676, 20, 550, 676, 840);
    glow.addColorStop(0, "#69401e");
    glow.addColorStop(1, "#17100f");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, posterWidth, posterHeight);
    ctx.strokeStyle = "#795439";
    ctx.lineWidth = 2;
    ctx.fillStyle = "#795439";
    ctx.fillRect(margin, 154, textWidth, 2);
    for (const [rx, ry] of [[366, 300], [400, 329]]) {
      ellipse(ctx, 540, 774, rx, ry);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffd081";
    for (const [x2, y2, arm] of [[203, 596, 15], [902, 536, 21], [884, 982, 10]]) {
      ctx.fillRect(x2 - arm, y2 - 4, arm * 2, 8);
      ctx.fillRect(x2 - 4, y2 - arm, 8, arm * 2);
    }
    ctx.textBaseline = "top";
    ctx.fillStyle = "#fbf0e1";
    font(ctx, 54, 700);
    ctx.fillText("Sugarat", margin, 75);
    ctx.fillStyle = "#ffd081";
    ctx.textAlign = "right";
    font(ctx, 33, 600);
    ctx.fillText(artwork.communityLabel, posterWidth - margin, 87, 380);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fbf0e1";
    font(ctx, 112, 700);
    const titleFits = ctx.measureText(artwork.title).width <= textWidth;
    if (!titleFits) font(ctx, 74, 700);
    const title = textLines(ctx, artwork.title, textWidth, 2);
    title.forEach((line, index) => {
      ctx.fillText(line, margin, 207 + index * 81);
    });
    ctx.fillStyle = "#e5c8a7";
    font(ctx, 35);
    textLines(ctx, artwork.summary, textWidth, 2).forEach((line, index) => {
      ctx.fillText(line, margin, 374 + 43 * index);
    });
    drawDesktopBadge(ctx, shell, cover2, artwork.coverUnavailable);
    font(ctx, 30, 500);
    ctx.fillText(artwork.hardware, margin, 1104, 470);
    font(ctx, 26);
    ctx.textAlign = "right";
    ctx.fillText(cover2 ? artwork.coverNote : "", posterWidth - margin, 1108, 425);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fbf2e3";
    ctx.beginPath();
    ctx.roundRect(72, 1164, 936, 207, 31);
    ctx.fill();
    ctx.fillStyle = "#291b13";
    font(ctx, 46, 700);
    ctx.fillText(artwork.scanLabel, 107, 1199, 665);
    ctx.fillStyle = "#644930";
    font(ctx, 29);
    const address = new URL(artwork.url);
    ctx.fillText(address.origin, 109, 1261, 665);
    ctx.fillText(address.pathname + address.search, 109, 1300, 665);
    drawQr(ctx, artwork.url);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("PNG encoding failed"));
      }, "image/png");
    });
    signal.throwIfAborted();
    return blob;
  }

  // src/web/play-share-dialog.js
  var en = {
    button: "Share",
    title: "Share play",
    close: "Close share preview",
    language: "Poster language",
    communityLabel: "Play Community",
    scanLabel: "Scan to view this play",
    coverNote: "Cover illustration",
    coverUnavailable: "Cover unavailable",
    alt: (title) => `${title} share poster`,
    preparing: "Preparing poster",
    failed: "Couldn\u2019t generate the poster. Try again.",
    retry: "Try again",
    copy: "Copy link",
    copied: "Link copied",
    copyFailed: "Copy the link manually",
    image: "Share image",
    imageFailed: "Couldn\u2019t share the image. Download the poster to share it.",
    download: "Download poster"
  };
  var zh = {
    button: "\u5206\u4EAB",
    title: "\u5206\u4EAB\u73A9\u6CD5",
    close: "\u5173\u95ED\u5206\u4EAB\u9884\u89C8",
    language: "\u6D77\u62A5\u8BED\u8A00",
    communityLabel: "\u73A9\u6CD5\u793E\u533A",
    scanLabel: "\u626B\u7801\u67E5\u770B\u73A9\u6CD5",
    coverNote: "\u5C01\u9762\u4E3A\u793A\u610F\u56FE",
    coverUnavailable: "\u5C01\u9762\u6682\u4E0D\u53EF\u7528",
    alt: (title) => `${title} \u5206\u4EAB\u6D77\u62A5`,
    preparing: "\u6B63\u5728\u751F\u6210\u6D77\u62A5",
    failed: "\u6D77\u62A5\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
    retry: "\u91CD\u8BD5",
    copy: "\u590D\u5236\u94FE\u63A5",
    copied: "\u5DF2\u590D\u5236\u94FE\u63A5",
    copyFailed: "\u8BF7\u624B\u52A8\u590D\u5236\u94FE\u63A5",
    image: "\u5206\u4EAB\u56FE\u7247",
    imageFailed: "\u65E0\u6CD5\u5206\u4EAB\u56FE\u7247\uFF0C\u8BF7\u4E0B\u8F7D\u6D77\u62A5\u540E\u5206\u4EAB",
    download: "\u4E0B\u8F7D\u6D77\u62A5"
  };
  var playShareLabels = (language) => /^zh(?:-|$)/i.test(language) ? zh : en;
  function openPlayShare(play, modal2) {
    const labels = playShareLabels(document.documentElement.lang);
    const url = playShareUrl(play.id);
    const imageUrl = coverUrl(play) || null;
    const original = imageUrl ? new URL(imageUrl, location.href) : null;
    const fallbackCoverUrl = original?.hostname === "draft-user.s3.us-east-2.amazonaws.com" && original.pathname.startsWith("/bot/products/covers/") ? `https://dcts99982ui0s.cloudfront.net${original.pathname}${original.search}` : null;
    const dialog = modal2(`<div class="live-share-body">
    <header><h2>${esc(labels.title)}</h2><p>${esc(play.title)}</p>
      <label class="live-share-language">${esc(labels.language)} <span class="live-share-language-field"><select data-share-language>
        <option value="en" lang="en">English</option><option value="zh" lang="zh-CN">\u7B80\u4F53\u4E2D\u6587</option>
      </select></span></label>
    </header>
    <div class="live-share-stage" aria-busy="true">
      <p data-share-preparing role="status">${esc(labels.preparing)}</p>
      <div data-share-failure hidden><p role="alert">${esc(labels.failed)}</p><button type="button" class="dev-button dev-border" data-share-retry>${esc(labels.retry)}</button></div>
      <img data-share-preview width="1080" height="1440" alt="${esc(labels.alt(play.title))}" hidden>
    </div>
    <footer>
      <div class="live-share-actions">
        <button type="button" class="dev-button dev-border" data-share-copy>${esc(labels.copy)}</button>
        <button type="button" class="dev-button dev-border" data-share-image hidden>${esc(labels.image)}</button>
        <button type="button" class="dev-button dev-dark" data-share-download disabled>${esc(labels.download)}</button>
      </div>
      <p class="live-share-status" data-share-status role="status"></p>
    </footer>
  </div>`, "live-share-dialog", { title: labels.title, close: labels.close });
    const stage = dialog.querySelector(".live-share-stage"), preview = dialog.querySelector("[data-share-preview]");
    const preparing = dialog.querySelector("[data-share-preparing]"), failure = dialog.querySelector("[data-share-failure]");
    const download = dialog.querySelector("[data-share-download]"), share = dialog.querySelector("[data-share-image]");
    const status = dialog.querySelector("[data-share-status]");
    const language = dialog.querySelector("[data-share-language]");
    language.value = labels === zh ? "zh" : "en";
    let operation, file, src;
    function clearPoster() {
      if (src) URL.revokeObjectURL(src);
      src = file = void 0;
      preview.removeAttribute("src");
      preview.hidden = true;
      download.disabled = true;
      share.hidden = true;
    }
    dialog.addEventListener("close", () => {
      operation?.abort();
      clearPoster();
    }, { once: true });
    async function prepare() {
      operation?.abort();
      const controller = new AbortController();
      operation = controller;
      clearPoster();
      status.replaceChildren();
      const { communityLabel, scanLabel, coverNote, coverUnavailable } = playShareLabels(language.value);
      stage.setAttribute("aria-busy", "true");
      preparing.hidden = false;
      failure.hidden = true;
      try {
        const blob = await renderPlaySharePoster({
          title: play.title,
          summary: play.summary,
          hardware: play.compatibleDevices.map((device) => device.name).join(" / "),
          coverUrl: imageUrl,
          fallbackCoverUrl,
          url,
          communityLabel,
          scanLabel,
          coverNote,
          coverUnavailable
        }, controller.signal);
        if (!dialog.open || controller.signal.aborted) return;
        file = new File([blob], `sugarat-play-${play.id}.png`, { type: "image/png" });
        src = URL.createObjectURL(file);
        preview.src = src;
        preview.hidden = false;
        download.disabled = false;
        share.hidden = !(typeof navigator.share === "function" && navigator.canShare?.({ files: [file] }));
      } catch (_error) {
        if (dialog.open && !controller.signal.aborted) failure.hidden = false;
      } finally {
        if (!controller.signal.aborted) {
          stage.setAttribute("aria-busy", "false");
          preparing.hidden = true;
        }
      }
    }
    language.addEventListener("change", () => void prepare());
    dialog.querySelector("[data-share-retry]").onclick = () => void prepare();
    dialog.querySelector("[data-share-copy]").onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = labels.copied;
      } catch (_error) {
        const link = document.createElement("a");
        link.href = url;
        link.textContent = url;
        status.replaceChildren(labels.copyFailed + " ", link);
      }
    };
    download.onclick = () => {
      if (!src || !file) return;
      const link = document.createElement("a");
      link.href = src;
      link.download = file.name;
      link.click();
    };
    share.onclick = async () => {
      if (!file) return;
      status.textContent = "";
      try {
        await navigator.share({ files: [file] });
      } catch (error) {
        if (error.name !== "AbortError") status.textContent = labels.imageFailed;
      }
    };
    void prepare();
  }

  // src/web/community-presentation.js
  var attributionHeadings = {
    32: /^## Apache-2\.0 license[ \t]*\r?$/m,
    41: /^## License and notices[ \t]*\r?$/m
  };
  function playAbout(play) {
    const content = play.content || "";
    const heading = attributionHeadings[play.id];
    const start = heading?.exec(content)?.index;
    if (start === void 0) return { content, notice: "" };
    const original = play.raw?.extra_info?.play?.content;
    const originalStart = heading.exec(original ?? "")?.index;
    const notice = originalStart === void 0 ? content.slice(start) : original.slice(originalStart);
    if (!/sd[\s_-]*goods|[谷穀][ \t]*[仓倉]/i.test(notice)) return { content, notice: "" };
    return { content: content.slice(0, start).trimEnd(), notice };
  }
  function playSourcePath(url) {
    return url.replace(/^https:\/\/github\.com\/suoyousheng-bot\/sugarat-sdgoods(?=[/?#]|$)/i, "/sources/sugarat").replace(/^https:\/\/github\.com\/SDGOODS\/SDGOODS-ESP32S3\/?(?=[?#]|$)/i, "/sources/upstream-platform");
  }

  // src/web/community-ui.js
  var activeDetail = null;
  var markdown = (text2) => purify_default.sanitize(x.parse(text2 || ""), { USE_PROFILES: { html: true }, FORBID_TAGS: ["img", "style", "form", "input", "button", "iframe", "video", "audio"], FORBID_ATTR: ["style"] });
  function downloadFile(data, filename, type) {
    const href = URL.createObjectURL(new Blob([data], { type }));
    const link = document.createElement("a");
    link.href = href;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 6e4);
  }
  function modal(content, className = "", labels = {}) {
    const dialog = document.createElement("dialog");
    dialog.className = "live-dialog " + className;
    dialog.setAttribute("aria-label", labels.title ?? (className.includes("live-detail") ? "Play details" : "Create a play"));
    dialog.innerHTML = `<button type="button" class="live-dialog-close" aria-label="${esc(labels.close ?? "Close dialog")}">\xD7</button>${content}`;
    document.body.append(dialog);
    const focused = document.activeElement;
    dialog.querySelector(".live-dialog-close").onclick = () => dialog.close();
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
      }
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      focused?.isConnected && focused.focus();
    }, { once: true });
    dialog.showModal();
    return dialog;
  }
  function createPlay({ developerToolsUrl: developerToolsUrl2 = "/#/community?section=ide-download" } = {}) {
    const dialog = modal(`<div class="live-dialog-body"><p class="dev-eyebrow">MAKE SOMETHING YOURS</p><h2>Create a new play.</h2><p>Choose how you want to build for the Sugarat round badge.</p><p><button class="dev-button dev-dark" data-upload-play>Upload an existing firmware BIN</button></p><div class="live-create-options"><a class="live-create-option" href="/#/community?section=ide-download"><h3>Build with Sugarat IDE</h3><p>An integrated Agent, hardware tools and device development workflow.</p><span>View developer tools</span></a><button class="live-create-option" data-agent-choice><h3>Build with another Agent</h3><p>Copy the development prompt into Codex, Claude Code or your favourite tool.</p><span>Copy development prompt \u29C9</span></button></div><p data-copy-result role="status"></p><textarea class="dev-manual-copy" aria-label="Development prompt" readonly hidden></textarea></div>`);
    dialog.querySelector(".live-create-option[href]").href = developerToolsUrl2;
    dialog.querySelector("[data-upload-play]").onclick = () => {
      dialog.close();
      void openEditor();
    };
    dialog.querySelector("[data-agent-choice]").onclick = () => copyPrompt(handoff, dialog.querySelector("[data-copy-result]"), dialog.querySelector("textarea"));
  }
  async function openPlay(playId2) {
    const address = playLocation(location.href, playId2);
    if (address !== location.href) history.replaceState(null, "", address);
    if (activeDetail?.open) activeDetail.close();
    const dialog = modal('<div class="live-dialog-body"><p role="status">Loading published play\u2026</p></div>', "live-detail");
    activeDetail = dialog;
    const controller = new AbortController();
    dialog.addEventListener("close", () => controller.abort(), { once: true });
    async function load(selectedVersion) {
      try {
        const play = await detail(playId2, controller.signal);
        if (!dialog.isConnected) return;
        if (selectedVersion) play.publishedVersion = play.releases?.find((v) => v.id === Number(selectedVersion)) || play.publishedVersion;
        if (!play.publishedVersion) {
          dialog.querySelector(".live-dialog-body").innerHTML = `<h2>${esc(play.title)}</h2><p>No complete firmware package is published.</p>${play.canManage ? '<button class="dev-button dev-dark" data-edit-empty>Manage play & upload a version</button>' : ""}`;
          dialog.querySelector("[data-edit-empty]")?.addEventListener("click", () => {
            dialog.close();
            void openEditor(play);
          });
          return;
        }
        const launcher = isLauncherPlay(play), release = play.publishedVersion, file = release.firmware, source = playSourcePath(safeUrl(play.sourceUrl)), provided = (value) => esc(value || "Not provided");
        const gameAction = play.webGameUrl ? `<a class="dev-button dev-dark" href="${esc(play.webGameUrl)}" target="_blank" rel="noreferrer">Open game</a>` : "";
        const shareLabels = playShareLabels(document.documentElement.lang);
        const shareAction = play.bot && play.releases.some((version) => version.official || version.reviewStatus === "approved") ? `<button type="button" class="dev-button dev-border" data-share-play>${esc(shareLabels.button)}</button>` : "";
        const about = playAbout(play);
        const notices = about.notice ? '<h2>License and notices</h2><p>This Sugarat release includes the original license and third-party notices.</p><button type="button" class="dev-text-link" data-download-notices>Download original license and notices \u2193</button>' : "";
        dialog.querySelector(".live-dialog-body").outerHTML = `<div class="live-dialog-body"><div class="live-detail-top"><span>Play details</span>${shareAction}${play.releases?.length > 1 ? `<label>Version <select data-select-version>${play.releases.map((v) => `<option value="${v.id}" ${v.id === release.id ? "selected" : ""}>v${esc(v.version)}</option>`).join("")}</select></label>` : ""}${source ? `<a href="${esc(source)}" target="_blank" rel="noreferrer">View source</a>` : ""}</div><div class="live-detail-hero"><figure>${cover(play, true)}<figcaption>${play.demo ? "Radio preview \xB7 local test listing" : "Published screen capture \xB7 appearance reference"}</figcaption></figure><div><p class="dev-eyebrow">${esc(play.category.name)} \xB7 ${esc(play.compatibleDevices.map((d2) => d2.name).join(" / "))}</p><h2>${esc(play.title)}</h2>${play.demo ? '<p class="live-demo-note">Local test listing \xB7 real firmware BIN \xB7 not a published community release</p>' : ""}<p class="live-detail-lead">${esc(play.summary)}</p><div class="live-detail-facts"><span>By ${esc(play.author.nickname)}</span><span>\u25F4 ${play.demo ? "Not published" : play.bot ? "Sugarat platform" : play.heatScore.toLocaleString() + " heat"}</span><span>\u2193 ${play.demo ? "Local firmware package" : play.downloadCount.toLocaleString() + " downloads"}</span><span>1 file \xB7 ${Math.ceil(file.sizeBytes / 1024).toLocaleString()} KiB</span></div>${play.canManage ? '<button class="dev-button dev-border" data-edit-play>Manage play & versions</button>' : ""}<div class="dev-actions">${gameAction}<button class="dev-button dev-dark" data-install>${launcher ? "Install launcher" : "Install on device"}</button><button class="dev-button dev-border" data-download>Download firmware \u2193</button><button class="dev-button dev-border" data-remix ${source ? "" : "disabled"}>Make your own \u29C9</button></div>${launcher ? `<p class="live-launcher-note">${esc(launcherUsbOnly)}</p>` : ""}<p class="live-action-note">${launcher ? "Installs the Sugarat launcher over USB. Plays already on a launcher device are kept." : source ? "Make your own copies a version-specific brief for your coding Agent." : "The author has not provided source for this play."}</p>${browserNotice(play.id)}<p role="status" data-action-status></p><button class="dev-button dev-border" data-platform-signin data-download-signin hidden>Sign in to Sugarat</button><textarea class="dev-manual-copy" aria-label="Remix prompt for manual copying" readonly hidden></textarea></div></div><div class="live-detail-tabs" role="tablist" aria-label="Play information">${[["about", "About"], ["guide", "How to use"], ["changes", "Changelog"], ["discussion", "Discussion"]].map(([key, name], index) => `<button type="button" id="play-tab-${key}" role="tab" aria-selected="${index === 0}" aria-controls="play-panel-${key}" tabindex="${index === 0 ? 0 : -1}" data-tab="${key}">${name}</button>`).join("")}</div><section class="live-tab-panel live-markdown" id="play-panel-about" role="tabpanel" aria-labelledby="play-tab-about">${markdown(about.content)}${notices}<p class="live-release-label">${play.demo ? "Local test build" : "Published version"} ${esc(release.version)}</p></section><section class="live-tab-panel" id="play-panel-guide" role="tabpanel" aria-labelledby="play-tab-guide" hidden><dl class="live-metadata"><div><dt>Device</dt><dd>${provided(release.product.name)}</dd></div><div><dt>Version</dt><dd>${provided(release.version)}</dd></div><div><dt>Hardware revision</dt><dd>${provided(release.hardwareRevision.name)}</dd></div><div><dt>Published</dt><dd>${provided(release.publishedAt)}</dd></div></dl><h3>Requirements</h3><p class="live-preserve">${provided(play.requirements)}</p><h3>Testing <small>Author\u2019s statement</small></h3><p class="live-preserve">${provided(play.testing)}</p><p>License: ${esc({ mit: "MIT", apache: "Apache 2.0" }[play.license] || play.license || "Not provided")}</p>${source ? `<a href="${esc(source)}" target="_blank" rel="noreferrer">Open source</a>` : ""}</section><section class="live-tab-panel" id="play-panel-changes" role="tabpanel" aria-labelledby="play-tab-changes" hidden><h3>Release notes \xB7 ${esc(release.version)}</h3><p class="live-preserve">${esc(release.releaseNotes || "No changelog provided.")}</p><details class="live-file-details"><summary>Firmware file \xB7 ${Math.ceil(file.sizeBytes / 1024).toLocaleString()} KiB</summary><p>${esc(file.filename)} \xB7 ${file.sizeBytes.toLocaleString()} bytes</p><code>${file.sha256 ? "SHA-256 " + esc(file.sha256) : "Platform MD5 " + esc(file.md5)}</code></details></section><section class="live-tab-panel live-discussion" id="play-panel-discussion" role="tabpanel" aria-labelledby="play-tab-discussion" hidden><h3>A conversation is coming.</h3><p>Comments are not open yet. Share issues and contributions through the source repository.</p></section></div>`;
        const status = dialog.querySelector("[data-action-status]");
        dialog.querySelector("[data-share-play]")?.addEventListener("click", () => openPlayShare(play, modal));
        dialog.querySelector("[data-download-notices]")?.addEventListener("click", () => {
          downloadFile(about.notice, `sugarat-play-${play.id}-license-and-notices.md`, "text/markdown;charset=utf-8");
        });
        dialog.querySelector("[data-select-version]")?.addEventListener("change", (event) => void load(event.target.value));
        dialog.querySelector("[data-edit-play]")?.addEventListener("click", () => {
          dialog.close();
          void openEditor(play);
        });
        dialog.querySelector("[data-install]").onclick = () => {
          dialog.close();
          openInstaller(play);
        };
        dialog.querySelector("[data-remix]").onclick = () => copyPrompt(`Customize the published play "${play.title}" version ${release.version}. Source: ${new URL(source, "https://sugarat.ai").href}. Product: ${release.product.name}; hardware revision: ${release.hardwareRevision.name}. Read repository instructions and development constraints, obtain the complete source and confirm the version, then reuse and modify it in a new project. Preserve existing code. Before device operations, confirm the actual hardware, partitions and images; do not reuse historical flash addresses. Report compilation, desktop preview, written-byte verification, startup and physical acceptance separately. My requested changes:`, status, dialog.querySelector("textarea"));
        dialog.querySelector("[data-download]").onclick = async (event) => {
          const button = event.currentTarget, signIn = dialog.querySelector("[data-download-signin]");
          button.disabled = true;
          signIn.hidden = true;
          status.textContent = "Requesting the published firmware\u2026";
          try {
            const bytes = await getPackage(play, controller.signal, (received, total) => {
              status.textContent = `Downloading ${Math.floor(received * 100 / total)}%`;
            }, { allowLauncherDownload: true });
            downloadFile(bytes, file.filename, "application/octet-stream");
            status.textContent = launcher ? "Launcher BIN downloaded and verified." : "Firmware downloaded; platform digest and application integrity verified.";
          } catch (error) {
            if (!controller.signal.aborted) {
              status.textContent = error.message;
              signIn.hidden = error.code !== "AUTH_REQUIRED";
            }
          } finally {
            if (!controller.signal.aborted) button.disabled = false;
          }
        };
        const selectTab = (button) => {
          dialog.querySelectorAll("[data-tab]").forEach((tab) => {
            const selected = tab === button;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
          });
          dialog.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
            panel.hidden = panel.id !== "play-panel-" + button.dataset.tab;
          });
        };
        dialog.querySelectorAll("[data-tab]").forEach((button) => button.onclick = () => selectTab(button));
        dialog.querySelector('[role="tablist"]').onkeydown = (event) => {
          const tabs = [...dialog.querySelectorAll("[data-tab]")], index = tabs.indexOf(document.activeElement);
          const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (delta) {
            event.preventDefault();
            const next = tabs[(index + delta + tabs.length) % tabs.length];
            selectTab(next);
            next.focus();
          }
        };
        dialog.querySelectorAll(".live-markdown a").forEach((link) => {
          const original = link.getAttribute("href");
          if (original) link.setAttribute("href", playSourcePath(original));
          link.target = "_blank";
          link.rel = "noreferrer";
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          const body = dialog.querySelector(".live-dialog-body");
          body.innerHTML = `<h2>Couldn\u2019t load this play.</h2><p role="alert">${esc(error.message)}</p>${error.code === "AUTH_REQUIRED" ? '<button class="dev-button dev-dark" data-platform-signin>Sign in to Sugarat</button>' : ""}<button class="dev-button" data-retry>Try again</button>`;
          body.querySelector("[data-retry]").onclick = () => void load();
        }
      }
    }
    void load();
  }

  // src/web/play-ranking.js
  function rankPublishedPlays(plays) {
    const unique = /* @__PURE__ */ new Map();
    for (const play of plays) {
      if (!/^[1-9]\d*$/.test(String(play?.id)) || !play.latestVersion || play.listed === false) continue;
      unique.set(String(play.id), play);
    }
    const rows = [...unique.values()].map((play) => ({
      play,
      count: Number.isSafeInteger(play.downloadCount) && play.downloadCount >= 0 ? play.downloadCount : null,
      rank: null
    })).sort((a2, b2) => (b2.count ?? -1) - (a2.count ?? -1) || Number(a2.play.id) - Number(b2.play.id));
    rows.forEach((row, index) => {
      if (row.count > 0) row.rank = index && rows[index - 1].count === row.count ? rows[index - 1].rank : index + 1;
    });
    return rows;
  }

  // src/web/play-highlights.js
  var highlightsMarkup = `
  <section class="hp-chart-section" aria-labelledby="hp-chart-title">
    <div class="hp-record-room hp-wrap">
      <div class="hp-bench" data-live-bench aria-live="polite"><p role="status">Loading published plays\u2026</p></div>
      <div class="hp-chart">
        <div class="hp-chart-head"><h2 id="hp-chart-title" tabindex="-1">Download chart</h2><span>All time</span></div>
        <div class="hp-chart-subhead"><span>Sugar Bit</span><span>Downloads</span></div>
        <div class="hp-chart-body" data-live-chart></div>
        <div class="hp-chart-foot"><p class="hp-chart-note" data-live-chart-note role="status">Loading download counts\u2026</p><button class="hp-chart-more" data-live-chart-more type="button" aria-expanded="false" hidden></button></div>
      </div>
    </div>
  </section>
  <section class="hp-wolf" aria-labelledby="hp-wolf-title" data-wolf-exhibit>
    <div class="hp-wrap hp-wolf-spread">
      <div class="hp-wolf-copy">
        <h2 id="hp-wolf-title" tabindex="-1">Black Wolf</h2>
        <p>Tap for a nibble. Hold for the sofa.</p>
        <div class="hp-wolf-controls" role="group" aria-label="Wolf reactions"><button type="button" data-wolf-reaction="tap">Nibble</button><button type="button" data-wolf-reaction="hold">Lounge</button></div>
        <div class="hp-wolf-firmware"><button class="hp-start" type="button" data-live-wolf hidden>Install on Button</button><p data-live-wolf-version role="status">Checking published firmware\u2026</p></div>
      </div>
      <div class="hp-wolf-object" data-wolf-object><button class="hp-wolf-poster" type="button" aria-label="Play with Black Wolf"><img src="/playground/wolf/poster.webp" width="880" height="880" loading="lazy" decoding="async" alt="Black Wolf inside a lime and cocoa Sugar At Button case"></button></div>
    </div>
  </section>`;
  function mountPlayHighlights(root, { signal, openPlay: openPlay2 }) {
    const bench = root.querySelector("[data-live-bench]");
    const chart = root.querySelector("[data-live-chart]");
    const note = root.querySelector("[data-live-chart-note]");
    const more = root.querySelector("[data-live-chart-more]");
    const wolfSection = root.querySelector("[data-wolf-exhibit]");
    const wolfButton = root.querySelector("[data-live-wolf]");
    const wolfVersion = root.querySelector("[data-live-wolf-version]");
    let rows = [], selectedId = null, expanded = false, wolf;
    const alive = () => !signal.aborted && root.isConnected;
    import("/playground/wolf/exhibit.js").then(({ mountExhibit }) => {
      if (alive()) mountExhibit(wolfSection);
    }).catch(() => {
      if (alive()) wolfSection.querySelector(".hp-wolf-poster").setAttribute("aria-label", "Black Wolf preview");
    });
    function render() {
      const selected = rows.find((row) => String(row.play.id) === selectedId) || rows[0];
      if (!selected) {
        bench.innerHTML = "<p>No published plays are available right now.</p>";
        chart.innerHTML = "";
        more.hidden = true;
        return;
      }
      selectedId = String(selected.play.id);
      const play = selected.play, image = coverUrl(play);
      bench.innerHTML = `<div class="hp-instrument"><div class="hp-display"><div class="hp-ring"><button type="button" class="hp-face-trigger" data-live-feature-open aria-label="View ${esc(play.title)}">${image ? `<img src="${esc(image)}" alt="Published app cover for ${esc(play.title)}" width="660" height="660" decoding="async">` : `<span class="hp-cover-unavailable">${esc(play.title)}</span>`}</button></div></div><div class="hp-selection-copy"><p class="hp-folio">${esc(play.category.name)} / ${selected.rank ? "NO. " + selected.rank : "PUBLISHED PLAY"}</p><h2>${esc(play.title)}</h2><p>${esc(play.summary)}</p><div class="hp-rack-actions"><button class="hp-start" type="button" data-live-feature-open>View play<span class="hp-play-glyph" aria-hidden="true"></span></button><a class="hp-inline" href="#/play/${play.id}">Full details</a></div><div class="hp-download-action"><button class="hp-inline" type="button" data-live-feature-open>Install on Button</button><span>v${esc(play.latestVersion.version)}</span></div></div></div>`;
      chart.innerHTML = '<ol class="hp-ranks">' + (expanded ? rows : rows.slice(0, 5)).map((row) => `<li><button type="button" data-live-rank="${row.play.id}" aria-pressed="${String(row.play.id) === selectedId}" aria-label="Preview ${esc(row.play.title)}"><span class="hp-position">${row.rank ? String(row.rank).padStart(2, "0") : "\u2014"}</span><strong>${esc(row.play.title)}</strong><span class="hp-count">${row.count === null ? "\u2014" : row.count.toLocaleString("en-US")}</span></button></li>`).join("") + "</ol>";
      chart.classList.toggle("hp-chart-expanded", expanded);
      more.hidden = rows.length <= 5;
      more.textContent = expanded ? "Show top 5" : "Show all " + rows.length;
      more.setAttribute("aria-expanded", String(expanded));
    }
    root.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      if (target.hasAttribute("data-live-feature-open") && selectedId) void openPlay2(selectedId);
      else if (target.dataset.liveRank) {
        selectedId = target.dataset.liveRank;
        render();
      } else if (target.hasAttribute("data-live-chart-more")) {
        expanded = !expanded;
        render();
      } else if (target.hasAttribute("data-live-wolf") && wolf) void openPlay2(String(wolf.id));
      else if (target.hasAttribute("data-live-chart-retry")) void refresh();
      else if (target.hasAttribute("data-show-chart")) root.querySelector("#hp-chart-title").scrollIntoView({ behavior: "smooth", block: "start" });
    }, { signal });
    async function refresh() {
      note.textContent = "Loading download counts\u2026";
      try {
        const plays = [];
        for (let page = 1; page <= 100; page++) {
          const result = await list({ page: String(page), pageSize: "24" }, signal);
          if (!alive()) return;
          plays.push(...result.items);
          if (!result.hasMore) break;
          if (page === 100) throw new Error("The catalogue could not be read completely.");
        }
        rows = rankPublishedPlays(plays);
        wolf = rows.find((row) => Number(row.play.id) === 45)?.play;
        wolfButton.hidden = !wolf;
        wolfVersion.textContent = wolf ? `v${wolf.latestVersion.version} \xB7 Try the preview or install the play.` : "The interactive preview is available. Firmware is not currently published.";
        note.textContent = "Community downloads.";
        render();
      } catch {
        if (!alive()) return;
        note.innerHTML = 'Download counts unavailable. <button class="hp-inline" type="button" data-live-chart-retry>Try again</button>';
        wolfVersion.textContent = wolf ? `v${wolf.latestVersion.version}` : "Could not check published firmware.";
      }
    }
    void refresh();
  }

  // src/web/redesign-preview.js
  var playId = /^[1-9]\d*$/;
  var categories = '<button type="button" data-category="" aria-pressed="true">All</button>';
  var developerToolsUrl = "/#/community?section=ide-download";
  var openCreatePlay = () => createPlay({ developerToolsUrl });
  var collection = '<article class="hp hp-collection redesign-play"><header class="hp-dye-hero"><picture><source media="(max-width: 760px)" srcset="/assets/foldout/original-letter.webp"><img src="/assets/foldout/letter-wide.webp" width="1426" height="800" alt=""></picture><div class="hp-dye-copy"><img class="hp-dye-mark" src="/assets/heart-home/sugarbit.svg" width="140" height="34" alt="Sugar Bit"><h1>Touch &amp; play.</h1><p>Games, music and tiny companions for your Button.</p><div class="hp-dye-actions"><button class="hp-start" type="button" data-show-chart>Explore the chart</button><button class="hp-inline" type="button" data-browse>Browse Sugar Bits</button><a class="hp-inline" href="#/play?section=wolf" data-meet-wolf>Meet Black Wolf</a></div></div></header>' + highlightsMarkup + '<section class="hp-index hp-wrap" aria-labelledby="hp-library-title"><div class="hp-index-heading"><h2 id="hp-library-title" tabindex="-1">The collection</h2></div><div class="hp-toolbar"><div class="hp-chips" role="group" aria-label="Play categories">' + categories + '</div><label class="hp-search"><span class="sr-only">Search published plays</span><input type="search" placeholder="Search published plays"></label></div><p data-results role="status">Loading published plays\u2026</p><div class="hb-gallery" data-gallery hidden><div class="hb-viewport" data-bubble-viewport role="group" aria-label="Published play covers"><div class="hb-board"></div></div><div class="hb-caption"><div class="hb-credit" aria-live="polite"><h3 data-bubble-name></h3><p data-bubble-line></p></div><div class="hb-zoom" role="group" aria-label="Collection zoom"><button type="button" data-bubble-zoom="-1" aria-label="Zoom out">\u2212</button><output class="sr-only" data-bubble-percent>100%</output><button type="button" data-bubble-zoom="1" aria-label="Zoom in">+</button></div></div></div><div class="redesign-play-links" data-play-links></div><div class="redesign-play-pagination"><button class="hp-inline" type="button" data-retry hidden>Try again</button><button class="hp-inline" type="button" data-more hidden>More plays</button></div></section><div class="hp-maker-link hp-wrap"><div><h2>Make a Sugar Bit.</h2><p>Publish your own play to the Sugarat community.</p></div><button class="hp-start" type="button" data-create>Create a play</button></div></article>';
  var dispose;
  var pendingDetail = null;
  window.HeartPlay = {
    catalog: [],
    savedWorks: () => [],
    screenPreview: () => "",
    watchSaved: () => {
    },
    render: () => collection,
    init(main, page, id) {
      dispose?.();
      const root = main.querySelector(".redesign-play");
      const status = root.querySelector("[data-results]");
      const links = root.querySelector("[data-play-links]");
      const galleryRoot = root.querySelector("[data-gallery]");
      const gallery = window.SugarBubbles.mount(galleryRoot);
      const filters = root.querySelector(".hp-chips");
      const search = root.querySelector("input");
      const retry = root.querySelector("[data-retry]");
      const more = root.querySelector("[data-more]");
      const lifetime = new AbortController();
      mountPlayHighlights(root, { signal: lifetime.signal, openPlay });
      let request, timer2, category = "", next = 1, items = [];
      const refresh = () => void load();
      const unsubscribe = onAccount(refresh);
      dispose = () => {
        clearTimeout(timer2);
        request?.abort();
        lifetime.abort();
        unsubscribe();
        gallery.destroy();
      };
      function renderItems() {
        const covers = items.filter(coverUrl);
        galleryRoot.hidden = !covers.length;
        gallery.show(covers.map((play) => ({
          id: String(play.id),
          name: play.title,
          line: play.summary,
          image: coverUrl(play),
          href: "#/play/" + play.id,
          color: "#d8e8e6"
        })));
        links.classList.toggle("sr-only", covers.length > 0);
        links.innerHTML = items.map((play) => '<a href="#/play/' + play.id + '"><strong>' + esc(play.title) + "</strong><span>" + esc(play.category.name) + " \xB7 " + esc(play.author.nickname) + " \xB7 v" + esc(play.latestVersion.version) + "</span></a>").join("");
      }
      async function load(append = false) {
        request?.abort();
        request = new AbortController();
        const { signal } = request;
        const requestedPage = append ? next : 1;
        if (!append) {
          items = [];
          renderItems();
        }
        more.hidden = retry.hidden = true;
        status.textContent = "Loading published plays\u2026";
        try {
          const result = await list({ page: String(requestedPage), pageSize: "24", categoryId: category, q: search.value.trim() }, signal);
          if (signal.aborted) return;
          items = [...new Map([...items, ...result.items.filter((play) => play.latestVersion)].map((play) => [play.id, play])).values()];
          renderItems();
          next = result.page + 1;
          more.hidden = !result.hasMore;
          status.textContent = items.length ? items.length + " published plays shown" : "No published plays match this view.";
        } catch {
          if (signal.aborted) return;
          status.textContent = "The community could not be loaded.";
          retry.hidden = false;
        }
      }
      api({ action: "options" }, lifetime.signal).then(({ categories: options }) => {
        if (!lifetime.signal.aborted) filters.innerHTML = categories + options.filter((option) => option.name.trim().toLowerCase() !== "launcher").map((option) => '<button type="button" data-category="' + esc(option.id) + '" aria-pressed="false">' + esc(option.name) + "</button>").join("");
      }).catch(() => {
      });
      filters.onclick = (event) => {
        const option = event.target.closest("[data-category]");
        if (!option) return;
        category = option.dataset.category;
        filters.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button === option)));
        refresh();
      };
      search.oninput = () => {
        clearTimeout(timer2);
        timer2 = setTimeout(refresh, 250);
      };
      retry.onclick = refresh;
      more.onclick = () => void load(true);
      root.querySelector("[data-create]").onclick = openCreatePlay;
      root.querySelector("[data-meet-wolf]").onclick = (event) => {
        event.preventDefault();
        history.replaceState(history.state, "", "#/play?section=wolf");
        root.querySelector("#hp-wolf-title").scrollIntoView({ behavior: "smooth", block: "center" });
      };
      if (new URLSearchParams(location.hash.split("?")[1] || "").get("section") === "wolf") {
        requestAnimationFrame(() => {
          if (root.isConnected) root.querySelector("#hp-wolf-title").scrollIntoView({ block: "center" });
        });
      }
      root.querySelector("[data-browse]").onclick = () => {
        const heading = root.querySelector("#hp-library-title");
        heading.focus({ preventScroll: true });
        heading.scrollIntoView();
      };
      refresh();
      if (playId.test(id || "")) pendingDetail = id;
      else if (id === "create") pendingDetail = "create";
    }
  };
  window.addEventListener("bineu:route", (event) => {
    if (event.detail.page !== "play") {
      dispose?.();
      dispose = void 0;
    }
    if (event.detail.page === "play" && pendingDetail) {
      const id = pendingDetail;
      pendingDetail = null;
      if (id === "create") openCreatePlay();
      else void openPlay(id);
    }
    if (event.detail.page === "account") {
      const panel = document.createElement("section");
      panel.className = "redesign-community-account";
      const label = accountState().status === "signed-in" ? "Sugarat account \u2713" : "Sign in to Sugarat";
      panel.innerHTML = '<h2>Playground account</h2><p>Sign in to manage your plays and publish firmware.</p><button type="button" class="bc-button" data-platform-signin>' + label + "</button>";
      document.querySelector("#main")?.append(panel);
    }
    if (event.detail.page === "community") {
      const actions = document.querySelector(".cw-mast .cw-actions");
      if (actions) {
        const link = document.createElement("a");
        link.className = "cw-link";
        link.href = developerToolsUrl;
        link.textContent = "Get the IDE for Mac";
        actions.append(link);
        const section = document.createElement("section");
        section.className = "cw-feature redesign-ide";
        section.id = "ide-download";
        section.tabIndex = -1;
        section.setAttribute("aria-labelledby", "redesign-ide-title");
        section.innerHTML = '<div><p>Developer tools</p><h2 id="redesign-ide-title">Sugarat IDE.</h2></div><div><p>Build and preview plays for your round badge on an Apple silicon Mac.</p><button type="button" class="cw-primary">Download for Mac \xB7 Apple silicon</button><p role="status"></p></div>';
        actions.closest(".cw-mast").after(section);
        const download = section.querySelector("button");
        const status = section.querySelector('[role="status"]');
        download.onclick = async () => {
          download.disabled = true;
          status.textContent = "Finding the latest release\u2026";
          try {
            const installer = await latestMacDownload(new AbortController().signal);
            if (!section.isConnected) return;
            status.textContent = installer ? "Downloading Sugarat " + installer.version + "\u2026" : "No installer is currently available.";
            if (installer) location.assign(installer.url);
          } catch {
            status.textContent = "Could not check for the latest release. Try again.";
          } finally {
            download.disabled = false;
          }
        };
        if (new URLSearchParams(event.detail.query).get("section") === section.id) {
          section.focus({ preventScroll: true });
          section.scrollIntoView({ block: "start" });
        }
      }
    }
  });
  async function showStorePolicies() {
    const footer = document.querySelector(".sa-foot-meta");
    if (!footer) return;
    try {
      const response = await fetch("/api/store/policies", { signal: AbortSignal.timeout(16e3) });
      if (!response.ok) return;
      const { policies } = await response.json();
      if (!Array.isArray(policies) || !policies.length) return;
      const links = document.createElement("nav");
      links.className = "redesign-store-policies";
      links.setAttribute("aria-label", "Shopify store policies");
      for (const policy of policies) {
        const link = document.createElement("a");
        link.href = policy.url;
        link.textContent = policy.title;
        links.append(link);
      }
      const sitePrivacy = footer.querySelector('a[href="#/privacy"]');
      if (sitePrivacy && policies.some((policy) => policy.type === "privacyPolicy")) sitePrivacy.textContent = "Site Privacy";
      footer.append(links);
    } catch {
      return;
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    initPlatformAccount({ headerButton: false });
    void showStorePolicies();
  }, { once: true });
})();
/*! For license information please see redesign-preview.js.LEGAL.txt */
