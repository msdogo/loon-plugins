/*
 * 百度地图去广告（搜索优先，不碰 newclient.map.baidu.com）
 * Author: msdogo (基于 wuyunkang/BaiduMap_remove_ads 适配)
 * Target:
 *   - https://ecom.map.baidu.com/ad-ops/afd/entry
 *   - https://ecom.map.baidu.com/ad-ops/afd/material_async
 *   - https://ecom.map.baidu.com/ad-ops/afd/poi_detail_page
 */
(function () {
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var blockSplash = arg.block_splash !== false;
  if (!blockSplash) return $done({});

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return $done({});

  var changed = false;

  if (obj.result && typeof obj.result === "object") {
    if (Array.isArray(obj.result.ad_info) && obj.result.ad_info.length > 0) {
      obj.result.ad_info = [];
      changed = true;
    }
    if (Array.isArray(obj.result.ads) && obj.result.ads.length > 0) {
      obj.result.ads = [];
      changed = true;
    }
  }

  if (obj.data && typeof obj.data === "object") {
    if (Array.isArray(obj.data.ad_info) && obj.data.ad_info.length > 0) {
      obj.data.ad_info = [];
      changed = true;
    }
    if (Array.isArray(obj.data.ads) && obj.data.ads.length > 0) {
      obj.data.ads = [];
      changed = true;
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
