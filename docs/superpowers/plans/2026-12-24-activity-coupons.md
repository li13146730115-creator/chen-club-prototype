# 活动优惠券实现计划

> 使用 executing-plans 在当前会话逐任务执行。

**目标：** 将活动适用类型接入现有优惠券和活动报名交易。
**架构：** 扩展模板字段 scopeType=activity、activityScope=all/items、activityIds；共享已领资产和原交易扣券/恢复；新增 v63 模块负责活动报价、可用券、目录和展示。
**技术栈：** 原生 JavaScript、CSS、Node test、浏览器 UI 核验。

### 任务1：范围配置与资产
- [x] 写 tests/v63-activity-coupons.test.cjs，运行确认新增类型失败。
- [x] v44-coupon-editor.js 新增活动范围及动态编辑器；v46-shop-coupons.js 锁定已领活动条件；v11-membership.js 复制活动范围到资产。
- [x] v63-activity-coupons.js 提供 validateScope、matches、scopeLabel、scopeEditor 和样例券。

### 任务2：报价和交易
- [x] 测试卡价后抵扣、非会员、三种券、非法券、持有占用、退款恢复。
- [x] v61-member-activity-model.js 对规范化本人价调用活动抵扣；v58-owner-activity-model.js 草稿/确认/提交传 couponId；v62-activity-policy.js 支付比较 gross。
- [x] 支付重新核验券；复用共享订单保留、扣除、取消和整单退券。

### 任务3：页面与核验
- [x] v63-activity-coupons-ui.js/css：报名页选券，确认和订单优惠行，卡包活动目录及领券入口；保持无券旧流程。
- [x] 更新 index.html 版本和页面规则，运行 node --test tests/*.test.cjs 与 node scripts/validate-page-rules.cjs。
- [x] 浏览器走后台及会员/非会员链路，核验活动、领券、卡包、报名、确认、支付、订单窄屏。
- [x] 代码审查、修复并复验；提交、发布 GitHub Pages、确认远端版本，交付入口（交付状态在根目录所选规划中跟踪）。
