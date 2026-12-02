# 中建项目会所手机号登录实现计划

目标：按上传流程图补齐“我的→账号登录→手机号授权→我的”的可操作原型。
架构：修改 v24-customer.js 复用当前会话、账号和订单续接；v24-customer.css 添加作用域内的入口、登录页及授权弹窗样式。
技术栈：原生HTML/CSS/JavaScript，node:test，现有GitHub Pages。

- [x] 新建 tests/v41-profile-login.test.cjs，覆盖八组登录及续接行为。
- [x] 运行专项测试确认6项因缺少入口和授权动作失败，再实现。
- [x] v24-customer.js 添加 customerProfile、授权申请/取消/确认动作，提取 completeCustomerLogin 复用既有账号持久化与续购逻辑，允许我的页作为返回目标。
- [x] v24-customer.css 添加暖白品牌登录页、棕色主按钮和居中弹窗；返回使用固定导航原生入口。
- [x] index.html 更新 v24 脚本及样式缓存号到4.41.0。
- [x] 运行 node --test tests/*.test.cjs、node --check v24-customer.js、git diff --check。
- [x] 浏览器核查中建未登录、登录页、授权弹窗、已登录及退出后重登，复核取消与购物续接。
- [ ] 更新版本与核验记录，提交并按已授权的原站点发布方式同步；线上复核资源和入口。
