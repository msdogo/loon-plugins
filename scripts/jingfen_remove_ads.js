/*
 * 京粉去广告（开屏广告、首页活动弹窗）
 * Author: msdogo
 */
(function () {
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeSplash = arg.remove_splash !== false;
  var removePopup = arg.remove_popup !== false;
  if (!removeSplash && !removePopup) return $done({});

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object" || !Array.isArray(obj.result) || obj.result.length === 0) {
    return $done({});
  }

  var before = obj.result.length;
  obj.result = obj.result.filter(function (item) {
    if (!item || typeof item !== "object") return true;
    if (removeSplash && item.exhibitionId === 10) return false;
    if (removePopup && item.exhibitionId === 11) return false;
    return true;
  });

  if (obj.result.length === before) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
