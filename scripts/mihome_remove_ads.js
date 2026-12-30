/*
 * 米家去广告（开屏广告、首页轮播广告、我的页面商城推广横幅）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeSplash = arg.remove_splash !== false;
  var removeBanners = arg.remove_banners !== false;
  if (!removeSplash && !removeBanners) return $done({});

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object" || !obj.data || typeof obj.data !== "object") {
    return $done({});
  }

  var changed = false;

  if (/\/recommendation\/openingBanner/i.test(url)) {
    if (removeSplash && Array.isArray(obj.data.list) && obj.data.list.length > 0) {
      obj.data.list = [];
      changed = true;
    }
  } else if (/\/recommendation\/carousel\/banners/i.test(url)) {
    if (removeBanners && Array.isArray(obj.data.list) && obj.data.list.length > 0) {
      obj.data.list = [];
      changed = true;
    }
  } else if (/\/recommendation\/myTab/i.test(url)) {
    if (removeBanners && Array.isArray(obj.data.banners) && obj.data.banners.length > 0) {
      obj.data.banners = [];
      changed = true;
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
