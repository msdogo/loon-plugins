/*
 * 高德地图去广告（开屏广告 + 实时开屏 multipart + 首页红点角标 + 首页推广资产）
 * Author: msdogo
 * Target:
 *   - https://m5.amap.com/ws/valueadded/alimama/splash_screen
 *   - https://amap-aos-info-nogw.amap.com/ws/aos/alimama/splash_screen_rt
 *   - https://center.amap.com/ws/message/notice/list
 *   - https://m5.amap.com/ws/message/notice/list
 *   - https://m5.amap.com/ws/promote/main-page/assets
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var opt = {
    splash: arg.block_splash !== false,
    notice: arg.block_notice !== false,
    promote: arg.block_promote !== false
  };

  // 1. 实时开屏接口（multipart/form-data 内嵌 jsonData）
  if (/\/ws\/aos\/alimama\/splash_screen_rt(?:\?|$)/i.test(url)) {
    if (!opt.splash) return $done({});
    var m = /(name="jsonData"[\r\n]{2,4})(\{[\s\S]*?\})([\r\n]+--)/i.exec(body);
    if (m) {
      try {
        var rtObj = JSON.parse(m[2]);
        var rtChanged = false;
        if (rtObj && rtObj.data && typeof rtObj.data === "object") {
          if (Array.isArray(rtObj.data.custom_list) && rtObj.data.custom_list.length > 0) {
            rtObj.data.custom_list = [];
            rtChanged = true;
          }
          if (Array.isArray(rtObj.data.ad) && rtObj.data.ad.length > 0) {
            rtObj.data.ad = [];
            rtChanged = true;
          }
        }
        if (rtChanged) {
          var replaced = body.slice(0, m.index) + m[1] + JSON.stringify(rtObj) + m[3] + body.slice(m.index + m[0].length);
          return $done({ body: replaced });
        }
      } catch (e) {}
      return $done({});
    }
    // 兜底：若服务端偶尔直接返回纯 JSON
  }

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  // 2. 常规开屏广告（含未来多天预缓存开屏）
  if (/\/ws\/(?:valueadded|aos)\/alimama\/splash_screen/i.test(url)) {
    if (opt.splash && obj.data && typeof obj.data === "object") {
      if (Array.isArray(obj.data.ad) && obj.data.ad.length > 0) {
        obj.data.ad = [];
        changed = true;
      }
      if (Array.isArray(obj.data.custom_list) && obj.data.custom_list.length > 0) {
        obj.data.custom_list = [];
        changed = true;
      }
    }
  }

  // 3. 首页工具入口促销红点/气泡（仅清理 red_point，保留其他系统通知）
  else if (/\/ws\/message\/notice\/list/i.test(url)) {
    if (opt.notice && obj.data && Array.isArray(obj.data.noticeList) && obj.data.noticeList.length > 0) {
      var before = obj.data.noticeList.length;
      obj.data.noticeList = obj.data.noticeList.filter(function (item) {
        return !item || item.bizType !== "red_point";
      });
      if (obj.data.noticeList.length !== before) changed = true;
    }
  }

  // 4. 首页推广资产
  else if (/\/ws\/promote\/main-page\/assets/i.test(url)) {
    if (opt.promote && obj.data && typeof obj.data === "object" && Object.keys(obj.data).length > 0) {
      obj.data = {};
      changed = true;
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
