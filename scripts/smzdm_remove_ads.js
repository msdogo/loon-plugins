/*
 * 什么值得买去广告（开屏广告、首页与好价信息流广告、悬浮挂件）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeSplash = arg.remove_splash !== false;
  var removeFeed = arg.remove_feed !== false;

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  if (/app-api\.smzdm\.com\/util\/loading/i.test(url)) {
    if (removeSplash && Array.isArray(obj.data) && obj.data.length > 0) {
      obj.data = [];
      changed = true;
    }
  } else if (/homepage-api\.smzdm\.com\/v3\/home/i.test(url)) {
    if (removeFeed && obj.data && Array.isArray(obj.data.component)) {
      for (var i = 0; i < obj.data.component.length; i++) {
        var comp = obj.data.component[i];
        if (!comp || !Array.isArray(comp.zz_content)) continue;
        var before = comp.zz_content.length;
        comp.zz_content = comp.zz_content.filter(function (item) {
          if (!item || typeof item !== "object") return true;
          if (item.model_type === "ads" || item.model_type === "ad") return false;
          return true;
        });
        if (comp.zz_content.length !== before) changed = true;
      }
    }
  } else if (/haojia-api\.smzdm\.com\/home\/list/i.test(url)) {
    if (removeFeed && obj.data && typeof obj.data === "object") {
      if (Array.isArray(obj.data.banner) && obj.data.banner.length > 0) {
        obj.data.banner = [];
        changed = true;
      }
      var floats = ["default_tab_float", "default_tab_float2", "default_tab_float3"];
      for (var f = 0; f < floats.length; f++) {
        if (obj.data[floats[f]]) {
          obj.data[floats[f]] = "";
          changed = true;
        }
      }
      if (Array.isArray(obj.data.rows)) {
        var b2 = obj.data.rows.length;
        obj.data.rows = obj.data.rows.filter(function (item) {
          return !item || (item.model_type !== "ads" && item.model_type !== "ad");
        });
        if (obj.data.rows.length !== b2) changed = true;
      }
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
