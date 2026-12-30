/*
 * 美团去广告（首页信息流 CPM 广告、直播卡片、首页营销弹窗/推广区）
 * Author: msdogo
 * Target:
 *   - https://feedguess.meituan.com/group/v2/recommend/homepage/city/...
 *   - https://apimobile.meituan.com/aggroup/homepage/display
 */
(function () {
  var url = ($request && $request.url) || "";
  var body = $response && $response.body;
  if (typeof body !== "string" || !body) return $done({});

  var arg = (typeof $argument === "object" && $argument) || {};
  var opt = {
    feedAd: arg.block_feed_ad !== false,
    liveCard: arg.block_live_card !== false,
    homePromo: arg.block_home_promo !== false
  };

  var obj;
  try {
    obj = JSON.parse(body);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  var changed = false;

  // 1. 首页「猜你喜欢」信息流广告与直播卡片
  if (/^https?:\/\/feedguess\.meituan\.com\/group\/v\d+\/recommend\/homepage\//i.test(url)) {
    if (Array.isArray(obj.data) && obj.data.length > 0) {
      var before = obj.data.length;
      obj.data = obj.data.filter(function (item) {
        if (!item || typeof item !== "object") return true;
        var style = typeof item.apiStyleMappingId === "string" ? item.apiStyleMappingId : "";
        var img = typeof item.imageUrl === "string" ? item.imageUrl : "";

        // CPM / 广告联盟双列信息流广告（adDoubleFeedStyle / CPM_AD / adunion）
        if (opt.feedAd) {
          if (item._from === "CPM_AD" || item._type === "cpm") return false;
          if (/^adDoubleFeedStyle/i.test(style) || item._ad || item.adTag) return false;
          if (/\/adunion\//i.test(img)) return false;
        }

        // 首页穿插的「美团直播」卡片
        if (opt.liveCard && /HomepageLiveViewModel/i.test(style)) {
          return false;
        }

        return true;
      });
      if (obj.data.length !== before) changed = true;
    }
  }

  // 2. 首页模块展示（移除弹窗、推广条、新人/专栏推广卡）
  else if (/^https?:\/\/apimobile\.meituan\.com\/aggroup\/homepage\/display/i.test(url)) {
    if (opt.homePromo && obj.data && Array.isArray(obj.data.modules)) {
      var dropNames = {
        travelRecommendPop: 1,
        indexSimplifiedPromotion: 1,
        newComerCard: 1,
        specialColumnCard: 1
      };
      var n = obj.data.modules.length;
      obj.data.modules = obj.data.modules.filter(function (m) {
        return !m || typeof m !== "object" || !dropNames[m.name];
      });
      if (obj.data.modules.length !== n) changed = true;
    }
  }

  if (!changed) return $done({});
  return $done({ body: JSON.stringify(obj) });
})();
