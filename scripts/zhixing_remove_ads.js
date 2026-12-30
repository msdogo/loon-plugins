/*
 * 智行火车票去广告（开屏广告、页面横幅广告）
 * Author: msdogo
 */
(function () {
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeSplash = arg.remove_splash !== false;
  var removeBanner = arg.remove_banner !== false;
  if (!removeSplash && !removeBanner) return $done({});

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.seats) || obj.seats.length === 0) {
    return $done({});
  }

  var changed = false;

  if (removeSplash && removeBanner) {
    obj.seats = [];
    changed = true;
  } else {
    var nextSeats = [];
    for (var i = 0; i < obj.seats.length; i++) {
      var seat = obj.seats[i];
      if (!seat || typeof seat !== "object" || !Array.isArray(seat.ads)) {
        nextSeats.push(seat);
        continue;
      }
      var keptAds = [];
      for (var j = 0; j < seat.ads.length; j++) {
        var ad = seat.ads[j];
        var cm = ad && ad.creativeMaterial;
        var tpl = (cm && typeof cm.templateType === "string") ? cm.templateType : "";
        var isSplash = !!(cm && (cm.splashExtra != null || /SPLASH/i.test(tpl)));
        if (isSplash && removeSplash) {
          changed = true;
          continue;
        }
        if (!isSplash && removeBanner) {
          changed = true;
          continue;
        }
        keptAds.push(ad);
      }
      if (keptAds.length > 0) {
        seat.ads = keptAds;
        nextSeats.push(seat);
      } else {
        changed = true;
      }
    }
    obj.seats = nextSeats;
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
