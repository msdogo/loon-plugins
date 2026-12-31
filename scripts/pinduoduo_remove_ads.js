/*
 * 拼多多界面精简（底部多多视频栏、多多果园入口、可选底部领券栏）
 * Author: msdogo
 */
(function () {
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeVideo = arg.remove_video_tab !== false;
  var removeOrchard = arg.remove_orchard !== false;
  var removeCoupon = arg.remove_coupon_tab === true;
  if (!removeVideo && !removeOrchard && !removeCoupon) return $done({});

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  var r = obj && obj.result;
  if (!r || typeof r !== "object") return $done({});

  var changed = false;

  function shouldDropTab(tab) {
    if (!tab || typeof tab !== "object") return false;
    var title = typeof tab.title === "string" ? tab.title : "";
    var link = typeof tab.link === "string" ? tab.link : "";
    if (removeVideo && (tab.group === 14 || /pdd_live_tab_list|多多视频/i.test(link + title))) return true;
    if (removeOrchard && /cartoon_fruiter|多多果园/i.test(link + title)) return true;
    if (removeCoupon && (tab.group === 11 || /attendance\.html|领券|大促/i.test(link + title))) return true;
    return false;
  }

  if (Array.isArray(r.bottom_tabs)) {
    var b1 = r.bottom_tabs.length;
    r.bottom_tabs = r.bottom_tabs.filter(function (t) { return !shouldDropTab(t); });
    if (r.bottom_tabs.length !== b1) changed = true;
  }
  if (Array.isArray(r.buffer_bottom_tabs)) {
    var b2 = r.buffer_bottom_tabs.length;
    r.buffer_bottom_tabs = r.buffer_bottom_tabs.filter(function (t) { return !shouldDropTab(t); });
    if (r.buffer_bottom_tabs.length !== b2) changed = true;
  }

  if (removeOrchard && Array.isArray(r.icon_set)) {
    var b3 = r.icon_set.length;
    r.icon_set = r.icon_set.filter(function (item) {
      if (!item || typeof item !== "object") return true;
      var title = typeof item.title === "string" ? item.title : "";
      var link = typeof item.link === "string" ? item.link : "";
      if (item.id === 316 || /cartoon_fruiter|多多果园/i.test(link + title)) return false;
      return true;
    });
    if (r.icon_set.length !== b3) changed = true;
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
