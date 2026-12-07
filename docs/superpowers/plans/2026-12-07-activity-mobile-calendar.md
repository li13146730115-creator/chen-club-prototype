# 活动移动预约与装修日历补全实现计划

**目标：** 补全 4.48.0 缺失的可维护活动日历组件与移动活动预约样式，交付 4.49.0。

**架构：** 保留活动记录、已发布过滤和独立报名记录；旧服务订单链路保持兼容；装修组件按现有扩展接口提供字段、校验和渲染；移动页面仅在活动上下文中增强。

## 任务与文件

- [x] 新建 `tests/v49-activity-calendar.test.cjs` 与 `tests/v49-activity-booking.test.cjs`，验证缺失功能红灯。
- [x] 修改 `v07-decoration.js`、`v11-decoration.js`：允许 calendar，加入组件目录/样式/字段/配置保存/复制排序。
- [x] 新建 `v49-activity-calendar.js` 和 `v49-activities.css`：组件真实月历、活动清单及卡片、后台字段、手动活动选择、预览与发布渲染，原首页入口去重。
- [x] 新建 `v49-activity-booking.js`、`v49-activity-admin.js`、`v49-activity-mobile.js`：活动独立名额、时间窗口、费用及报名状态，后台配置，移动报名/核对/支付凭证及取消。
- [x] 新增 `v49-activity-rules.js`，更新、`index.html`、README 与 QA：规则说明、样式脚本加载、版本 4.49.0。
- [x] 运行活动/装修/预约专项后全量 `node --test --test-reporter=spec tests/*.test.cjs` 与页面规则校验。
- [x] 按 requesting-code-review 请求独立审查并修复实际问题，CUA 完成装修到移动预约闭环。
- [x] 提交本地变更、打包校验 4.49.0、打开新版预览交付。

## Validation

791 tests passed. 141 routes have valid page rules. Independent review has no blocking issues. CUA verified paid and free reservations, cancellation, registration records, calendar source/style/order/preview/publish and mobile booking from the published home.
