/*
 * 中国联通去广告（开屏总控、首页弹窗、营销位、悬浮窗、我的页推广、搜索滚动词）
 * Author: msdogo
 * Target:
 *   - https://m.client.10010.com/mobileService/customer/getclientconfig.htm
 *   - https://m.client.10010.com/clientIndex/api/v1/index/queryIndexCfig/...
 *   - https://m.client.10010.com/video_recommend/content/screenSwitch
 *   - https://m.client.10010.com/mobileserviceNine/api/v1/homeService/getServiceHomeMarketingBits
 *   - https://m.client.10010.com/clientMyPage/v1/api/copywritingAdvertisement
 *   - https://m.client.10010.com/search_service/search/searchScrollWord
 *   - https://m.10010.com/mall-access/query/FlowWindowAndBanner
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var opt = {
    splash: arg.block_splash !== false,
    popup: arg.block_popup !== false,
    marketing: arg.block_marketing !== false,
    searchAd: arg.block_search_ad !== false
  };

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  // 1. 客户端总控配置（开屏时长、腾讯广告开关、首页弹窗 URL）
  if (/\/mobileService\/customer\/getclientconfig\.htm/i.test(url)) {
    if (typeof obj.DTO === "string" && obj.DTO) {
      try {
        var dto = JSON.parse(obj.DTO);
        if (opt.splash) {
          if (dto.adMaxTime !== "0") { dto.adMaxTime = "0"; changed = true; }
          if (dto.startMaxTime !== "0") { dto.startMaxTime = "0"; changed = true; }
          if (dto.tencentAdvertFlag !== "00") { dto.tencentAdvertFlag = "00"; changed = true; }
          if (dto.spreadChanger !== "0") { dto.spreadChanger = "0"; changed = true; }
        }
        if (opt.popup && dto.homePopUpUrl) {
          dto.homePopUpUrl = "";
          changed = true;
        }
        if (changed) obj.DTO = JSON.stringify(dto);
      } catch (e) {}
    }
  }

  // 2. 首页配置（kaiPingShowFlag 开屏开关）
  else if (/\/clientIndex\/api\/v1\/index\/queryIndexCfig\//i.test(url)) {
    if (opt.splash && obj.data && typeof obj.data === "object") {
      if (obj.data.kaiPingShowFlag !== "0") {
        obj.data.kaiPingShowFlag = "0";
        changed = true;
      }
    }
  }

  // 3. 屏显/视频广告开关
  else if (/\/video_recommend\/content\/screenSwitch/i.test(url)) {
    if (opt.splash && obj.data && typeof obj.data === "object") {
      var keys = ["adOrderShow", "adPauseShow", "advertShow", "detailsAdShow", "pauseAdShow", "recommendAdShow", "screenShow"];
      for (var i = 0; i < keys.length; i++) {
        if (obj.data[keys[i]] && obj.data[keys[i]] !== "N") {
          obj.data[keys[i]] = "N";
          changed = true;
        }
      }
    }
  }

  // 4. 服务页/首页顶部底部营销位
  else if (/\/homeService\/getServiceHomeMarketingBits/i.test(url)) {
    if (opt.marketing && obj.data && typeof obj.data === "object") {
      obj.data.hiddenTop = true;
      obj.data.hiddenBottom = true;
      if (Array.isArray(obj.data.topList)) obj.data.topList = [];
      if (Array.isArray(obj.data.bottomList)) obj.data.bottomList = [];
      changed = true;
    }
  }

  // 5. 「我的」页文案推广广告
  else if (/\/clientMyPage\/v1\/api\/copywritingAdvertisement/i.test(url)) {
    if (opt.marketing && obj.data && typeof obj.data === "object") {
      if (Array.isArray(obj.data.pageList) && obj.data.pageList.length > 0) {
        obj.data.pageList = [];
        changed = true;
      }
    }
  }

  // 6. 商城悬浮窗与 Banner 广告
  else if (/\/mall-access\/query\/FlowWindowAndBanner/i.test(url)) {
    if (opt.marketing && obj.data && typeof obj.data === "object") {
      if (obj.data.flowWindow) {
        obj.data.flowWindow = null;
        changed = true;
      }
      if (Array.isArray(obj.data.bannerList) && obj.data.bannerList.length > 0) {
        obj.data.bannerList = [];
        changed = true;
      }
    }
  }

  // 7. 搜索框滚动推广热词
  else if (/\/search_service\/search\/searchScrollWord/i.test(url)) {
    if (opt.searchAd) {
      var propNames = Object.keys(obj);
      for (var j = 0; j < propNames.length; j++) {
        var k = propNames[j];
        if (k !== "code" && k !== "msg" && Array.isArray(obj[k]) && obj[k].length > 0) {
          obj[k] = [];
          changed = true;
        }
      }
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
