/* 独立报名和活动日历装修的实际规则。 */
(()=>{'use strict';const A=Club;if(!A.activityBooking)return;const R=A.v47RuleContent;
const rule=(summary,sections,evidence,related)=>({summary,sections,evidence,related});
R.U44=rule('为当前会所独立活动填写报名人数、联系人、电话及备注，按每人费用计算总额。',[
 {title:'活动与报名信息',items:['必须登录且活动已发布、报名已开放、未截止、未开始并有剩余名额；跨会所链接不能进入报名。','人数须为正整数，不超过活动每单人数上限和当前剩余名额；电话须为有效11位手机号。']},
 {title:'核对与名额',items:['费用始终由后台每人费用乘人数计算，忽略外部传入金额；下一步只保存报名草稿，不占用名额。','同一账号已有待参加或未超时待支付报名时不得重复报名，可先到我的活动查看或取消。']}
],[{file:'v49-activity-booking.js',symbol:'function prepare'},{file:'v49-activity-mobile.js',symbol:'function booking'}],['U28','U45','U47','U39']);
R.U45=rule('核对独立活动的报名信息和按人数计算的金额，确认后生成报名记录。',[
 {title:'核对内容',items:['仅当前会所和本人有效报名草稿可进入确认，显示活动快照、人数、联系人、电话、备注和总额。','提交前须勾选同意报名须知；活动日期、地点或费用变化后旧核对信息失效，须返回重新确认。']},
 {title:'提交结果',items:['提交重新校验报名窗口、发布状态和剩余名额，防止旧页面继续报名；同一提交令牌不重复生成报名记录。','免费活动直接待参加；收费活动进入待支付，并保留所报人数名额15分钟，超时后自动不计占位。']}
],[{file:'v49-activity-booking.js',symbol:'function submit'},{file:'v49-activity-mobile.js',symbol:'function confirmation'}],['U44','U46','U47']);
R.U46=rule('查看本人活动报名的支付状态或到场凭证，并按规则取消报名。',[
 {title:'支付与凭证',items:['待支付记录在15分钟内可进行微信支付演示，当前原型不会发起真实扣款；下架、截止、超时或名额不足时拒绝付款。','待参加状态显示独立活动二维码及编号、活动时间地点和人数；二维码不包含报名人电话或姓名。']},
 {title:'取消与数据边界',items:['活动开始前可取消待支付或待参加报名，付费报名演示原路退款；取消和退款后释放名额，重复退款被拒绝。','凭证只允许本人在当前会所查看；本会所后台可查看报名记录并确认到场，下架不删除已有报名快照。']}
],[{file:'v49-activity-booking.js',symbol:'function pay'},{file:'v49-activity-booking.js',symbol:'function cancel'},{file:'v49-activity-mobile.js',symbol:'function pass'}],['U47','U28','A38','M22']);
R.U47=rule('按当前会所查看本人独立活动报名，进入支付、凭证或取消流程。',[
 {title:'本人报名列表',items:['活动记录按会所和登录账号隔离，游客须先登录，其他账号或其他会所报名不可见。','支持全部、待支付、待参加和已退款筛选，显示活动时间地点、人数和实际费用；无记录展示活动日历入口。']},
 {title:'状态与跳转',items:['未支付超过15分钟显示支付超时，名额自动释放；进入详情可重新报名。','点击记录进入活动支付与凭证页，已取消、退款或到场记录继续保留历史信息。']}
],[{file:'v49-activity-booking.js',symbol:'function ownRecords'},{file:'v49-activity-mobile.js',symbol:'function mine'}],['U12','U37','U46']);
for(const id of ['A39','M23'])R[id]=rule('按当前会所选择独立活动报名或关联服务预约，维护活动内容、排期和预约规则。',[
 {title:'独立活动报名',items:['独立活动无需关联服务，单独维护报名容量、每单人数上限、开始/截止时间及每人费用，零元为免费。','报名截止不得晚于活动开始，活动结束晚于开始且不跨日；草稿可继续完善，发布时校验所有必填字段。']},
 {title:'已报名保护与旧模式',items:['已有报名时锁定活动场次、地址、费用和预约模式；容量不能小于已占名额，图文仍可维护。','历史关联服务活动继续使用服务套餐时长、价格、权益与场地库存；预览不发布，图片读取失败保留原图。']}
],[{file:'v49-activity-admin.js',symbol:'function config'},{file:'v49-activity-booking.js',symbol:'function validate'},{file:'v48-activities.js',symbol:'function editorView'}],id==='A39'?['A38','U28','U44']:['M22','U28','U44']);
for(const id of ['A38','M22'])R[id]={...R[id],sections:[...R[id].sections,{title:'独立活动与报名记录',items:['独立活动显示剩余/总名额和每人费用，可查看本会所报名联系人、人数、金额和支付状态。','后台确认到场会更新报名状态；已取消、已退款或未支付记录不可确认到场。']}]};
R.A10?.sections.push({title:'活动日历组件',items:['组件库可添加活动日历，支持月历与活动清单、活动封面卡片两种样式，设置标题、数量、更多及自动/手选活动。','只读取当前会所已发布活动，允许复制、排序、隐藏和删除；草稿、预览与已发布首页共用同一渲染，发布前不改变线上快照。']});
R.U28?.sections.push({title:'独立活动报名',items:['独立活动展示每人费用、剩余名额、报名截止和完整介绍，开放时进入专属报名页，游客先登录后返回。','未开放、未开始报名、截止、约满、下架或活动开始后显示具体原因，保留历史关联服务活动的原预约流程。']});
})();
