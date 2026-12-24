/* 业主活动商品报名草稿与记录；实际名额、订单、付款和核销复用原商城。 */
(()=>{'use strict';
const A=Club,P=A.v57Products,M=A.v07,N=A.v09,B=M.B;if(!P||A.v58OwnerActivities)return;
const text=v=>String(v??'').trim(),copy=v=>JSON.parse(JSON.stringify(v));
const account=()=>A.S.guest?'':N.me()?.id||text(A.S.profile.phone);
function owns(o){return !!o?.activitySnapshot&&o.project===A.S.project&&!A.S.guest&&(A.membershipBenefits?.ownsOrder(o)||!!o.memberId&&o.memberId===N.me()?.id||!o.memberId&&!!text(A.S.profile.phone)&&o.phone===text(A.S.profile.phone));}
function product(id){const p=N.raw(id);if(p?.product_type!=='activity')throw Error('活动不存在，请返回日历重新选择');P.assertSale(p);return p;}
function quote(p,people,sessionId,couponId=''){return M.quote({kind:'retail',lines:[{item:p.id,skuId:p.skus[0].id,qty:Number(people),sessionId}],memberId:N.me()?.id||'',identity:A.S.identity,coupons:couponId?[couponId]:[],operator:false});}
function draft(id){const d=B.v58ActivityDraft;if(d&&d.project===A.S.project&&d.account===account()&&d.id===id)return copy(d);const p=product(id);return {id:p.id,project:A.S.project,account:account(),sessionId:p.activity.sessions?.length?'':'default',people:1,name:N.me()?.name||A.S.profile.nickname||'',phone:N.me()?.phone||A.S.profile.phone||'',remark:'',couponId:''};}
function update(values){if(A.S.guest)throw Error('请先登录后报名');const d=draft(values.id);for(const key of ['sessionId','people','name','phone','remark','couponId'])if(Object.hasOwn(values,key)){if(String(d[key])!==String(values[key])){delete d.token;delete d.total;delete d.unitPrice;}d[key]=values[key];}B.v58ActivityDraft=d;A.save();return d;}
const fingerprint=p=>JSON.stringify([p.id,p.name,p.activity,p.skus[0].id]);
function prepare(values){
 if(A.S.guest||!account())throw Error('请先登录后报名');const d=update(values),p=product(d.id),people=Number(d.people),name=text(d.name),phone=text(d.phone),remark=text(d.remark);
 if(!name||name.length>30)throw Error('请填写30字以内的报名联系人');if(!/^1[3-9]\d{9}$/.test(phone))throw Error('请填写有效的11位手机号');if(remark.length>500)throw Error('备注最多500字');
 const s=P.session(p,d.sessionId),q=quote(p,people,s.id,d.couponId);Object.assign(d,{sessionId:s.id,people,name,phone,remark,total:q.total,unitPrice:q.lines[0].price,fingerprint:fingerprint(p),token:A.C.uid('ENROLL')});B.v58ActivityDraft=d;A.save();return copy(d);
}
function confirmed(){const d=B.v58ActivityDraft;if(A.S.guest||!d?.token||d.project!==A.S.project||d.account!==account())throw Error('报名信息已失效，请重新填写');const p=product(d.id),q=quote(p,d.people,d.sessionId,d.couponId);return {draft:copy(d),product:p,quote:q,changed:q.total!==d.total||q.lines[0].price!==d.unitPrice,detailsChanged:fingerprint(p)!==d.fingerprint};}
function order(id){P.sweep();const direct=A.S.orders.find(o=>o.id===id),g=B.groups.find(g=>g.id===id&&g.project===A.S.project),o=direct||A.S.orders.find(o=>o.id===g?.orderIds[0]);if(!owns(o))throw Error('活动订单不存在或不属于本人');return o;}
function submit(values){
 if(!text(values.token))throw Error('报名信息已失效，请重新确认');const previous=B.groups.find(g=>g.project===A.S.project&&g.v58EnrollmentToken===values.token);if(previous){order(previous.id);return previous;}
 const c=confirmed(),d=c.draft;if(values.token!==d.token)throw Error('报名信息已失效，请重新确认');if(values.agreed!=='yes')throw Error('请阅读并同意活动报名须知');if(c.changed)throw Error('活动价格已变化，请返回报名信息重新确认');if(c.detailsChanged)throw Error('活动信息或场次已变化，请返回报名信息重新确认');
 const g=M.submit({kind:'retail',lines:[{item:d.id,skuId:c.product.skus[0].id,qty:d.people,sessionId:d.sessionId}],memberId:N.me()?.id||'',identity:A.S.identity,coupons:d.couponId?[d.couponId]:[],operator:false,name:d.name,phone:d.phone,remark:d.remark,activityAgreed:true});
 g.v58EnrollmentToken=d.token;B.v58ActivityDraft=null;B.lastGroup=g.id;A.save();return g;
}
function state(o){if(o.refundPending)return {key:'refund',label:'退款处理中'};if(o.status==='待支付')return {key:'pending',label:'待支付'};if(o.status==='已完成'||o.verifiedAt)return {key:'done',label:'已核销'};if(['已取消','已退款'].includes(o.status))return {key:'closed',label:o.status};if(o.paid&&Date.now()>P.stamp(o.activitySnapshot.end))return {key:'done',label:'活动已结束'};return {key:'upcoming',label:'待参加'};}
function mine(){P.sweep();return A.S.orders.filter(owns).slice().reverse();}
function cancel(id){const o=order(id);if(!['待支付','待履约'].includes(o.status)||o.refundPending)throw Error('当前报名不可取消');if(o.paid&&o.amount>0)throw Error('已支付报名请申请退款');A.C.cancel(A.S,o.id);A.save();return o;}
function requestRefund(id,reason){const o=order(id);if(!text(reason)||text(reason).length>200)throw Error('请填写200字以内的退款原因');if(o.refundPending||o.status!=='待履约'||!o.paid||o.amount<=0)throw Error('当前报名不可申请退款');A.C.requestRefund(A.S,o.id,o.amount-(o.refunded||0),text(reason));A.save();return o;}
function calendarKind(){const kind=A.params.get('kind');if(kind==='all'||kind==='products')return kind;const month=A.v14Experience.monthInfo(A.params.get('month')).month;const day=A.params.get('day');return P.calendarRows().some(p=>!p.v60EntryDemo&&p.eventDate.startsWith(month)&&(!day||p.eventDate===day))?'products':'all';}
function calendarIncludes(a){return calendarKind()==='all'||!!a.v57Product;}
A.v58OwnerActivities={calendarKind,calendarIncludes,account,owns,product,quote,draft,update,prepare,confirmed,submit,order,mine,state,cancel,requestRefund};
})();
