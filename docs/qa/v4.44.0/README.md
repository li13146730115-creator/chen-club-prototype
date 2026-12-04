# 4.44.0 后台编辑页面核验

日期：2026-12-04。

## 需求对应

1. A37/M31联系配置移除页面展示内容标题与说明、页面引导语、服务说明、扫码说明、展示标记。保留姓名、工作时间、手机号、企微码和添加企微提示。省略项沿用既有文案，不会清空U14或阻止保存；内置展示资料自动保留识别，实际更换联系方式后按配置资料展示。
2. M27关联课程使用普通复选框多选，兼容旧单值。课程介绍与预约排期各一个富文本区，支持格式、列表和本地图片。U26展示两个正文区。用户已明确：预约排期仅作为详情内容，具体预约在商品操作；因此保留商品真实排期及服务ID/历史订单。
3. A34/M14融合添加页分为基本信息、发行与领取、使用有效期、适用范围、会籍赠送。卡面与说明独立，条件字段按选择展开，保留三券型、多SKU、来源权限和会籍赠送数量。

## 原系统依据与融合映射

依据：项目原系统 `JAVA-MER-V2.3_20260603/mer_plat_admin/src/views/marketing/platformCoupon/couponList/creatCoupon.vue`（只读）。

| 原系统 | 原型最终字段 |
| --- | --- |
| money / minPrice | value / minimum |
| receiveType 用户领取/平台活动 | receiveMode user/activity；保留membership自动赠送 |
| isTimeReceive、collectionTime | receiveTimeMode、receiveStartTime/receiveEndTime |
| isFixedTime、day、validityTime | validityMode membership/days/fixed、validDays、useStartTime/useEndTime |
| isLimited、total/num | inventoryMode、quantity库存总量、issuedCount与stock |
| isRepeated、status开启 | isRepeated、enabled；发布状态独立 |
| category通用/品类/商品、linkedData | scopeType all/category/items、scopeCategories、applicableItems多SKU |
| 原型保留 | 卡包displayCategory、cardCover、rules、planIds/giftQuantities |

原型无商品品牌关联与稳定跨店商户模型，本版维持项目隔离，提供真实可匹配的通用/品类/指定商品范围。品牌与跨店未设置空选择器。库存编辑使用总量口径，保留已发行数量。

## 已完成浏览器操作

- 精简联系配置字段并保存，无缺失字段错误。
- 北京私教勾选健身+瑜伽；切课程介绍输入正文并用工具栏格式化；本地选择home-coach.jpg插入，图片弹窗确定后可关闭；切预约排期填写列表，保存并刷新U26，两个正文、图片与列表保留；回M27两项仍选中。
- TinyMCE曾因过早清理内部__mcenew标记出现图片弹窗不关闭；新增同样错误的失败测试后修复，保留编辑器事务标记、外部粘贴清理及持久化/展示清理，CUA重测通过。
- 卡券填写名称后切代金券、用户领取、领取后15天、不限量、通用；保存并发布，列表显示已发布、已发0张、用户领取；编辑刷新后名称/面值回填，未误自动发放。

## 独立审查与修复

- 通用/品类券去使用不能传undefined商品ID，改入适用目录并保留所选券。
- 固定未来有效期显示未生效，禁止提前使用；重复领取的旧券过期后允许再次领取。
- 旧legacy库存模式映射兼容，保留历史发放快照。
- 私教内容编辑不得覆盖商品预约时长，列表使用商品实际排期；取消关联同步人员资料。

## 最终验证

- 完整 `node --test tests/*.test.cjs`：711项通过，0失败、0跳过。
- 变更脚本语法检查、index引用资源存在检查、自有代码差异检查均通过。原样导入的TinyMCE许可证和prism.css保留上游空白格式（仅此目录排除空白检查）。
- 营销卡券专项29项通过，独立审查原3项复现路径重放通过。
- 私教原3项审查问题独立复核40项通过；作者对业务/流程/容量共107项回归通过。
- 多图本地存储失败时执行事务回滚，原教练/商品/服务/人员对象恢复，新增对象清理，页面/原页签/草稿保留；重试保存成功才提示成功。
- 无未解决的本轮审查问题。

## 原型范围

配置与图片使用当前浏览器localStorage；不跨设备同步。TinyMCE使用项目现有本地4.7.5资源，许可证及来源保留于assets/tinymce。

## 发布入口

[营销卡券最终页](https://li13146730115-creator.github.io/chen-club-prototype/?v=4.44.0#/A34) · [私教管理](https://li13146730115-creator.github.io/chen-club-prototype/?v=4.44.0#/M26) · [联系配置](https://li13146730115-creator.github.io/chen-club-prototype/?v=4.44.0#/A37?tab=contact)
