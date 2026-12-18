/* 商品通用可见范围、销售有效期及活动类商品；复用商城库存、支付组和订单台账。 */
(()=>{'use strict';
const A=Club;if(A.v57Products)return;const M=A.v07,N=A.v09,B=M.B,MIN=60000;
const rows=v=>Array.isArray(v)?v:[],copy=v=>JSON.parse(JSON.stringify(v)),text=v=>String(v??'').trim();
const all=(project=A.S.project)=>A.S.v02.v03.merchantProducts[project]||[];
function stamp(value){const m=text(value).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);if(!m)return NaN;const [y,mo,d,h,mi]=m.slice(1).map(Number),date=new Date(Date.UTC(y,mo-1,d,h-8,mi)),local=new Date(date.getTime()+8*60*MIN);return local.getUTCFullYear()===y&&local.getUTCMonth()===mo-1&&local.getUTCDate()===d&&h<24&&mi<60?date.getTime():NaN;}
function local(now=Date.now()){return new Date(now+8*60*MIN).toISOString().slice(0,16);}
const today=now=>local(now).slice(0,10);
const plans=(project=A.S.project)=>M.plans(project).filter(p=>p.status==='已发布');
function saleState(p,now=Date.now()){
 if(p.validityMode==='range'){
  const start=stamp(p.validFrom),end=stamp(p.validUntil);
  if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end)return {code:'invalid',label:'有效期配置异常'};
  if(now>=end)return {code:'expired',label:'已过有效期 · 自动下架'};
  if(now<start)return {code:'future',label:'尚未到商品有效期'};
 }
 return p.status==='已上架'?{code:'on',label:'已上架'}:{code:'off',label:'商品已下架'};
}
function activePlanIds(actor={},now=Date.now()){
 if(actor.operator&&!actor.memberId||actor.identity&&!actor.identity.startsWith('m'))return [];
 const members=rows(A.S.v02?.members).filter(m=>A.v26MembershipScope?A.v26MembershipScope.belongs(m,A.S.project):m.project===A.S.project),day=today(now),valid=m=>!!m&&m.identity?.startsWith('m')&&m.enabled!==false&&!['冻结','停用','禁用','已失效','已过期','已注销','已停用'].includes(m.status)&&m.expiry&&m.expiry>=day&&(!m.joinDate||m.joinDate<=day);
 let candidates;if(actor.memberId)candidates=members.filter(m=>m.id===actor.memberId);else{
  if(A.S.guest||!A.S.identity?.startsWith('m'))return [];
  const phone=v=>text(v).replace(/[\s-]/g,'').replace(/^\+86/,''),account=phone(A.S.profile.phone);candidates=account?members.filter(m=>phone(m.phone)===account):[];
 }
 const published=new Set(plans().map(p=>p.id));return [...new Set(candidates.filter(valid).flatMap(m=>rows(m.planIds).filter(id=>{
  if(!published.has(id))return false;const h=A.v53Family?.owner(m);
  return !h||m.v53Family?.holderId!==h.id||valid(h)&&members.some(x=>x.id===h.id)&&rows(h.planIds).includes(id);
 })))];
}
function canView(p,actor={},now=Date.now()){
 if(!p||p.project&&p.project!==A.S.project)return false;
 if(p.visibility!=='members')return true;
 const ids=activePlanIds(actor,now);return rows(p.visibleCardIds).some(id=>ids.includes(id));
}
function assertSale(p,actor={},now=Date.now()){
 if(!p||p.project&&p.project!==A.S.project)throw Error('请选择本会所商品');
 const state=saleState(p,now);if(state.code!=='on')throw Error(state.label);
 if(!canView(p,actor,now))throw Error('该商品仅对所选有效会员卡持有人可见');return p;
}
const ordered=p=>A.S.orders.some(o=>o.project===A.S.project&&o.children?.some(l=>(l.productId||l.item)===p.id));
// 无多时段配置的历史商品保持原单场次；新配置必须显式选择场次。
function sessions(p){return rows(p.activity?.sessions).length?p.activity.sessions:[{id:'default',start:p.activity?.start,end:p.activity?.end}];}
function session(p,id){const list=sessions(p),key=text(id)||(!rows(p.activity?.sessions).length?'default':'');if(!key)throw Error('请选择活动时间段');const s=list.find(s=>s.id===key);if(!s)throw Error('活动时间段已失效，请重新选择');return s;}
function sessionRemaining(p,id,now=Date.now()){
 const s=session(p,id);if(!rows(p.activity?.sessions).length)return remaining(p,now);
 const paid=A.S.orders.filter(o=>o.project===(p.project||A.S.project)&&o.activitySnapshot?.productId===p.id&&o.activitySnapshot.sessionId===s.id&&o.paid&&!['已取消','已退款'].includes(o.status)).reduce((n,o)=>n+Number(o.activitySnapshot.people),0);
 const held=B.groups.filter(g=>g.project===(p.project||A.S.project)&&g.kind==='retail'&&g.status==='待支付'&&(!g.activityExpiresAt||g.activityExpiresAt>now)).flatMap(g=>g.lines).filter(l=>l.item===p.id&&l.sessionId===s.id).reduce((n,l)=>n+Number(l.qty),0);
 return Math.max(0,Math.min(Number(s.capacity)-paid-held,remaining(p,now)));
}
function sessionStatus(p,id,now=Date.now()){try{assertSale(p,{},now);const s=session(p,id),e=p.activity,available=sessionRemaining(p,s.id,now);if(now<stamp(e.bookingStart))return {ok:false,available,reason:'报名尚未开始'};if(now>=stamp(s.end))return {ok:false,available,reason:'活动已结束'};if(now>=stamp(s.start))return {ok:false,available,reason:'时段已开始'};if(now>=stamp(e.bookingEnd))return {ok:false,available,reason:'报名已截止'};return {ok:available>0,available,reason:available>0?'可预约':'时段已满'};}catch(error){return {ok:false,available:0,reason:error.message};}}
function validateFields(values={},previous={}){
 const v={...previous,...values},type=v.product_type||'physical';if(!['physical','activity'].includes(type))throw Error('请选择有效商品类型');
 const visibility=v.visibility||'all';if(!['all','members'].includes(visibility))throw Error('商品可见范围无效');
 let ids=typeof v.visibleCardIds==='string'?v.visibleCardIds.split(',').filter(Boolean):rows(v.visibleCardIds);
 if(values.v57VisibilityFields==='yes')ids=Object.keys(values).filter(k=>k.startsWith('visible-card-')&&values[k]==='yes').map(k=>k.slice(13));
 ids=[...new Set(ids)];if(visibility==='members'&&(!ids.length||ids.some(id=>!plans().some(p=>p.id===id))))throw Error(!ids.length?'会员可见时至少选择一种会员卡类型':'请选择本店已发布会员卡类型');
 const validityMode=v.validityMode||'permanent';if(!['permanent','range'].includes(validityMode))throw Error('商品有效期配置无效');
 if(validityMode==='range'&&(!Number.isFinite(stamp(v.validFrom))||!Number.isFinite(stamp(v.validUntil))||stamp(v.validFrom)>=stamp(v.validUntil)))throw Error('请填写有效商品有效期，结束时间须晚于开始时间');
 const result={product_type:type,visibility,visibleCardIds:visibility==='members'?ids:[],validityMode,validFrom:validityMode==='range'?v.validFrom:'',validUntil:validityMode==='range'?v.validUntil:''};
 if(previous.id&&ordered(previous)&&type!==(previous.product_type||'physical'))throw Error('商品已产生订单，不可变更商品类型');
 if(type==='activity'){
  if(v.skus&&v.skus.length!==1)throw Error('活动类商品仅支持一个标准名额规格');
  if(v.passService)throw Error('活动类商品不可关联次卡服务');
  const event={...(previous.activity||{}),...(values.activity||{})};for(const k of ['bookingStart','bookingEnd','start','end','address','maxPeople','redemptionMinutes','notice'])if(Object.hasOwn(values,'activity-'+k))event[k]=values['activity-'+k];
  if(Object.hasOwn(values,'activity-session-count')){const count=Number(values['activity-session-count']);if(!Number.isInteger(count)||count<1||count>20)throw Error('活动至少配置1个时间段，最多20个');event.sessions=Array.from({length:count},(_,i)=>({id:text(values['session-id-'+i]),start:values['session-start-'+i],end:values['session-end-'+i],capacity:Number(values['session-capacity-'+i])}));}
  if(Object.hasOwn(event,'sessions')){
   if(!Array.isArray(event.sessions)||!event.sessions.length||event.sessions.length>20)throw Error('活动至少配置1个时间段，最多20个');
   const ids=new Set();event.sessions=event.sessions.map(s=>{const id=text(s.id),start=stamp(s.start),end=stamp(s.end),capacity=Number(s.capacity);if(!id||ids.has(id))throw Error('活动时段编号不可为空或重复');ids.add(id);if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end||s.start.slice(0,10)!==s.end.slice(0,10))throw Error('活动时段须在同一天内，结束时间晚于开始时间');if(!Number.isInteger(capacity)||capacity<1||capacity>9999)throw Error('各时段名额须为1—9999的整数');return {id,start:s.start,end:s.end,capacity};}).sort((a,b)=>stamp(a.start)-stamp(b.start));
   if(event.sessions.some((s,i)=>i&&stamp(s.start)<stamp(event.sessions[i-1].end)))throw Error('活动时间段不可重叠');
   event.start=event.sessions[0].start;event.end=event.sessions[event.sessions.length-1].end;
  }
  const start=stamp(event.start),end=stamp(event.end),open=stamp(event.bookingStart),close=stamp(event.bookingEnd);
  if(![start,end,open,close].every(Number.isFinite)||open>=close||close>start||start>=end)throw Error('活动时间须满足报名开始＜报名截止≤活动开始＜活动结束');
  if(!text(event.address))throw Error('请填写活动地点');
  event.maxPeople=Number(event.maxPeople);event.redemptionMinutes=Number(event.redemptionMinutes);
  if(!Number.isInteger(event.maxPeople)||event.maxPeople<1||event.maxPeople>99)throw Error('活动每单人数须为1—99的整数');
  if(!Number.isInteger(event.redemptionMinutes)||event.redemptionMinutes<0||event.redemptionMinutes>10080)throw Error('活动核销提前量须为0—10080分钟');
  if(previous.id&&ordered(previous)&&['bookingStart','bookingEnd','start','end','address'].some(k=>event[k]!==previous.activity?.[k]))throw Error('活动已产生订单，场次时间与地点不可修改');
  if(previous.id&&ordered(previous)&&JSON.stringify(event.sessions||[])!==JSON.stringify(previous.activity?.sessions||[]))throw Error('活动已产生订单，时段及各时段名额不可修改，请新增活动商品');
  result.activity={...event,address:text(event.address),notice:text(event.notice)};result.fulfilment='store';result.passService='';result.unitName='人';
 }
 return result;
}
function sweep(now=Date.now()){
 let changed=false;for(const p of all())if(saleState(p,now).code==='expired'&&(p.status!=='已下架'||p.offReason!=='expired')){p.status='已下架';p.offReason='expired';p.autoOffAt=now;changed=true;}
 for(const g of B.groups)if(g.project===A.S.project&&g.activityExpiresAt&&g.status==='待支付'&&now>=g.activityExpiresAt){
  for(const id of g.orderIds){const o=A.S.orders.find(o=>o.id===id);if(o?.status==='待支付'){A.C.cancel(A.S,id);o.cancelReason='活动支付超时';}}
  g.status='已取消';g.activityExpired=true;changed=true;
 }
 if(changed)A.save();return changed;
}
function toggle(id,now=Date.now()){
 const p=all().find(p=>p.id===id);if(!p)throw Error('商品不存在');
 if(p.status!=='已上架'&&['expired','invalid'].includes(saleState({...p,status:'已上架'},now).code))throw Error('请先调整商品有效期后再上架');
 p.status=p.status==='已上架'?'已下架':'已上架';p.offReason='';A.save();return p;
}
function remaining(p,now=Date.now()){
 const stock=rows(p.skus).length?rows(p.skus).reduce((n,s)=>n+Number(s.stock||0),0):Number(p.stock||0);
 const held=B.groups.filter(g=>g.project===A.S.project&&g.kind==='retail'&&g.status==='待支付'&&(!g.activityExpiresAt||g.activityExpiresAt>now)).flatMap(g=>g.lines).filter(l=>l.item===p.id).reduce((n,l)=>n+Number(l.qty),0);return Math.max(0,stock-held);
}
const products=M.products;M.products=(project=A.S.project)=>{sweep();const owner=A.route?.startsWith('U');return products(project).filter(p=>saleState(p).code==='on'&&(!owner||canView(p)));};
const quote=M.quote;M.quote=d=>{
 if(d.kind!=='retail')return quote(d);sweep();const actor=d.operator?{operator:true,memberId:d.memberId||'',identity:d.identity||M.members().find(m=>m.id===d.memberId)?.identity||'na'}:{};
 if(rows(d.lines).some(l=>M.service(l.item)))throw Error('预约服务与实体商品不可混合提交，请单独预约');
 const ps=rows(d.lines).map(l=>assertSale(N.raw(l.item),actor)),events=ps.filter(p=>p.product_type==='activity');
 if(events.length){if(ps.length!==1||d.lines.length!==1)throw Error('活动类商品须单独下单，不可混单');if(d.deliveryMode==='shipping')throw Error('活动类商品不支持快递配送');
  const p=events[0],e=p.activity,n=Number(d.lines[0].qty);if(!e)throw Error('活动场次未配置');const s=session(p,d.lines[0].sessionId);if(Date.now()<stamp(e.bookingStart)||Date.now()>=stamp(e.bookingEnd)||Date.now()>=stamp(s.start))throw Error('不在活动时段报名时间内');
  if(!Number.isInteger(n)||n<1||n>e.maxPeople)throw Error('报名人数须为1—'+e.maxPeople+'人');if(n>sessionRemaining(p,s.id))throw Error('所选时段剩余名额不足');
 }
 return quote(d);
};
const submit=M.submit;M.submit=d=>{
 sweep();const p=rows(d.lines).map(l=>N.raw(l.item)).find(p=>p?.product_type==='activity');
 if(p&&!d.operator&&A.S.guest)throw Error('请先登录后报名');
 if(p&&!d.activityAgreed)throw Error('请先阅读并同意活动报名须知');
 if(p){if(!text(d.name)||!/^1[3-9]\d{9}$/.test(text(d.phone)))throw Error('请填写报名联系人及有效手机号');if(p.skus?.length!==1)throw Error('活动类商品仅支持一个标准名额规格');}
 const g=submit(d);if(p){g.activityExpiresAt=Date.now()+15*MIN;g.activityOrder=true;
  for(const id of g.orderIds){const o=A.S.orders.find(o=>o.id===id),people=Number(d.lines[0].qty),s=session(p,d.lines[0].sessionId);o.activitySnapshot={...copy(p.activity),start:s.start,end:s.end,sessionId:s.id,productId:p.id,people,title:p.name};delete o.activitySnapshot.sessions;
   Object.assign(o,{orderType:'活动订单',people,attendees:people,totalVisitors:people,date:s.start.slice(0,10),time:s.start.slice(11),end:s.end.slice(11),user:text(d.name),phone:text(d.phone)});
  }
 }A.save();return g;
};
function assertPayment(g){
 sweep();if(g?.activityExpired)throw Error('活动订单支付已超时，请重新报名');
 if(g?.kind==='retail'){const actor=g.operator?{operator:true,memberId:g.memberId,identity:g.checkoutSnapshot?.identity||M.members().find(m=>m.id===g.memberId)?.identity||'na'}:{};for(const l of g.lines){const p=assertSale(N.raw(l.item),actor);if(p.product_type==='activity'&&Date.now()>=stamp(session(p,l.sessionId).start))throw Error('活动已开始，订单不可继续支付');}}
}
const pay=M.pay;M.pay=(id,channel)=>{assertPayment(B.groups.find(g=>g.id===id&&g.project===A.S.project));return pay(id,channel);};
// 历史订单按钮和钱包保留旧支付实现的引用，最终入口同样检查销售规则。
const corePay=A.C.pay;A.C.pay=(state,id,...args)=>{const o=state.orders.find(o=>o.id===id),g=state===A.S&&B.groups.find(g=>g.orderIds.includes(id));if(g){if(g.project!==A.S.project)throw Error('请在订单所属会所付款');M.pay(g.id,'online');return o;}return corePay(state,id,...args);};
if(A.v19Wallet){const walletPay=A.v19Wallet.pay;A.v19Wallet.pay=id=>{assertPayment(B.groups.find(g=>g.id===id&&g.project===A.S.project));return walletPay(id);};}

let verifyContext=null;const verify=A.C.verify;
A.C.verify=(state,code,project,merchant)=>{
 const o=state.orders.find(o=>o.code===text(code));if(o?.activitySnapshot){const c=verifyContext;
  if(!c||c.code!==o.code)throw Error('请先核对活动订单并确认整单人数');
  const e=o.activitySnapshot;if(c.people!==e.people)throw Error('现场人数须与整单报名人数一致');
  if(c.now<stamp(e.start)-e.redemptionMinutes*MIN||c.now>stamp(e.end))throw Error('当前不在活动核销时间内');
 }return verify(state,code,project,merchant);
};
function redeem(code,people,now=Date.now()){
 const o=A.S.orders.find(o=>o.code===text(code)&&o.project===A.S.project);if(!o?.activitySnapshot)throw Error('未找到本会所活动订单');
 verifyContext={code:text(code),people:Number(people),now};try{return A.C.verify(A.S,code,A.S.project,'shop-'+A.S.project);}finally{verifyContext=null;}
}
const cancel=A.C.cancel;A.C.cancel=(s,id)=>{const o=s.orders.find(o=>o.id===id);if(o?.activitySnapshot&&o.paid&&Date.now()>=stamp(o.activitySnapshot.start))throw Error('活动已开始，不可取消');return cancel(s,id);};
function checkRefund(s,id,amount){const o=s.orders.find(o=>o.id===id);if(!o?.activitySnapshot)return;
 if(o.status==='已完成'||o.verifiedAt)throw Error('活动订单已核销，不可退款');
 if(Date.now()>=stamp(o.activitySnapshot.start))throw Error('活动已开始，不支持退款');
 if(Number(amount)!==o.amount-(o.refunded||0))throw Error('活动订单仅支持整单退款');
}
for(const key of ['refund','requestRefund']){const prior=A.C[key];A.C[key]=(s,id,amount,...args)=>{checkRefund(s,id,amount);return prior(s,id,amount,...args);};}
const resolveRefund=A.C.resolveRefund;A.C.resolveRefund=(s,id,result)=>{const o=s.orders.find(o=>o.id===id);if(result==='成功')checkRefund(s,id,o?.refundPending?.amount);return resolveRefund(s,id,result);};
function calendarRows(project=A.S.project,published=true){
 return all(project).filter(p=>p.product_type==='activity'&&p.activity&&(!published||saleState(p).code==='on')&&(!A.route?.startsWith('U')||canView(p))).flatMap(p=>sessions(p).map(s=>({...p,calendarSessionId:s.id,activity:{...p.activity,start:s.start,end:s.end},v57Product:true,summary:p.intro||'',eventDate:s.start.slice(0,10),eventTime:s.start.slice(11),eventEnd:s.end.slice(11),address:p.activity.address})));
}
function activityStatus(p){const choices=p.calendarSessionId?[p.calendarSessionId]:sessions(p).map(s=>s.id),states=choices.map(id=>sessionStatus(p,id)),open=states.filter(s=>s.ok);if(open.length)return {ok:true,available:Math.min(remaining(p),open.reduce((n,s)=>n+s.available,0)),reason:'可报名'};return states[0]||{ok:false,reason:'暂无可报名时段'};}
A.v57Products={activePlanIds,all,plans,stamp,local,saleState,canView,assertSale,validateFields,sweep,toggle,remaining,ordered,redeem,calendarRows,activityStatus,sessions,session,sessionRemaining,sessionStatus};
document.addEventListener('club:before-render',()=>sweep());
// 定时只推进本地原型状态；列表、详情、下单和付款入口仍实时校验。
if(typeof window.setInterval==='function')window.setInterval(()=>{if(sweep())A.render();},30000);
})();
