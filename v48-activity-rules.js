/* 活动管理与日历联动的实际页面规则。 */
(()=>{'use strict';const A=Club;if(!A.activityManager)return;A.v47RuleContent??={};
const listing={summary:'按当前会所维护活动草稿、发布状态和排期，同步业主首页与活动日历。',sections:[
 {title:'列表与筛选',items:['活动与原图文系统共用 articles，仅显示当前会所的活动记录，支持名称、日期范围及发布状态组合查询。','列表显示封面、日期时段、关联服务场地、发布和预约状态；无结果可清空筛选或新增活动。']},
 {title:'发布与下架',items:['发布前校验封面、详情、有效排期、关联服务套餐、场地及时长；保存草稿只要求活动名称。','下架须再次确认，完成后从首页及月历移除，已有预约和凭证保留；发布并不代表场地一定可预约。','所有写入操作再次检查会所归属，本地存储失败会回滚活动记录。']}
],evidence:[{file:'v48-activities.js',symbol:'function listView'},{file:'v48-activity-model.js',symbol:'function setStatus'},{file:'v48-activity-model.js',symbol:'function list'}]};
const editing={summary:'按当前会所新建或编辑活动，维护封面、介绍、排期和服务关联并预览业主展示。',sections:[
 {title:'内容与场次',items:['活动归属固定为当前会所，展示位置固定为首页／活动日历；封面支持单张 JPG、PNG、WebP 且不超过2MB。','选择关联服务后更新套餐与场地，按所选套餐时长自动计算结束时间，暂不支持跨日。','有关联预约订单的活动锁定服务、套餐、资源与日期时段，其他图文仍可编辑；新场次应新建活动。']},
 {title:'草稿、预览与发布',items:['保存草稿允许排期待完善，草稿仅后台可见；发布须完成全部必填和关联校验。','预览展示表单中未保存的内容，不发布、不创建订单、不写入本地存储；关闭后仍可继续编辑。','上传和保存过程阻止重复提交，校验失败保留输入并提示字段；切换会所后旧表单和旧图片读取不能写入新会所。']}
],evidence:[{file:'v48-activities.js',symbol:'function editorView'},{file:'v48-activities.js',symbol:'function previewHTML'},{file:'v48-activity-model.js',symbol:'function guardSlot'}]};
for(const [id,base,related]of [['A38',listing,['A39','A10','U37']],['M22',listing,['M23','M09','U37']],['A39',editing,['A38','U37','U28']],['M23',editing,['M22','M09','U37']]])A.v47RuleContent[id]={...base,related};
const month=A.v47RuleContent.U37;if(month){month.related=[...new Set([...month.related,'A38','M22'])];month.sections.push({title:'后台联动',items:['活动管理发布与下架直接更新同一活动记录，草稿不进入首页与月历。','已发布但暂未开放预约的活动仍可查看；实际预约继续复核原服务的日期、时段、会员价格与场地容量。']});}
})();
