/* 活动券适用范围与本人价格抵扣；扣券、保留及退券复用共享交易。 */
(()=>{'use strict';
const A=Club,M=A.v07,N=A.v09,T=A.v10,P=A.v57Products,V=A.v61Activities,F=A.v58OwnerActivities,B=M.B;
const copy=x=>JSON.parse(JSON.stringify(x)),is=p=>p?.product_type==='activity'&&!!p.activity,activity=c=>c?.scopeType==='activity';
const paid=p=>V.is(p)?!!p.activity.feeEnabled:p.activity?.feeEnabled!==undefined?!!p.activity.feeEnabled:Number(p.skus?.[0]?.price??p.price)>0;
const basePrice=p=>V.is(p)?V.price(p):N.sku(p).amount;
const catalog=()=>P.all().filter(p=>p.project===A.S.project&&is(p)&&paid(p));
function ids(value){try{const xs=typeof value==='string'?JSON.parse(value):value||[];if(!Array.isArray(xs)||xs.some(x=>typeof x!=='string'))throw Error();return [...new Set(xs)];}catch{throw Error('活动范围数据无效，请重新选择活动');}}
function validateScope(values,f={}){
 if(!activity(values))return {activityScope:'all',activityIds:[]};
 const scope=values.activityScope||'all';if(!['all','items'].includes(scope))throw Error('请选择有效活动范围');
 const selected=scope==='all'?[]:f.activitySelection==='1'?Object.keys(f).filter(k=>k.startsWith('activityId-')&&f[k]).map(k=>k.slice(11)):ids(values.activityIds);
 if(scope==='items'&&(!selected.length||selected.some(id=>!catalog().some(p=>p.id===id))))throw Error('请选择本店有效收费活动');
 const validMoney=v=>/^\d+(?:\.\d{1,2})?$/.test(String(v))&&Number(v)>=0&&Number(v)<=999999;
 if(values.couponType!=='兑换券'&&(!validMoney(values.minimum||0)||values.couponType==='代金券'&&!validMoney(values.value)))throw Error('活动券金额须为0—999999且最多两位小数');
 return {activityScope:scope,activityIds:selected};
}
function scopeLabel(c){return c.activityScope==='items'?'指定活动：'+(c.activityIds||[]).map(id=>P.all().find(p=>p.id===id)?.name||id).join('、'):'活动 · 本店全部收费活动';}
const previousMatches=T.matches;T.matches=(c,l)=>{
 const p=N.raw(l.item);if(activity(c))return !!p&&is(p)&&p.project===(c.project||A.S.project)&&paid(p)&&['all','items'].includes(c.activityScope||'all')&&(c.activityScope!=='items'||(c.activityIds||[]).includes(p.id));
 if(is(p))return false;return previousMatches(c,l);
};
const held=(id,memberId,excludeGroup='')=>B.groups.filter(g=>g.project===A.S.project&&g.memberId===memberId&&g.status==='待支付'&&g.id!==excludeGroup).flatMap(g=>g.used||[]).filter(u=>u.id===id).reduce((n,u)=>n+u.quantity,0);
function discount(c,gross){
 if(!Number.isSafeInteger(gross)||gross<=0)throw Error('免费活动或本人适用价为0，无需使用活动券');
 if(gross<Math.round(Number(c.minimum||0)*100))throw Error('未达到所选活动券使用门槛');
 const n=c.couponType==='兑换券'?gross:c.couponType==='代金券'?Math.min(gross,Math.round(Number(c.value)*100)):c.couponType==='折扣券'?Math.round(gross*(1-Number(c.value)/10)):NaN;
 if(!Number.isSafeInteger(n)||n<=0||n>gross)throw Error('活动券面值或折扣无效');return n;
}
function snapshot(c,amount){return {id:c.id,name:c.alias||c.name,couponType:c.couponType,value:Number(c.value||0),minimum:Number(c.minimum||0),scopeType:'activity',activityScope:c.activityScope||'all',activityIds:[...(c.activityIds||[])],discount:amount};}
function apply(q,d,p,excludeGroup=''){
 const selected=d.coupons||[];if(!Array.isArray(selected)||selected.length>1)throw Error('活动报名每单限用一张活动券');if(!selected.length)return q;
 if(!paid(p)||!q.gross)throw Error('免费活动或本人适用价为0，无需使用活动券');
 if(!d.operator&&d.memberId!==N.me()?.id)throw Error('活动券不属于当前报名账号');
 const c=M.coupons(d.memberId,q.lines).find(c=>c.id===selected[0]&&activity(c));if(!c)throw Error('活动券已失效或不适用，请重新选择');
 if(c.remaining-held(c.id,d.memberId,excludeGroup)<1)throw Error('活动券已被其他待支付订单占用');
 const amount=discount(c,V.is(p)?q.gross:q.lines[0].price),used=[{id:c.id,quantity:1}];Object.assign(q,{discount:amount,total:q.gross-amount,used,activityCoupon:snapshot(c,amount)});Object.assign(q.lines[0],{discount:amount,couponUses:copy(used)});return q;
}
function choices(p,sessionId,people=1){
 if(!is(p)||!paid(p)||A.S.guest)return [];P.sweep();const gross=basePrice(p);if(!gross)return [];
 const m=N.me(),line={item:p.id,skuId:p.skus[0].id,qty:1,sessionId};return M.coupons(m?.id,[line]).filter(c=>activity(c)&&c.remaining-held(c.id,m?.id)>0).flatMap(c=>{try{return [{...c,saving:discount(c,gross)}];}catch{return [];}}).sort((a,b)=>b.saving-a.saving);
}
function checkPayment(g){
 const p=N.raw(g?.lines?.[0]?.item);if(!is(p)||!g.activityCoupon)return;
 if(!V.is(p)){const member=M.members().find(m=>m.id===g.memberId),unit=N.sku(p,g.lines[0].skuId,g.memberId,g.checkoutSnapshot?.identity||member?.identity||'na').amount;if(unit*Number(g.lines[0].qty)!==g.gross)throw Error('当前身份或活动价格已变化，请取消后重新报名');}
 const q=apply({gross:g.gross,lines:copy(g.lines)}, {memberId:g.memberId,operator:true,coupons:[g.activityCoupon.id]},p,g.id);
 if(q.total!==g.total||JSON.stringify(q.activityCoupon)!==JSON.stringify(g.activityCoupon))throw Error('活动券抵扣条件已变化，请取消后重新报名');
}
const quote=M.quote;M.quote=d=>{const p=d.kind==='retail'&&d.lines?.length===1?N.raw(d.lines[0].item):null;if(!is(p)||V.is(p))return quote(d);return apply(quote({...d,coupons:[]}),d,p);};
const submit=M.submit;M.submit=d=>{const g=submit(d);if(g.activityCoupon)for(const id of g.orderIds){const o=A.S.orders.find(o=>o.id===id);o.activityCoupon=copy(g.activityCoupon);o.activityGross=g.gross;o.activityDiscount=g.discount;}if(g.activityCoupon)A.save();return g;};
const pay=M.pay;M.pay=(id,...args)=>{checkPayment(B.groups.find(g=>g.id===id&&g.project===A.S.project));return pay(id,...args);};
if(A.v19Wallet){const wallet=A.v19Wallet.pay;A.v19Wallet.pay=(id,...args)=>{checkPayment(B.groups.find(g=>g.id===id&&g.project===A.S.project));return wallet(id,...args);};}
// 提供一张可领取样例，不自动发给账号，也不覆盖运营编辑。
function seed(){let changed=false;for(const project of Object.keys(A.projects)){const id='MK-V63-ACTIVITY-'+project;if(B.marketingCoupons.some(t=>t.id===id))continue;B.marketingCoupons.push({id,project,createdScope:'shop',createdShop:project,publisher:2,merId:project,category:3,name:'活动报名立减10元',couponType:'代金券',value:10,minimum:0,scopeType:'activity',activityScope:'all',activityIds:[],scopeCategories:[],applicableItems:[],item:'',skuId:'',quantity:100,stock:100,issuedCount:0,inventoryMode:'stock',usePerCoupon:1,couponUnit:'张',unit:'张',receiveMode:'user',receive:'用户领取',receiveTimeMode:'unlimited',validityMode:'days',validDays:30,isRepeated:false,enabled:true,identityType:0,planIds:[],giftQuantities:{},status:'已发布',cardCover:'assets/home-tea.jpg',displayCategory:'商务社交',rules:'适用于本店收费活动，每单限用一张。按本人适用价格抵扣，不找零；免费及零价报名不消耗。整单退款成功后退回原券，有效期不变。',couponEditorVersion:46,v63Demo:true});changed=true;}if(changed)A.save();}
A.v63ActivityCoupons={is,paid,basePrice,activity,catalog,ids,validateScope,scopeLabel,held,discount,apply,choices,checkPayment,seed};seed();
})();
