/*
 * 百度地图去广告（开屏广告 + 地点详情页横幅广告）
 * Author: msdogo
 * Target:
 *   - https://ecom.map.baidu.com/ad-ops/afd/entry
 *   - https://ecom.map.baidu.com/ad-ops/afd/material_async
 *   - https://ecom.map.baidu.com/ad-ops/afd/poi_detail_page
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var blockSplash = arg.block_splash !== false;
  var blockPoiBanner = arg.block_poi_banner !== false;

  var isPoiDetail = /\/ad-ops\/afd\/poi_detail_page(?:\/|\?|$)/i.test(url);
  if (isPoiDetail && !blockPoiBanner) return $done({});
  if (!isPoiDetail && !blockSplash) return $done({});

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
    if (!isPoiDetail && obj.result.policy && typeof obj.result.policy === "object") {
      if (obj.result.policy.show_limit && typeof obj.result.policy.show_limit === "object") {
        obj.result.policy.show_limit.expose_times = 0;
        changed = true;
      }
      if (obj.result.policy.cold_start_config && typeof obj.result.policy.cold_start_config === "object") {
        obj.result.policy.cold_start_config.limit_show_times = 0;
        changed = true;
      }
      if (obj.result.policy.hot_start_config && typeof obj.result.policy.hot_start_config === "object") {
        obj.result.policy.hot_start_config.limit_show_times = 0;
        changed = true;
      }
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
