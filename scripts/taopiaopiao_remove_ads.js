/*
 * 淘票票去广告（开屏广告、开屏预加载、首页悬浮横幅、影院列表横幅、我的页面横幅、优酷推广、首页弹窗）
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

  if (/mtopadvertiseapi\.queryloadingbanner/i.test(url)) {
    if (obj.data.returnValue && typeof obj.data.returnValue === "object" && Object.keys(obj.data.returnValue).length > 0) {
      obj.data.returnValue = {};
      changed = true;
    }
  } else if (/querypreloadadvlist/i.test(url)) {
    if (Array.isArray(obj.data.adList) && obj.data.adList.length > 0) {
      obj.data.adList = [];
      changed = true;
    }
  } else if (/querypreloadadvertise/i.test(url)) {
    if (Array.isArray(obj.data.returnValue) && obj.data.returnValue.length > 0) {
      obj.data.returnValue = [];
      changed = true;
    } else if (obj.data.returnValue && typeof obj.data.returnValue === "object" && Object.keys(obj.data.returnValue).length > 0) {
      obj.data.returnValue = {};
      changed = true;
    }
  } else if (/(?:mtopindependentadvertiseapi|mtopitemadvertiseapi)\.queryadvertise/i.test(url)) {
    if (Array.isArray(obj.data.returnValue) && obj.data.returnValue.length > 0) {
      obj.data.returnValue = [];
      changed = true;
    }
  } else if (/getyoukuadvertise/i.test(url)) {
    if (obj.data.returnValue && typeof obj.data.returnValue === "object" && Object.keys(obj.data.returnValue).length > 0) {
      obj.data.returnValue = {};
      changed = true;
    }
  } else if (/mtopintegrationapi\.homeconfig/i.test(url)) {
    if (obj.data.returnValue && typeof obj.data.returnValue === "object") {
      if (obj.data.returnValue.floatingBanner) {
        delete obj.data.returnValue.floatingBanner;
        changed = true;
      }
    }
  } else if (/mtop\.film\.life\.popup\.get/i.test(url)) {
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
