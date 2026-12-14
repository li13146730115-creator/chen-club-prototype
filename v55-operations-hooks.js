/* 在成功的业务变更后生成本地提醒/打印任务；读页面不会回溯出单。 */
(()=>{'use strict';const A=Club,O=A.v55Operations;if(!O)return;let depth=0,before=null;const failures=[];
function normalize(o,activity=false){
 const service=A.services.find(s=>s.id===o.service&&s.project===o.project),firstProduct=(A.S.v02?.v03?.merchantProducts?.[o.project]||[]).find(p=>p.id===(o.children?.[0]?.productId||o.children?.[0]?.item)),event=o.activitySnapshot,kind=activity||event?'activity':o.cardOrder||o.passOrder||firstProduct?.passService?'pass':o.children?'retail':'booking',memberId=activity?(String(o.owner||'').startsWith(o.project+':')?String(o.owner).slice(o.project.length+1):''):o.memberId||'',known=(A.S.v02?.members||[]).some(m=>m.id===memberId),cancelled=['已取消','已退款','已关闭'].includes(o.status),completed=['已完成','已参加'].includes(o.status),confirmed=activity?o.paid===true&&['待参加','已参加'].includes(o.status):o.paid===true&&!['待支付','待报价','待审核','已取消','已退款','已关闭'].includes(o.status);
 return {id:o.id,project:o.project,kind,productId:activity?o.activityId:service?.id||o.children?.[0]?.productId||o.children?.[0]?.item||o.service,title:o.title||service?.name||'会所订单',date:o.date,time:o.time,end:o.end,startsAt:event?Date.parse(event.start+':00+08:00'):kind==='booking'||activity?Date.parse(o.date+'T'+o.time+':00+08:00'):null,memberId:known?memberId:'',owner:activity?o.owner||'':known?o.project+':'+memberId:'',name:o.user||o.name||'',phone:o.phone||'',people:o.people||1,amount:activity?o.total:o.amount,confirmed,cancelled,completed,status:o.status,reminderEligible:service?A.offer(service,o.identity||A.S.identity).arrival!==true:true,resource:kind==='retail'||kind==='pass'?'':o.resource||'',table:o.orderScene?.table||'',lines:(o.children?.length?o.children:[{name:o.title||service?.name,skuLabel:o.skuLabel||o.variant,qty:1,amount:o.amount}]).map(l=>({productId:l.productId||l.item||service?.id,name:l.name||o.title,skuLabel:l.skuLabel||l.spec||l.variant||'默认规格',qty:l.qty||1,unitPrice:l.unitPrice??l.price??null,amount:l.amount??l.gross??null,passService:l.passService||''})),remark:o.remark||'',source:activity?'activity':'order'};
}
function current(){return [...A.S.orders.map(o=>normalize(o)),...(A.S.v49Activities?.reservations||[]).map(o=>normalize(o,true))].filter(o=>o.project===A.S.project&&o.id);}
const signature=o=>JSON.stringify(o);
function finish(prior){let updated=false;for(const item of current()){const old=prior.get(item.id);if(old&&signature(old)===signature(item))continue;if(!item.confirmed&&!item.cancelled&&!item.completed)continue;try{
 const recorded=O.listInstances(item.project).some(x=>x.id===item.id);if(old?.confirmed&&!recorded)O.reconcile(old,{baseline:true});const result=O.reconcile(item);if(result.instance)updated=true;
 }catch(error){failures.unshift({id:A.C.uid('OPS-ERROR'),project:item.project,instanceId:item.id,title:item.title,message:error.message,time:Date.now()});failures.splice(30);}}return updated;
}
function wrap(owner,key){const previous=owner?.[key];if(typeof previous!=='function'||previous.v55Wrapped)return;function run(...args){const outer=depth===0;if(outer)before={project:A.S.project,items:new Map(current().map(o=>[o.id,o]))};depth++;let ok=false;try{const result=previous.apply(this,args);ok=true;return result;}finally{depth--;if(outer){const prior=before;before=null;if(ok&&prior.project===A.S.project&&finish(prior.items))A.render();}}}run.v55Wrapped=true;owner[key]=run;}
for(const key of ['book','pay','verify','cancel','reschedule','refund','resolveRefund'])wrap(A.C,key);
for(const key of ['submit','pay'])wrap(A.v07,key);
for(const key of ['submit','pay','cancel','checkin'])wrap(A.activityBooking,key);
for(const key of Object.keys(A.actions))wrap(A.actions,key);
for(const key of Object.keys(A.forms))wrap(A.forms,key);
A.v55OperationsHooks={normalize,errors:()=>failures.filter(e=>e.project===A.S.project).map(e=>({...e})),wrap};
})();
