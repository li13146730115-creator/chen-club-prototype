# 活动价格配置实现计划

> 面向 AI 代理：使用 executing-plans 在当前会话逐项执行。

**目标：** 独立活动支持免费开关与按会员卡定价，并保持所有入口核价一致。
**架构：** 新建 v50-activity-pricing.js 提供 normalize/rules/resolve/label 共用 API；活动模型负责保存和提交重新核价，已有 UI 调用共享 API。
**技术栈：** 原生 JS/CSS、Node test、现有页面渲染器。

### 任务 1：价格模型（TDD）
- [x] 新建 tests/v50-activity-pricing.test.cjs，验证开关、普通价回退、有效绑定卡、多卡、零价、跨店与旧价迁移。
- [x] 运行 node --test tests/v50-activity-pricing.test.cjs，确认缺失功能导致失败。
- [x] 新建 v50-activity-pricing.js，在 index.html 的 v49-activity-booking.js 前载入；以分为单位保存价格，拒绝非法及外店卡价。
- [x] 修改 v49-activity-booking.js 的 validate/quote/fingerprint/submit，锁定已报名规则、重算并比较草稿报价，记录来源快照。

### 任务 2：双后台与移动界面
- [x] 测试 A39/M23 开关、会员价表、只读和预览，以及 U28/U44/U45/U46 与日历统一金额。
- [x] v49-activity-admin.js 添加开关和会员卡价表、原位切换；v50-activities.css 适配现有设计。
- [x] v49-activity-mobile.js 和 v49-activity-calendar.js 共享 resolve/label，展示价格依据与记录快照。
- [x] v49-activity-rules.js、README.md 和 index.html 版本更新为4.50.0。

### 任务 3：验证交付
- [x] 运行 node --test --test-reporter=spec tests/*.test.cjs，node scripts/validate-page-rules.cjs，node --check 与 git diff --check。
- [x] 真实浏览器验证收费开关、保存后重载、会员卡价报名核对和装修日历展示。
- [x] 独立审查，修复问题；写 docs/qa/v4.50.0，提交并打包 ZIP，核对包内容。
