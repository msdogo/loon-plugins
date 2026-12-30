/*
 * 大麦去广告（开屏广告、首页悬浮挂件、首页弹窗）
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
  if (!obj || typeof obj !== "object" || !obj.data || typeof obj.data !== "object") {
    return $done({});
  }

  var changed = false;

  if (/mtop\.damai\.wireless\.home\.welcome/i.test(url)) {
    if (Array.isArray(obj.data.adList) && obj.data.adList.length > 0) {
      obj.data.adList = [];
      changed = true;
    }
  } else if (/mtop\.damai\.wireless\.home\.float/i.test(url)) {
    if (Object.keys(obj.data).length > 0) {
      obj.data = {};
      changed = true;
    }
  } else if (/mtop\.damai\.mec\.popup\.get/i.test(url)) {
    var popKeys = ["popups", "popupList", "result", "list", "items"];
    for (var i = 0; i < popKeys.length; i++) {
      var k = popKeys[i];
      if (Array.isArray(obj.data[k]) && obj.data[k].length > 0) {
        obj.data[k] = [];
        changed = true;
      }
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
