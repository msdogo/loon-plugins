/*
 * 同程旅行去广告（机票/频道页广告位清理）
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
  if (!obj || typeof obj !== "object" || !obj.data || typeof obj.data !== "object") {
    return $done({});
  }

  var changed = false;
  if (Array.isArray(obj.data.advertises) && obj.data.advertises.length > 0) {
    obj.data.advertises = [];
    changed = true;
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
