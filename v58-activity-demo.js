/* 原型工具：显式补充相对当前日期的可报名场次，不改旧活动及订单。 */
(()=>{'use strict';
const A=Club,P=A.v57Products;if(!P||A.v58ActivityDemo)return;
function ensure(now=Date.now()){
 const project=A.S.project,products=P.all(),added=[],date=P.local(now+3*86400000).slice(0,10),open=P.local(now-60000);
 const result=[false,true].map(paid=>{
  const reusable=products.find(p=>p.v58BookingDemo===true&&p.activity?.sessions?.length>=3&&p.v58DemoPaid===paid&&p.project===project&&P.saleState(p,now).code==='on'&&P.stamp(p.activity?.bookingStart)<=now&&P.stamp(p.activity?.bookingEnd)>now&&P.remaining(p,now)>0);
  if(reusable)return reusable;
  const price=paid?'58.00':'0.00',p={id:A.C.uid('DEMO-ACT-'+project),project,v07Catalog:true,v58BookingDemo:true,v58DemoPaid:paid,name:paid?'茶香与邻里 · 品茗雅集':'邻里共读 · 免费体验',menuCategory:'会所活动',image:'assets/home-tea.jpg',images:[],intro:paid?'品一席好茶，和邻里共享午后时光。':'带一本喜欢的书，赴一场轻松的邻里之约。',detail:paid?'会所提供茶席、茶点与茶艺分享。按实际到场人数报名，确认信息后可体验模拟支付。':'带上喜欢的书，分享一段阅读感受。会所提供茶席，本活动免费，确认报名后即可查看到场凭证。',status:'已上架',product_type:'activity',visibility:'all',visibleCardIds:[],validityMode:'range',validFrom:open,validUntil:date+'T12:00',fulfilment:'store',passService:'',unitName:'人',price,stock:20,scenes:['tea','lounge'],skus:[{id:'standard',label:'标准名额',price,stock:20,image:'assets/home-tea.jpg'}],activity:{bookingStart:open,bookingEnd:date+'T12:00',start:date+'T15:00',end:date+'T17:00',address:A.projects[project]+' · 会所雅集茶室',maxPeople:4,redemptionMinutes:30,notice:'请按实际到场人数报名，每单最多4人。请在活动开始前到场，向工作人员出示整单核销凭证。'}};
  const next=P.local(now+4*86400000).slice(0,10);p.activity.bookingEnd=date+'T09:00';p.activity.sessions=[{id:'morning',start:date+'T10:00',end:date+'T12:00',capacity:6},{id:'afternoon',start:date+'T15:00',end:date+'T17:00',capacity:8},{id:'next-day',start:next+'T15:00',end:next+'T17:00',capacity:6}];
  Object.assign(p,P.validateFields(p));products.push(p);added.push(p);return p;
 });
 if(added.length){try{if(A.save()===false)throw Error('演示场次保存失败，请重试');}catch(error){for(const p of added)products.splice(products.indexOf(p),1);throw error;}}
 return result;
}
A.v58ActivityDemo={ensure};
A.actions['v58-demo-activities']=()=>{const rows=ensure();A.v13Scan?.clear();A.go('U37',{month:rows[0].activity.start.slice(0,7),day:rows[0].activity.start.slice(0,10),kind:'products'});A.toast('已准备免费与收费场次，现在可以报名');};
if(!A.v47PageRules)return;const activityPages=['U37','U28','U33'],demoButton=()=>'<button type="button" class="v47-rule-trigger" data-action="v58-demo-activities">更新报名演示</button>',mobileBar=A.v47PageRules.mobileBar,ruleButton=A.v47PageRules.button;
A.v47PageRules.mobileBar=id=>{const h=mobileBar(id);return activityPages.includes(id)?h.replace('</aside>',demoButton()+'</aside>'):h;};
A.v47PageRules.button=(context='desktop')=>ruleButton(context)+(context==='desktop'&&activityPages.includes(A.route)?demoButton():'');
})();
