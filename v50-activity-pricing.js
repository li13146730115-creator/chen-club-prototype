/* 活动定价共用规则：关闭免费、普通价回退、有效会员卡最低适用价。金额单位为分。 */
(()=>{'use strict';const A=Club;if(A.activityPricing)return;
const prefix='memberPrice-',own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
function fail(message,field){const e=Error(message);e.field=field;throw e;}
function enabled(a){if(a?.priceEnabled!==undefined)return a.priceEnabled===true||a.priceEnabled==='yes';return Number(a?.priceCents??Number(a?.price||0)*100)>0;}
const plans=(a={})=>A.v07.B.plans.filter(p=>p.project===(a.project||A.S.project)&&p.status==='已发布');
function cents(value,field){const s=String(value??'').trim();if(!/^\d+(?:\.\d{1,2})?$/.test(s)||Number(s)>999999)fail('价格须为0—999999元，最多两位小数',field);return Math.round(Number(s)*100);}
function normalize(f,old){
 if(own(f,'priceEnabled')&&![true,false,'yes','no'].includes(f.priceEnabled))fail('请选择是否开启价格','priceEnabled');
 if(!own(f,'priceEnabled')&&!old&&own(f,'price'))cents(f.price,'price');
 const on=own(f,'priceEnabled')?enabled(f):old?enabled(old):enabled(f),base=old?.priceCents??0;
 if(!on)return {priceEnabled:false,priceCents:base,price:(base/100).toFixed(2),memberPrices:{...(old?.memberPrices||{})}};
 const amount=own(f,'price')?cents(f.price,'price'):own(f,'priceCents')?cents(Number(f.priceCents)/100,'price'):old?base:cents('','price');
 const map={...(f.memberPrices??old?.memberPrices??{})},allowed=plans(f),keys=Object.keys(f).filter(k=>k.startsWith(prefix));
 for(const key of keys){const id=key.slice(prefix.length),value=String(f[key]??'').trim();if(!allowed.some(p=>p.id===id))fail('仅可配置本会所已发布会员卡价格',key);if(value==='')delete map[id];else map[id]=cents(value,key);}
 for(const [id,value]of Object.entries(map)){
  if(!Number.isSafeInteger(value)||value<0||value>99999900)fail('会员卡价格无效',prefix+id);
  if(!allowed.some(p=>p.id===id)&&old?.memberPrices?.[id]!==value)fail('仅可配置本会所已发布会员卡价格',prefix+id);
 }
 return {priceEnabled:true,priceCents:amount,price:(amount/100).toFixed(2),memberPrices:map};
}
function rules(a){return JSON.stringify(enabled(a)?[true,Number(a.priceCents||0),Object.entries(a.memberPrices||{}).sort(([a],[b])=>a.localeCompare(b))]:[false]);}
function resolve(a){
 const base={priceSource:'free',planId:'',planName:'',unitPrice:0,priceLabel:'全员免费'};if(!enabled(a))return base;
 const ordinary={...base,priceSource:'normal',unitPrice:Number(a.priceCents||0),priceLabel:'普通价'};
 if(A.S.guest||a.project!==A.S.project||!A.S.identity?.startsWith('m'))return ordinary;
 const m=A.v09.me(),today=A.v07.iso(),belongs=A.v26MembershipScope?.belongs(m,A.S.project)??m?.project===A.S.project;
 if(!m||!belongs||!m.expiry||m.expiry<today||m.joinDate&&m.joinDate>today||['停用','冻结','禁用','已失效','已过期'].includes(m.status))return ordinary;
 const choices=plans(a).filter(p=>m.planIds?.includes(p.id)).map(p=>({p,configured:own(a.memberPrices,p.id),value:own(a.memberPrices,p.id)?a.memberPrices[p.id]:ordinary.unitPrice})).filter(x=>Number.isSafeInteger(x.value)&&x.value>=0&&x.value<=99999900).sort((a,b)=>a.value-b.value||Number(b.configured)-Number(a.configured)||a.p.id.localeCompare(b.p.id));
 const match=choices[0];return match?.configured?{...base,priceSource:'member',planId:match.p.id,planName:match.p.name,unitPrice:match.value,priceLabel:match.p.name+'会员价'}:ordinary;
}
function label(a){const q=resolve(a);return q.unitPrice?A.money(q.unitPrice)+'／人':q.priceSource==='member'?'会员免费':'免费报名';}
function summary(a){return enabled(a)?'普通价 '+A.money(a.priceCents)+'／人'+(Object.keys(a.memberPrices||{}).length?' · 已配置 '+Object.keys(a.memberPrices).length+' 种卡价':''):'全员免费';}
const quoteKey=q=>JSON.stringify([q.priceSource,q.planId,q.unitPrice,q.total]);
A.activityPricing={enabled,plans,normalize,rules,resolve,label,summary,quoteKey};
})();
