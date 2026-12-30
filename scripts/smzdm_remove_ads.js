/*
 * 什么值得买去广告（开屏广告、首页弹窗/浮层、悬浮挂件、首页与好价信息流及横幅广告）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeSplash = arg.remove_splash !== false;
  var removePopup = arg.remove_popup !== false;
  var removeFeed = arg.remove_feed !== false;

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
    if (item.model_type === "ads" || item.model_type === "ad") return true;
    if (String(item.is_show_ad) === "1") return true;
    if (String(item.source_from) === "2" && (item.ad_campaign_id || item.ad_banner_id || item.ad_campaign_name)) {
      return true;
    }
    return false;
  }

  if (/app-api\.smzdm\.com\/util\/loading/i.test(url)) {
    if (removeSplash && Array.isArray(obj.data) && obj.data.length > 0) {
      // 将开屏条目置为已过期且禁用，强制覆盖客户端本地已缓存的开屏广告
      obj.data = obj.data.map(function (item) {
        if (!item || typeof item !== "object") return item;
        item.start_date = "2000-01-01 00:00:00";
        item.end_date = "2000-01-01 00:00:01";
        item.unix_start_date = "946656000";
        item.unix_end_date = "946656001";
        item.status = "0";
        item.is_show_ad = "0";
        item.pic_url = "";
        item.video_url = "";
        item.link = "";
        item.click_tracking_url = [];
        item.impression_tracking_url = [];
        return item;
      });
      changed = true;
    }
  } else if (/app-api\.smzdm\.com\/util\/update/i.test(url)) {
    if (removePopup && obj.data && typeof obj.data === "object") {
      var listKeys = ["operation_float", "widget", "haojia_widget", "guobu_widget"];
      for (var k = 0; k < listKeys.length; k++) {
        var key = listKeys[k];
        if (Array.isArray(obj.data[key]) && obj.data[key].length > 0) {
          obj.data[key] = [];
          changed = true;
        }
      }
      if (obj.data.tuisong_pop_windows && typeof obj.data.tuisong_pop_windows === "object") {
        if (obj.data.tuisong_pop_windows.tuisong_pop_windows_num !== "0") {
          obj.data.tuisong_pop_windows.tuisong_pop_windows_num = "0";
          changed = true;
        }
      }
      if (obj.data.new_signin_pop_content) {
        obj.data.new_signin_pop_content = "";
        changed = true;
      }
      if (obj.data.aizhi_switch_home_float && obj.data.aizhi_switch_home_float !== "0") {
        obj.data.aizhi_switch_home_float = "0";
        changed = true;
      }
    }
  } else if (/homepage-api\.smzdm\.com\/v3\/home/i.test(url)) {
    if (removePopup && obj.data && Array.isArray(obj.data.widget) && obj.data.widget.length > 0) {
      obj.data.widget = [];
      changed = true;
    }
    if (removeFeed && obj.data && Array.isArray(obj.data.component)) {
      for (var i = 0; i < obj.data.component.length; i++) {
        var comp = obj.data.component[i];
        if (!comp || !Array.isArray(comp.zz_content)) continue;
        var before = comp.zz_content.length;
        comp.zz_content = comp.zz_content.filter(function (item) {
          return !isAdItem(item);
        });
        if (comp.zz_content.length !== before) changed = true;
      }
    }
  } else if (/haojia-api\.smzdm\.com\/home\/list/i.test(url)) {
    if (removeFeed && obj.data && typeof obj.data === "object") {
      if (Array.isArray(obj.data.banner) && obj.data.banner.length > 0) {
        obj.data.banner = [];
        changed = true;
      }
      var floats = ["default_tab_float", "default_tab_float2", "default_tab_float3"];
      for (var f = 0; f < floats.length; f++) {
        if (obj.data[floats[f]]) {
          obj.data[floats[f]] = "";
          changed = true;
        }
      }
      if (Array.isArray(obj.data.rows)) {
        var b2 = obj.data.rows.length;
        obj.data.rows = obj.data.rows.filter(function (item) {
          return !isAdItem(item);
        });
        if (obj.data.rows.length !== b2) changed = true;
      }
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
