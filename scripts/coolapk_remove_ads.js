/*
 * 酷安去广告（信息流赞助广告卡片、详情页赞助广告、启动广告配置）
 * Author: msdogo
 */
(function () {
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

  function isAdItem(item) {
    if (!item || typeof item !== "object") return false;
    if (item.entityTemplate === "sponsorCard" || item.entityType === "sponsorCard") return true;
    if (item.entityId === 8639 || item.entityId === 29349 || item.entityId === 33006 || item.entityId === 32557) return true;
    if (typeof item.extraData === "string" && /"sponsorType"|"SplashAd\.Expires"/.test(item.extraData)) {
      if (/"sponsorType"/.test(item.extraData)) return true;
    }
    return false;
  }

  if (Array.isArray(obj.data)) {
    var before = obj.data.length;
    obj.data = obj.data.filter(function (item) {
      if (isAdItem(item)) return false;
      if (item && Array.isArray(item.entities) && item.entities.length > 0) {
        var b2 = item.entities.length;
        item.entities = item.entities.filter(function (sub) { return !isAdItem(sub); });
        if (item.entities.length !== b2) changed = true;
      }
      if (item && typeof item.extraData === "string" && /SplashAd\.Expires|Ad\.Expires/.test(item.extraData)) {
        try {
          var ex = JSON.parse(item.extraData);
          if (ex["SplashAd.Expires"] !== undefined) { ex["SplashAd.Expires"] = 9999999999; changed = true; }
          if (ex["Ad.Expires"] !== undefined) { ex["Ad.Expires"] = 9999999999; changed = true; }
          if (changed) item.extraData = JSON.stringify(ex);
        } catch (e) {}
      }
      return true;
    });
    if (obj.data.length !== before) changed = true;
  } else if (obj.data && typeof obj.data === "object") {
    if (obj.data.detailSponsorCard) {
      obj.data.detailSponsorCard = null;
      changed = true;
    }
    if (Array.isArray(obj.data.include_goods) && obj.data.include_goods.length > 0) {
      // keep normal goods links; only strip sponsor cards if present
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
