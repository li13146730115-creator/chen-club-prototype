# 会员活动管理实现计划

目标：把2026-12-16已确认设计接入当前活动商品、库存、支付及活动日历。

执行方式：当前会话内联执行，先红灯测试，保留已有V4.60本地改动，在codex/member-activity-redesign分支工作。

1. 创建 `tests/v61-member-activity.test.cjs`：验证本人单次收费、携带占位、上限、免费、分类快照、超时释放、会员资格、界面无签到；运行 `node --test tests/v61-member-activity.test.cjs` 确认失败。
2. 创建 `v61-member-activity-model.js`：以activity.memberActivity区分新版，扩展字段验证、报价、提交快照及草稿人数转换，旧商品和活动规则不变。
3. 创建 `v61-member-activity-admin.js` 与 `v61-member-activity.css`：复用M11草稿初始化及商品保存，新增活动专用编辑器、四个分区、预览、场次增删、草稿发布和列表报名记录。列表M22/A38继续复用活动商品。
4. 创建 `v61-member-activity-mobile.js`：新版活动详情、报名信息、确认、结果和报名详情，沿用日历、支付与我的活动。新增活动不显示签到核销。
5. 更新演示入口及 `index.html` 资源版本；运行专项、全量测试、页面规则与语法检查；浏览器验证后台保存、会员带2人只付58元、支付及我的活动、免费报名、关闭携带、窄屏。
6. 代码审查修复，记录测试证据与本地预览地址，交付本地原型。未经本轮发布请求不推送线上。

关键断言：`quote.total === unitPrice` 且 `order.activitySnapshot.people === 1 + companions`；待支付占位、已支付库存扣减、取消和退款恢复均按总人数。分账采用当前会所有效类别且保存订单快照。已有订单时锁定时间、容量、地点及收费和携带规则。
