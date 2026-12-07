# 私教设置与周历实现计划

> 面向 AI 代理：使用 executing-plans 在当前会话按 TDD 执行。

**目标：** 完成用户指定5项原型迭代，版本4.51.0。
**架构：** 修改既有 v21-coaches 类别模型、v25-coach-editor 界面及 v43-shop-settings 角色配置；v49-activity-calendar 共用周历渲染，U37完整月历保留。
**技术栈：** 原生JS/CSS，Node test，CUA浏览器验证。

### 任务1：设置与私教（先测试）
- [x] tests/v51-coach-settings.test.cjs：类别增改、下拉同步、店铺隔离、引用保护、失败回滚、联系权限与历史字段保留，运行确认失败。
- [x] v21-coaches.js：categorySave/delete原子保存，导出categoryDelete；类别管理入口跳设置。
- [x] v43-shop-settings.js：两端新增类别页签，M31保留联系表单，A37移除；类别表单新增编辑删除。
- [x] v25-coach-editor.js：去擅长与排期页签，保留历史数据和商品配置入口。
- [x] 更新旧界面断言，保留模型兼容测试，运行定向测试。

### 任务2：紧凑首页日历（先测试）
- [x] tests/v51-week-calendar.test.cjs：7天、跨月/年、筛选、空态、日期切换、价格与发布刷新，运行确认失败。
- [x] v49-activity-calendar.js：weekInfo/shiftWeek及周历动作、紧凑卡片；样式0用新渲染，保留封面样式。
- [x] v51-prototype.css：后台类别布局和移动周历样式；v07/v11-decoration.js更新样式名与新增默认2条。

### 任务3：验证交付
- [x] 更新页面规则、README、资源缓存与版本4.51.0。
- [x] 全量node测试、规则覆盖、语法与diff校验；真实浏览器五项核验。
- [x] 独立审查并修复，保存QA记录，本地commit及ZIP校验交付。
