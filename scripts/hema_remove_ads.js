/*
 * 盒马去广告（开机屏广告、首页爆屏天降弹窗、首页悬浮挂件）
 * Author: msdogo
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var removeSplash = arg.remove_splash !== false;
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

  var data = obj.data;
  var changed = false;

  function sceneHasSchema(scene, schema) {
    if (!scene || !Array.isArray(scene.content)) return false;
    for (var i = 0; i < scene.content.length; i++) {
      var c = scene.content[i];
      if (c && c.resourceSchemaCode === schema) return true;
    }
    return false;
  }

  if (/mtop\.wdk\.render\.querysinglepage/i.test(url)) {
    if (Array.isArray(data.scenes) && data.scenes.length > 0) {
      var isSplashPage = String(data.pageType) === "70";
      var isPopupPage = String(data.pageType) === "102";
      var before = data.scenes.length;
      data.scenes = data.scenes.filter(function (scene) {
        if (!scene || typeof scene !== "object") return true;
        var biz = scene.bizCode || "";
        if (removeSplash && (isSplashPage || biz === "poweron_ad" || sceneHasSchema(scene, "powerOnAdTemplate"))) {
          return false;
        }
        if (removePopup && (isPopupPage || biz === "explosion_screen" || sceneHasSchema(scene, "indexExplode"))) {
          return false;
        }
        return true;
      });
      if (data.scenes.length !== before) changed = true;
    }
  } else if (/mtop\.wdk\.render\.queryindexpage/i.test(url)) {
    if (removePopup && Array.isArray(data.scenes) && data.scenes.length > 0) {
      var b2 = data.scenes.length;
      data.scenes = data.scenes.filter(function (scene) {
        if (!scene || typeof scene !== "object") return true;
        return scene.bizCode !== "float_channel";
      });
      if (data.scenes.length !== b2) changed = true;
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
