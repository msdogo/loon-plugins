/*
 * 招商银行去开屏广告（及可选弹窗/浮窗）
 * Author: msdogo
 * Target:
 *   - https://webappcfg.paas.cmbchina.com/v1/func/getmarketconfig
 *   - https://webappcfg.paas.cmbchina.com/webappcfg/v1/func/getbgconfig
 */
(function () {
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var blockSplash = arg.block_splash !== false;
  var blockPopup = arg.block_popup !== false;
  var blockFloat = arg.block_float !== false;

  var isUrlEncoded = body.charAt(0) === "%";
  var text = body;
  if (isUrlEncoded) {
    try {
      text = decodeURIComponent(body.replace(/\+/g, "%20"));
    } catch (e) {
      return $done({});
    }
  }

  var obj;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  if (blockSplash) {
    if (obj.MarketingPage && typeof obj.MarketingPage === "object") {
      obj.MarketingPage.Enable = false;
      if (Array.isArray(obj.MarketingPage.ImageInfo)) {
        obj.MarketingPage.ImageInfo = [];
      }
      changed = true;
    }
    if (obj.MarketingVideo && typeof obj.MarketingVideo === "object") {
      obj.MarketingVideo.Enable = false;
      changed = true;
    }
  }

  if (blockPopup && obj.PopupWindow && typeof obj.PopupWindow === "object") {
    obj.PopupWindow.Enable = false;
    if (Array.isArray(obj.PopupWindow.TabCfg)) {
      obj.PopupWindow.TabCfg = [];
    }
    if (typeof obj.PopupWindow.PopTabCount === "number") {
      obj.PopupWindow.PopTabCount = 0;
    }
    changed = true;
  }

  if (blockFloat && obj.FloatWindow && typeof obj.FloatWindow === "object") {
    obj.FloatWindow.Enable = false;
    if (Array.isArray(obj.FloatWindow.TabCfg)) {
      obj.FloatWindow.TabCfg = [];
    }
    if (typeof obj.FloatWindow.CfgCount === "number") {
      obj.FloatWindow.CfgCount = 0;
    }
    changed = true;
  }

  if (!changed) return $done({});

  var out = JSON.stringify(obj);
  if (isUrlEncoded) {
    out = encodeURIComponent(out);
  }
  return $done({ body: out });
})();
