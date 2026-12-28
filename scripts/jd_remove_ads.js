/*
 * 京东去广告（开屏广告、悬浮挂件、营销弹窗与推广楼层）
 * Author: msdogo
 * Target: https://api.m.jd.com/client.action
 */
(function () {
  var url = ($request && $request.url) || "";
  var rawBody = $response && $response.body;
  if (!/^https:\/\/api\.m\.jd\.com\/client\.action(?:\?|$)/i.test(url)) return $done({});
  if (typeof rawBody !== "string" || !rawBody || rawBody.length > 2000000) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var opt = {
    splash: arg.block_splash !== false,
    floating: arg.block_floating !== false,
    popup: arg.block_popup !== false,
    simplify: arg.simplify_page !== false
  };

  var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  function decodeB64(input) {
    var s = input.replace(/\s/g, "").replace(/=+$/, "");
    var buf = 0, bits = 0, out = [];
    for (var i = 0; i < s.length; i++) {
      var idx = B64.indexOf(s.charAt(i));
      if (idx < 0) return null;
      buf = (buf << 6) | idx;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        out.push((buf >> bits) & 255);
      }
    }
    var bin = "";
    for (var j = 0; j < out.length; j += 8192) {
      bin += String.fromCharCode.apply(null, out.slice(j, j + 8192));
    }
    try {
      return decodeURIComponent(escape(bin));
    } catch (e) {
      return null;
    }
  }
  function encodeB64(str) {
    var bin = unescape(encodeURIComponent(str));
    var out = "";
    for (var i = 0; i < bin.length; ) {
      var a = bin.charCodeAt(i++);
      var b = i < bin.length ? bin.charCodeAt(i++) : -1;
      var c = i < bin.length ? bin.charCodeAt(i++) : -1;
      out += B64.charAt(a >> 2);
      out += B64.charAt(((a & 3) << 4) | (b < 0 ? 0 : b >> 4));
      out += b < 0 ? "=" : B64.charAt(((b & 15) << 2) | (c < 0 ? 0 : c >> 6));
      out += c < 0 ? "=" : B64.charAt(c & 63);
    }
    return out;
  }

  var fnMatch = /(?:\?|&)functionId=([\w]+)/i.exec(url);
  var fn = fnMatch ? fnMatch[1] : "";
  if (/^(logConfig|getIosDegrade|basicConfig|appConfig|deviceConfig)$/i.test(fn)) {
    return $done({});
  }

  var obj = null;
  var isB64 = false;
  var trimmed = rawBody.trim();
  try {
    obj = JSON.parse(trimmed);
  } catch (e) {
    if (trimmed.length % 4 === 0 && /^[A-Za-z0-9+/=]+$/.test(trimmed)) {
      var decoded = decodeB64(trimmed);
      if (decoded) {
        try {
          obj = JSON.parse(decoded);
          isB64 = true;
        } catch (err) {
          return $done({});
        }
      }
    }
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return $done({});

  var changed = false;
  function delKey(target, key) {
    if (target && Object.prototype.hasOwnProperty.call(target, key)) {
      delete target[key];
      changed = true;
    }
  }
  function clearArr(target, key) {
    if (target && Array.isArray(target[key]) && target[key].length > 0) {
      target[key] = [];
      changed = true;
    }
  }

  var floatFloorTypes = {
    float: 1,
    ruleFloat: 1,
    photoCeiling: 1,
    bottomXview: 1,
    topRotate: 1,
    searchIcon: 1,
    tabBarAtmosphere: 1
  };
  var promoFloorIds = {
    banner: 1,
    bannerFloor: 1,
    jdDeliveryBanner: 1,
    bigSaleFloor: 1,
    newBigSaleFloor: 1,
    plusFloor: 1,
    bpDynamicFloor: 1,
    noticeFloor: 1,
    newsFloor: 1,
    recommendfloor: 1
  };

  function cleanNode(node) {
    if (!node || typeof node !== "object" || Array.isArray(node)) return;

    // 1. 开屏广告
    var looksLikeSplash = /^(start|startup)$/i.test(fn) ||
      Object.prototype.hasOwnProperty.call(node, "showTimesDaily") ||
      Object.prototype.hasOwnProperty.call(node, "splashTime") ||
      Object.prototype.hasOwnProperty.call(node, "splashInterval");
    if (opt.splash && looksLikeSplash && Array.isArray(node.images)) {
      clearArr(node, "images");
      if (typeof node.showTimesDaily === "number" && node.showTimesDaily !== 0) {
        node.showTimesDaily = 0;
        changed = true;
      }
    }

    // 2. 弹窗与浮窗
    if (opt.popup) {
      delKey(node, "commonPopup");
      delKey(node, "commonPopup_dynamic");
      clearArr(node, "commonWindows");
      clearArr(node, "commonTips");
    }
    if (opt.floating) {
      delKey(node, "floatLayer");
      if (Array.isArray(node.floorList)) {
        var before = node.floorList.length;
        node.floorList = node.floorList.filter(function (f) {
          return !f || typeof f !== "object" || !floatFloorTypes[f.type];
        });
        if (node.floorList.length !== before) changed = true;
      }
    }

    // 3. 推广楼层精简
    if (opt.simplify) {
      if (Array.isArray(node.webViewFloorList)) clearArr(node, "webViewFloorList");
      if (Array.isArray(node.floors)) {
        var n = node.floors.length;
        node.floors = node.floors.filter(function (f) {
          return !f || typeof f !== "object" || !promoFloorIds[f.mId];
        });
        if (node.floors.length !== n) changed = true;
        node.floors.forEach(function (f) {
          if (!f || !f.data || typeof f.data !== "object") return;
          if (f.mId === "basefloorinfo") {
            if (opt.popup) {
              delKey(f.data, "commonPopup");
              clearArr(f.data, "commonWindows");
            }
            if (opt.floating) delKey(f.data, "floatLayer");
          }
          if (f.mId === "userinfo") delKey(f.data, "newPlusBlackCard");
        });
      }
      if (Array.isArray(node.floors) || /^(deliverLayer|orderTrackBusiness)$/i.test(fn)) {
        delKey(node, "bannerInfo");
      }
    }
  }

  try {
    cleanNode(obj);
    if (obj.data && typeof obj.data === "object") {
      cleanNode(obj.data);
      if (obj.data.result && typeof obj.data.result === "object") cleanNode(obj.data.result);
    }
    if (obj.result && typeof obj.result === "object") cleanNode(obj.result);

    if (!changed) return $done({});
    var serialized = JSON.stringify(obj);
    return $done({ body: isB64 ? encodeB64(serialized) : serialized });
  } catch (e) {
    return $done({});
  }
})();
