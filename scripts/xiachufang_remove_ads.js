/*
 * 下厨房去广告（开屏广告、菜谱详情页广告、首页弹窗与横幅广告、课堂插屏广告）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  if (/\/v2\/ad\/(?:adcombo\/get_ads_by_delivery_id|lookup_hybrid_ad_by_slot_name)\.json/i.test(url)) {
    if (Array.isArray(obj.ads) && obj.ads.length > 0) {
      obj.ads = [];
      changed = true;
    }
    if (Array.isArray(obj.bidding_ads) && obj.bidding_ads.length > 0) {
      obj.bidding_ads = [];
      changed = true;
    } else if (obj.bidding_ads && typeof obj.bidding_ads === "object" && Object.keys(obj.bidding_ads).length > 0) {
      obj.bidding_ads = {};
      changed = true;
    }
  } else if (/\/v2\/ad\/(?:lookup_ad_by_slot_name|lookup)\.json/i.test(url)) {
    if (obj.content && typeof obj.content === "object" && Object.keys(obj.content).length > 0) {
      obj.content = {};
      changed = true;
    }
  } else if (/\/juno\/api\/v2\/ad\/query_list_v3\.json/i.test(url)) {
    if (obj.content && Array.isArray(obj.content.slot_deliveries)) {
      for (var i = 0; i < obj.content.slot_deliveries.length; i++) {
        var slot = obj.content.slot_deliveries[i];
        if (!slot || typeof slot !== "object") continue;
        if (Array.isArray(slot.current_deliveries) && slot.current_deliveries.length > 0) {
          slot.current_deliveries = [];
          changed = true;
        }
        if (Array.isArray(slot.future_deliveries) && slot.future_deliveries.length > 0) {
          slot.future_deliveries = [];
          changed = true;
        }
      }
    }
  } else if (/\/v2\/homepage1810\/init_page\.json/i.test(url)) {
    if (obj.content && typeof obj.content === "object") {
      if (obj.content.interstitial_ad_info && Object.keys(obj.content.interstitial_ad_info).length > 0) {
        obj.content.interstitial_ad_info = {};
        changed = true;
      }
      if (obj.content.chustory_tab && Array.isArray(obj.content.chustory_tab.banners) && obj.content.chustory_tab.banners.length > 0) {
        obj.content.chustory_tab.banners = [];
        changed = true;
      }
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
