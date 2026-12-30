# Loon Plugins

自用 Loon 插件集合。

## 插件列表

### 第三方聚合广告 SDK 屏蔽（`AdSDK_Block.lpx`）

通用屏蔽常见 App 内嵌的第三方聚合广告 SDK 与广告追踪域名（优比客、旺脉、瑞狮/Menta、快手联盟、广点通开屏视频、章鱼移动等），纯 `[Rule]` 规则，无需 MITM，全 App 生效。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/AdSDK_Block.lpx`
- **说明**：各 App 独立去广告插件（如百度地图）已与通用 SDK 规则解耦，建议启用本插件作为通用底座。

### 京东去广告（`JD_AdBlock_QUIC.lpx`）

双层防护：强制 `api.m.jd.com` 阻断 QUIC（UDP 443）并回退至标准 HTTPS/TCP，配合自托管脚本（`scripts/jd_remove_ads.js`）清理开屏、悬浮挂件、营销弹窗与推广楼层；同时在 `m.360buyimg.com` 精准拦截全屏开屏尺寸素材图（不影响商品缩略图）。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/JD_AdBlock_QUIC.lpx`
- **安装说明**：
  1. 在 Loon 中选择 **配置 → 插件 → 右上角 `+`**，填入上方 Raw 地址。
  2. 使用前请停用其他京东去广告插件，避免同接口脚本冲突。
  3. 仅针对 `api.m.jd.com` 阻断 QUIC，不影响其他 App。
  4. 启用后建议冷启动京东 2–3 次，以覆盖本地已缓存的开屏广告。

### 招商银行去开屏广告（`CMB_Remove_Ads.lpx`）

针对招商银行 `webappcfg.paas.cmbchina.com` 配置接口（URL 编码 JSON）精准禁用开屏广告（`MarketingPage` / `MarketingVideo`），并支持开关控制首页营销弹窗（`PopupWindow`）和悬浮挂件（`FloatWindow`），不触碰任何登录、支付与交易域名。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/CMB_Remove_Ads.lpx`
- **说明**：启用后建议冷启动招商银行 1–2 次，覆盖本地已缓存的开屏配置即可生效。

### 百度地图去广告（`BaiduMap_Remove_Ads.lpx`）

拦截百度地图开屏广告接口（`afd.baidu.com`、`afdconf.baidu.com`、`ecom.map.baidu.com/ad-ops/afd/*`）、地点详情页推广横幅及聚合广告 SDK；**不触碰 `newclient.map.baidu.com`**，避免搜索与逆地理编码卡顿。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/BaiduMap_Remove_Ads.lpx`
- **说明**：支持独立开关控制开屏广告与地点详情页横幅，全部规则与脚本均基于实机抓包原创编写。

### 中国联通去广告（`ChinaUnicom_Remove_Ads.lpx`）

基于实机抓包移除中国联通 App 开屏开关（`kaiPingShowFlag` / `adMaxTime` / `tencentAdvertFlag`）、首页及活动弹窗、服务页营销位、我的页文案广告、商城悬浮窗与搜索滚动推广词，并屏蔽 `smartad.10010.com` 与 `playback.newbuy.chinaunicom.cn` 埋点域名。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/ChinaUnicom_Remove_Ads.lpx`
- **说明**：支持开屏、弹窗、营销与浮窗、搜索滚动词 4 项独立开关。

### 高德地图去广告（`Amap_Remove_Ads.lpx`）

基于实机抓包移除高德地图常规开屏（`splash_screen`）与实时开屏（`splash_screen_rt`，完整支持 `multipart/form-data` 内嵌 JSON 解析）、广告素材域（`optimus-ads.amap.com`）、首页入口促销红点气泡与推广资产，不影响搜索与导航。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/Amap_Remove_Ads.lpx`
- **说明**：支持开屏广告、首页红点气泡、首页推广资产 3 项独立开关。

### 美团去广告（`Meituan_Remove_Ads.lpx`）

强制美团 Shark / QUIC 私有长连接回退至标准 HTTPS，清理首页「猜你喜欢」信息流中的 `CPM_AD` / `adDoubleFeedStyle` 广告与美团直播卡片、首页营销推广模块及 `adunion` 广告素材，并屏蔽 HTTPDNS 与高频埋点域名。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/Meituan_Remove_Ads.lpx`
- **说明**：支持信息流广告、直播卡片、首页推广模块 3 项独立开关。

### 掌上生活去广告（`CMBLife_Remove_Ads.lpx`）

基于实机抓包精准拦截掌上生活开屏广告预缓存接口（`advertiseService`）、多位置广告渲染接口（`adrender`）及广告平台素材目录（`res.cc.cmbimg.cn/fsp/File/AdPlatformPublic/`），并屏蔽埋点域名 `marsreceiver.ccd.cmbchina.com`；不触碰账单、登录与证书校验域名。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/CMBLife_Remove_Ads.lpx`
- **说明**：纯 `[Rule]` + `[Rewrite]`，零脚本开销；启用后建议冷启动掌上生活 1–2 次观察效果。
