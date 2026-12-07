# 会员卡切换实现计划

> 使用 executing-plans 在当前原型功能分支内执行；复用已获批准的交互方案。

**目标：** 同手机号多卡默认展示一张，可点击切换并恢复选择。

**架构：** 新增独立v52-membership-cards.js读取v07会员及planIds，按账号手机号和会所隔离选择；包装现有卡面、会员码和三个页面。不会更改登录账号或活动计价；独立演示档案通过显式参数加载。

**技术栈：** 现有原生JS、CSS、node:test、VM测试装载器及真实浏览器。

### 任务1：测试与选择模型
文件：tests/v52-membership-cards.test.cjs、v52-membership-cards.js、index.html。
- [x] 写同号多卡、独立儿童、异号/跨店拒绝、过期冻结下架、解绑回退、单卡无卡、存储回滚及重载恢复测试。
- [x] 运行 `node --test tests/v52-membership-cards.test.cjs`，确认缺少模型导致失败。
- [x] 定义 `A.membershipCards={list,current,select,code,parseCode,seedDemo}`；使用memberId+planId作为卡键，手机号+会所作为缓存键，select先验证后保存、失败恢复。
- [x] 运行上述专项测试，修复实现直到通过。

### 任务2：UI与会员码
文件：v52-membership-cards.js、v52-membership-cards.css、index.html、tests/home-membership.test.cjs。
- [x] 写首页只展示一张卡、弹层持卡人与状态、选择同步U03/U12、取消无变化、结构化二维码及员工按持卡人查询测试，观察失败。
- [x] 包装membershipInfo和membership，追加独立切换按钮，卡面保留权益跳转；U03/U12加入入口。二维码携带会所、会员及卡种，员工查询须重新校验有效性及会所。
- [x] 独立演示账号绑定宸阖卡和儿童卡，显式cardsDemo=family加载，源码原档案保持不变。
- [x] 运行专项和相关旧测试；旧静态会员码断言更新为结构化卡码，并保留游客登录断言。

### 任务3：验收与交付
文件：README.md、v47-page-rules.js、v47-rules-owner.js、scripts/validate-page-rules.cjs、docs/qa/v4.52.0。
- [x] 更新版本及三个页面规则，解释切换与账号计价边界。
- [x] 运行 `node --test --test-reporter=spec tests/*.test.cjs`、`node scripts/validate-page-rules.cjs`、`node --check v52-membership-cards.js`、`git diff --check`。
- [x] 浏览器375px与320px核验首页、弹层、成人儿童互切、会员码、刷新恢复及我的/权益页同步。
- [x] 请求独立只读审查；问题先补回归再修复。
- [x] 本地提交并生成4.52.0源码ZIP，校验CRC与源码一致性，交付预览链接和源码包。
