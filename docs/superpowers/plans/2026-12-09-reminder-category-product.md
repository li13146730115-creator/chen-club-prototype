# 预约提醒配置改版实现计划

目标：V4.56.0 增加真实分类规则、商品独立开关/提前时间、批量操作、时间字段评估与发送预览。

1. 模型：修改v55-operations-model.js，新增categoryRules、listCategories、categoryId/categoryName/eligible元数据、saveCategoryRule与批量saveProductRules；resolveWith真实分类优先/旧配置兼容。新tests/v56-reminder-category-model.test.cjs先行失败，覆盖实际分类、开关、继承、兼容快照、批量原子保存、跨店、到场不适用。
2. 页面：v56-reminder-config.js/.css替换A41/M33默认为分类规则；商品表筛选/复选/批量，单条编辑开启/关闭及时间预览，共性字段评估；任务/演示沿旧view，商品独立保存接入新表单。UI测试先行失败。
3. 验证：规格与质量审查，完整node --test tests/*.test.cjs、规则校验、浏览器分类/商品保存与批量、预览、跨店与刷新；保存说明、截图及ZIP。

保留现有V4.55业务hook、云打印及会员概览；新增配置不改变旧订单快照或自动发消息。当前目录原地工作，不提交或发布。
