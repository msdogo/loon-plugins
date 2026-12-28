# Loon Plugins

自用 Loon 插件集合。

## 插件列表

### 第三方聚合广告 SDK 屏蔽（`AdSDK_Block.lpx`）

通用屏蔽常见 App 内嵌的第三方聚合广告 SDK 与广告追踪域名（优比客、旺脉、瑞狮/Menta、快手联盟、广点通开屏视频、章鱼移动等），纯 `[Rule]` 规则，无需 MITM，全 App 生效。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/AdSDK_Block.lpx`
- **说明**：各 App 独立去广告插件（如百度地图）已与通用 SDK 规则解耦，建议启用本插件作为通用底座。

### 京东去广告 · QUIC 回退完整版（`JD_AdBlock_QUIC.lpx`）

强制 `api.m.jd.com` 阻断 QUIC（UDP 443）并回退至标准 HTTPS/TCP，防止京东核心接口绕过 Loon 的 MITM；配合去广告脚本清理开屏广告、悬浮挂件、营销弹窗与推广楼层（适配 Base64 新协议，基于 `Xitaoyou/JD-Clean-Enhanced` 与 `zbsdsb/JD_remove_ads_v2` 适配）。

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

### 百度地图去广告 · 搜索优先版（`BaiduMap_Remove_Ads.lpx`）

拦截百度地图开屏广告接口（`afd.baidu.com`、`afdconf.baidu.com`、`ecom.map.baidu.com/ad-ops/afd/*`）、地点详情页推广横幅及聚合广告 SDK；**不触碰 `newclient.map.baidu.com`**，避免搜索与逆地理编码卡顿。

- **URL 导入**：  
  `https://raw.githubusercontent.com/msdogo/loon-plugins/main/BaiduMap_Remove_Ads.lpx`
- **说明**：支持独立开关控制开屏广告与地点详情页横幅，全部规则与脚本均基于实机抓包原创编写。
