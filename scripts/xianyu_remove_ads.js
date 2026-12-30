/*
 * 闲鱼去广告（首页信息流广告卡片、活动弹窗）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeFeed = arg.remove_feed !== false;
  var removePopup = arg.remove_popup !== false;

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

  if (/mtop\.taobao\.idlehome\.home\.nextfresh/i.test(url)) {
    if (removeFeed && Array.isArray(obj.data.sections) && obj.data.sections.length > 0) {
      var before = obj.data.sections.length;
      obj.data.sections = obj.data.sections.filter(function (s) {
        if (!s || typeof s !== "object") return true;
        var tplName = (s.template && typeof s.template.name === "string") ? s.template.name : "";
        if (/advertise/i.test(tplName)) return false;
        if (s.data && typeof s.data === "object" && (s.data.adConfig || s.data.adExpoUrl)) return false;
        return true;
      });
      if (obj.data.sections.length !== before) changed = true;
    }
  } else if (/mtop\.taobao\.idle\.activity\.query/i.test(url)) {
    if (removePopup && obj.data.pop && obj.data.pop !== "false") {
      obj.data.pop = "false";
      obj.data.info = "none satisfied";
      changed = true;
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
