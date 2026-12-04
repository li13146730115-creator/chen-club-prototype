# 擅长方向多选与字体调整计划

**目标：** 本店擅长方向多选，按已读取MasterGo字形与字号提升全站阅读体验。
**架构：** 业务沿用教练保存事务，以specialtyTags数组和specialties展示文本兼容；字体变量与最后只读视觉层集中覆盖，富文本iframe同步字体。
**技术栈：** 原生JS/CSS、TinyMCE、node:test、CUA。

- [x] 新tests/v45-coach-specialties.test.cjs先红后绿；普通checkbox多选、旧值拆分、未知值保留、跨店、取消选择、staff兼容、quota回滚。
- [x] 用户登录后在MasterGo只读核验PingFang SC 16/24标题、14商品正文、12辅助，OPPOSans数字；记录证据，未改设计稿。
- [x] 更新tests/v23-typography.test.cjs并先看到缺失装载失败；v23字体变量改PingFang-first，v45-readability.css集中字号层，去除未使用历史字库preload。
- [x] 浏览器首轮M27/首页/商品目录/我的/权益/详情/预约/联系/员工工作台，读取小字号遗漏并补语义选择器。
- [x] 独立只读审查；最终CUA检查375/320/1440/1024布局、字号和图标，确认无新增横向溢出。
- [x] 全量node --test tests/*.test.cjs、node --check、差异检查，更新README/QA。
发布流程：提交4.45.0并更新原Pages；以GitHub Pages构建记录、线上文件逐字节比对与最终浏览器页面为发布验收依据。
