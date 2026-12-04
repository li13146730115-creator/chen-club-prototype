# 后台编辑页面调整实现计划

**目标：** 精简联系配置、私教多课程与两个富文本正文、营销卡券融合最终页。
**架构：** 保留现有静态原型数据与路由，在各编辑器边界增加字段适配及条件渲染，复用真实原系统表单字段与本地编辑器资源。
**技术栈：** Vanilla JS/CSS、TinyMCE本地资源、node:test、CUA。

- [x] 联系配置：tests/v44-contact-config.test.cjs先失败；修改v43-shop-settings.js，删除红框字段并保留旧文案/默认值；更新v43旧页面断言。
- [x] 私教：独立worker负责v21-coaches.js、v25-coach-editor.js/css、v44-richtext.js/css及TinyMCE assets、私教测试。先验证多选/正文/商品排期失败，再最小实现并运行相关回归。
- [x] 营销卡券：独立worker负责v11/v12/v26必要模型边界及v44-coupon-editor.js/css、新测试。基于原系统字段构建分区最终页，验证保存回填及发放边界。
- [x] 主任务集成index装载与缓存版本，统一检查三个模块无文件冲突，运行node --test tests/*.test.cjs、node --check与git diff --check。
- [x] CUA核验联系配置、私教两课程选择/两个富文本/图片/切Tab保存/手机正文、卡券新增条件/保存编辑恢复。
- [x] 独立审查并修复，更新README与QA记录，提交4.44.0发布原Pages地址，核验线上提交/资源/最终页面。
