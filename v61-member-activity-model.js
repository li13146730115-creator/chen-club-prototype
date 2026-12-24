/* 会员活动：收费仅限本人；免费且允许携带时，全部参加人员占用原场次库存。 */
(()=>{'use strict';
const A=Club,P=A.v57Products,M=A.v07,N=A.v09,F=A.v58OwnerActivities,B=M.B;
const text=v=>String(v??'').trim(),copy=v=>JSON.parse(JSON.stringify(v)),is=p=>p?.product_type==='activity'&&p.activity?.memberActivity===true;
function categories(){return A.S.categories.filter(c=>c.project===A.S.project&&c.status==='启用'&&c.shares?.length&&c.shares.every(x=>A.S.suppliers.some(s=>s.id===x.id&&s.project===A.S.project&&s.status==='启用')));}
function category(id){const c=categories().find(c=>c.id===id);if(!c)throw Error('请选择当前会所有效分账分类');A.C.validateShares(c.shares);return c;}
function member(actor={}){if(!actor.operator&&A.S.guest)throw Error('请先登录会员账号后报名');const m=actor.operator?M.members().find(m=>m.id===actor.memberId):N.me();if(!m||!actor.operator&&!A.S.identity?.startsWith('m')||!m.identity?.startsWith('m')||m.enabled===false||['冻结','停用','禁用','已失效','已过期','已注销','已停用'].includes(m.status)||!m.expiry||m.expiry<P.local().slice(0,10)||m.joinDate&&m.joinDate>P.local().slice(0,10))throw Error('该活动仅限当前会所有效会员报名');return m;}
const canBring=p=>is(p)&&!p.activity.feeEnabled&&!!p.activity.allowCompanions;
function validatePeople(p,n){if(p.activity.feeEnabled&&Number(n)!==1)throw Error('收费活动仅限报名本人，不允许携带人员');const c=Number(n)-1,e=p.activity;if(!Number.isInteger(c)||c<0||c>98)throw Error('携带人数须为0—98的整数');if(c&&!e.allowCompanions)throw Error('本活动不允许携带人员');if(c>Number(e.allowCompanions?e.maxCompanions:0))throw Error('携带人数超过本活动上限');return c;}
const validate=P.validateFields;P.validateFields=(values={},previous={})=>{
 if(previous.activity?.memberActivity&&values.activity?.memberActivity===false)throw Error('会员活动规则不可移除，请新建其他活动');
 if(A.v62Activities?.is({...previous,...values,activity:{...previous.activity,...values.activity}}))return A.v62Activities.validate(values,previous,validate);
 const e={...previous.activity,...values.activity};if(!(e.memberActivity===true||values['activity-memberActivity']==='yes'))return validate(values,previous);
 for(const [key,name]of [['allowCompanions','allowCompanions'],['feeEnabled','feeEnabled'],['showRemaining','showRemaining']])if(Object.hasOwn(values,name))e[key]=values[name]==='yes';
 for(const key of ['maxCompanions','splitCategory','memberScope','phone'])if(Object.hasOwn(values,key))e[key]=values[key];
 e.memberActivity=true;e.allowCompanions=!!e.allowCompanions;e.feeEnabled=!!e.feeEnabled;e.showRemaining=e.showRemaining!==false;e.maxCompanions=e.allowCompanions?Number(e.maxCompanions):0;
 if(e.feeEnabled&&e.allowCompanions)throw Error('收费活动不可设置携带人员');
 if(!Number.isInteger(e.maxCompanions)||e.maxCompanions<0||e.maxCompanions>98||e.allowCompanions&&!e.maxCompanions)throw Error('最多携带人数须为1—98的整数');
 if(!['all','cards'].includes(e.memberScope||'all'))throw Error('请选择有效会员报名范围');e.memberScope||='all';
 if(e.memberScope==='cards'&&(values.visibility||previous.visibility)!=='members')throw Error('指定会员卡活动须配置会员卡类型');
 if(e.feeEnabled){category(e.splitCategory);const price=Number(values['price-0']??values.skus?.[0]?.price??previous.skus?.[0]?.price);if(!Number.isFinite(price)||price<=0||price>999999||Math.abs(price*100-Math.round(price*100))>0.00001)throw Error('收费活动本人价格须大于0，最多两位小数');}else e.splitCategory='';
 const priorPolicy=previous.activity?.feeEnabled?{...previous.activity,allowCompanions:false,maxCompanions:0}:previous.activity;
 if(previous.id&&P.ordered(previous)&&['allowCompanions','maxCompanions','feeEnabled','splitCategory','memberScope'].some(k=>e[k]!==priorPolicy?.[k]))throw Error('活动已有订单，收费与携带规则不可修改');
 if(previous.id&&P.ordered(previous)&&Object.hasOwn(values,'price-0')&&Number(values['price-0'])!==Number(previous.skus[0].price))throw Error('活动已有订单，本人价格不可修改');
 if(previous.id&&P.ordered(previous)&&['visibility','visibleCardIds'].some(k=>Object.hasOwn(values,k)&&JSON.stringify(values[k])!==JSON.stringify(previous[k])))throw Error('活动已有订单，可报名会员卡类型不可修改');
 e.maxPeople=1+e.maxCompanions;e.redemptionMinutes=0;
 const result=validate({...values,activity:e},previous);result.activity={...result.activity,...Object.fromEntries(['memberActivity','allowCompanions','maxCompanions','feeEnabled','splitCategory','memberScope','showRemaining','phone'].map(k=>[k,e[k]]))};return result;
};
const toggle=P.toggle;P.toggle=(id,...args)=>{const p=N.raw(id);if(is(p)&&p.status==='草稿')throw Error('请在活动编辑页补全完整信息并立即发布');if(is(p)&&p.status!=='已上架'){if(!p.image||!text(p.detail?.replace(/<[^>]*>/g,''))||!text(p.activity.notice))throw Error('请先补全活动海报、详情和报名须知后发布');P.validateFields(p);}return toggle(id,...args);};
const quote=M.quote;M.quote=d=>{
 const p=d.kind==='retail'&&d.lines?.length===1?N.raw(d.lines[0].item):null;if(!is(p))return quote(d);
 const revised=A.v62Activities?.is(p),offer=revised?A.v62Activities.offer(p,d):null;if(!revised)member(d);validatePeople(p,d.lines[0].qty);if(d.coupons?.length&&!A.v63ActivityCoupons)throw Error('会员活动按本人适用价格收费，不叠加卡券');if(p.activity.feeEnabled)category(p.activity.splitCategory);
 const q=quote({...d,coupons:[]}),l=q.lines[0],unit=revised?offer.amount:p.activity.feeEnabled?l.price:0;l.priceSource=offer?.source||'';l.price=unit;l.gross=unit;l.discount=0;l.companions=Number(l.qty)-1;l.memberCount=1;l.chargedQuantity=1;l.couponUses=[];Object.assign(q,{gross:unit,total:unit,discount:0,used:[]});return A.v63ActivityCoupons?A.v63ActivityCoupons.apply(q,d,p):q;
};
const submit=M.submit;M.submit=d=>{
 const p=d.kind==='retail'&&d.lines?.length===1?N.raw(d.lines[0].item):null;
 if(is(p)){if(A.v62Activities?.is(p))A.v62Activities.authorize(p,d);else member(d);validatePeople(p,d.lines[0].qty);if(p.activity.feeEnabled)category(p.activity.splitCategory);}
 const g=submit(d);if(is(p)){const cat=p.activity.feeEnabled?copy(category(p.activity.splitCategory)):null;for(const id of g.orderIds){const o=A.S.orders.find(o=>o.id===id);Object.assign(o.activitySnapshot,{memberCount:1,companions:Number(d.lines[0].qty)-1,memberActivity:true,allowCompanions:canBring(p),maxCompanions:canBring(p)?Number(p.activity.maxCompanions):0,maxPeople:canBring(p)?1+Number(p.activity.maxCompanions):1});o.splitCategorySnapshot=cat;o.parts=o.amount&&cat?A.C.split(o.amount-(o.platformFee||0),cat.shares):[];if(o.platformFee&&o.amount)o.parts.push({id:'platform-fee',name:'平台手续费',ratio:o.feeBasisPoints/100,amount:o.platformFee});o.category=cat?.name||'';o.mallStatus='活动报名';}g.memberActivity=true;if(A.v62Activities?.is(p)){const offer=A.v62Activities.offer(p,d);g.activityAccountPhone=offer.phone;g.activityIdentity={member:offer.member,planId:offer.planId,source:offer.source};for(const id of g.orderIds){const o=A.S.orders.find(o=>o.id===id);Object.assign(o.activitySnapshot,{primaryCount:1,memberCount:offer.member?1:0,priceSource:offer.source});}}A.save();}return g;
};
function checkPayment(id){const g=B.groups.find(g=>g.id===id&&g.project===A.S.project);if(g?.memberActivity&&!A.v62Activities?.payment(g))member({operator:true,memberId:g.memberId});}
const pay=M.pay;M.pay=(id,...args)=>{checkPayment(id);return pay(id,...args);};
if(A.v19Wallet){const wallet=A.v19Wallet.pay;A.v19Wallet.pay=(id,...args)=>{checkPayment(id);return wallet(id,...args);};}
const draft=F.draft;F.draft=id=>{const d=draft(id),p=N.raw(id);return is(p)?{...d,...(canBring(p)?{companions:d.companions??Math.max(0,Number(d.people)-1)}:{companions:0,people:1})}:d;};
const update=F.update;F.update=values=>{const p=N.raw(values.id);if(!is(p))return update(values);const old=F.draft(p.id),n=Number(values.companions??(values.people!==undefined?Number(values.people)-1:old.companions));const d=update({...values,people:n+1});d.companions=n;B.v58ActivityDraft=d;A.save();return d;};
const prepare=F.prepare;F.prepare=values=>{const p=N.raw(values.id);if(!is(p))return prepare(values);if(A.v62Activities?.is(p))A.v62Activities.authorize(p);else member();const d=F.update(values);validatePeople(p,d.people);return prepare({...values,people:d.people});};
const state=F.state;F.state=o=>{if(!o?.activitySnapshot?.memberActivity)return state(o);if(o.refundPending)return {key:'refund',label:'退款处理中'};if(o.status==='待支付')return {key:'pending',label:'待支付'};if(['已取消','已退款'].includes(o.status))return {key:'closed',label:o.status};if(Date.now()>=P.stamp(o.activitySnapshot.end))return {key:'done',label:'活动已结束'};return {key:'upcoming',label:'待参加'};};
const verify=A.C.verify;A.C.verify=(s,code,...args)=>{if(s.orders.some(o=>o.code===code&&o.activitySnapshot?.memberActivity))throw Error('会员活动无需签到，请在我的活动查看报名');return verify(s,code,...args);};
function totals(p){const orders=A.S.orders.filter(o=>o.project===A.S.project&&o.activitySnapshot?.productId===p.id),confirmed=orders.filter(o=>o.paid&&!['已取消','已退款'].includes(o.status)),held=orders.filter(o=>o.status==='待支付');return {members:confirmed.length,companions:confirmed.reduce((n,o)=>n+Number(o.activitySnapshot.companions||0),0),people:confirmed.reduce((n,o)=>n+Number(o.people),0),held:held.reduce((n,o)=>n+Number(o.people),0)};}
A.v61Activities={is,canBring,categories,category,member,validatePeople,totals,price:p=>A.v62Activities?.is(p)?A.v62Activities.offer(p).amount:p.activity.feeEnabled?N.sku(p).amount:0};
})();
