/* 可分享的活动入口；共享配置不带账户或订单，登录后再按活动范围查看。 */
(()=>{'use strict';const A=Club,V=A.v62Activities,P=A.v57Products,N=A.v09,B=A.v07.B,{E,btn,link,input}=A;
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>o?.[k]!==undefined).map(k=>[k,V.copy(o[k])]));
const shareable=p=>p?.product_type==='activity'&&p.activity&&typeof p.activity==='object';
function authorizeActivity(p){
 if(!shareable(p))throw Error('请选择有效活动');
 if(V.is(p))return V.authorize(p);
 const who=V.identity();if(p.project!==A.S.project)throw Error('请在活动所属会所查看');
 if(A.v61Activities.is(p)&&!who.member)throw Error('本活动仅限会员查看、报名');
 if(p.visibility==='members'&&!(p.visibleCardIds||[]).some(id=>who.planIds.includes(id)))throw Error('本活动仅限指定会员卡持有人查看、报名');
 return who;
}
function shareData(p){
 const data=pick(p,['id','project','name','menuCategory','intro','detail','validityMode','validFrom','validUntil','visibility','visibleCardIds','price','vipPriceType','vipPrice','vipPrices']);data.product_type='activity';data.image=p.image?.startsWith('assets/')?p.image:'assets/home-tea.jpg';
 data.activity=pick(p.activity,['rulesVersion','memberActivity','audience','feeEnabled','allowCompanions','maxCompanions','maxPeople','redemptionMinutes','showRemaining','phone','cardPrices','nonMemberPrice','splitCategory','memberScope','bookingStart','bookingEnd','start','end','address','notice']);
 data.activity.sessions=P.sessions(p).map(row=>({...pick(row,['id','start','end']),capacity:row.capacity??p.stock??1}));
 data.skus=(p.skus||[]).map(row=>({...pick(row,['id','label','price','vipPrice']),...(p.vipPrices?.[row.id]!==undefined?{vipPrice:p.vipPrices[row.id]}:{})}));
 if(A.v61Activities.is(p)){if(p.activity.feeEnabled){data.activity.allowCompanions=false;data.activity.maxCompanions=0;data.activity.maxPeople=1;}else data.skus.forEach(row=>row.price='0');}
 if(!V.is(p))data.cardPricing=(p.cardPricing??B.memberPrices.filter(row=>row.project===p.project&&row.item===p.id)).map(row=>pick(row,['planId','identity','skuId','price']));
 return JSON.stringify(data);
}
function shareURL(p){authorizeActivity(p);P.assertSale(p);const payload=shareData(p);if(payload.length>24000)throw Error('活动详情内容较长，请精简后分享原型');return new URL(location.href.split('#')[0]).href+'#/U28?'+new URLSearchParams({id:p.id,project:p.project,share:'1',activity:payload});}
function pending(){if(A.params.get('share')!=='1')return null;const id=A.params.get('id'),project=A.params.get('project');if(!id||!A.projects[project])throw Error('活动分享链接无效');const intent={id,project,route:'U28',payload:A.params.get('activity')||''};B.v62ShareReturn=intent;return intent;}
function importShared(intent){
 if(!intent?.payload||N.raw(intent.id))return;
 V.identity();if(intent.project!==A.S.project)throw Error('请在活动所属会所查看');if(intent.payload.length>24000)throw Error('活动分享内容过长');
 const src=JSON.parse(intent.payload);if(src.id!==intent.id||src.project!==A.S.project||!shareable({...src,product_type:'activity'}))throw Error('活动分享内容无效');
 const data=JSON.parse(shareData({...src,product_type:'activity',cardPricing:src.cardPricing||[]})),e=data.activity,revised=V.is(data);
 if(e.feeEnabled&&e.memberActivity&&!A.v61Activities.categories().some(c=>c.id===e.splitCategory)){const local=A.v61Activities.categories()[0];if(!local)throw Error('当前会所暂未配置可用分账分类，无法体验收费报名');e.sourceSplitCategory=e.splitCategory;e.splitCategory=local.id;}
 const prices=[...Object.values(e.cardPrices||{}),e.nonMemberPrice].filter(n=>n!==''&&n!==undefined).map(Number).filter(Number.isFinite),price=revised?(e.feeEnabled?String(Math.min(...prices)):'0'):String(data.skus?.[0]?.price??data.price??0);
 const p={...data,status:'已上架',visibility:revised?'all':data.visibility||'all',visibleCardIds:revised?[]:data.visibleCardIds||[],fulfilment:'store',passService:'',v07Catalog:true,unitName:'人',price,skus:[{id:data.skus?.[0]?.id||'standard',label:'活动名额',price,stock:0,...pick(data.skus?.[0],['vipPrice'])}],stock:0};delete p.cardPricing;
 Object.assign(p,P.validateFields(p));const capacity=p.activity.sessions.reduce((n,s)=>n+s.capacity,0);p.stock=capacity;p.skus[0].stock=capacity;
 // 分享内容本就在接收链接中；导入后页面及报名入口仍各自校验资格。
 P.all().push(p);if(!revised)for(const row of data.cardPricing||[]){if(!P.plans().some(plan=>plan.id===row.planId)||!['','ma','mc'].includes(row.identity||'')||row.skuId!==p.skus[0].id||!Number.isSafeInteger(row.price)||row.price<0)continue;B.memberPrices.push({...row,project:p.project,item:p.id});}
 A.S.bindings[p.id]=p.activity.splitCategory||'';A.save();
}
function sharedContext(){const intent=pending();if(intent&&intent.project!==A.S.project){A.switchOwnerProject(intent.project);B.v62ShareReturn=intent;A.go(intent.route,{id:intent.id,project:intent.project,share:'1',activity:intent.payload});A.render();return {...intent,redirected:true};}if(intent&&!V.needsLogin())importShared(intent);return intent;}
function loginGate(id,route){const intent={id,route,project:A.S.project,...(B.v62ShareReturn?.id===id?B.v62ShareReturn:{})};B.v62ShareReturn=intent;return A.v07UI.head('活动邀请','U37')+'<div class="v58-owner"><section class="v58-section v62-login-gate"><small>宸CLUB · 活动邀请</small><h1>登录后查看活动</h1><p>请输入手机号登录，系统将识别会员身份，并展示符合活动范围的内容及价格。</p>'+btn('手机号登录后查看','v62-activity-login',{id,route},'btn full')+'</section></div>';}
function shareDock(html,p){
 const share=btn('分享','v62-share',{id:p.id},'v62-share-trigger').replace('<button ','<button aria-label="分享活动" ');
 return html.replace(/<footer class="v58-dock">([\s\S]*?)<\/footer>/,(_all,body)=>{const primary=body.match(/(<button\b[^>]*>[\s\S]*?<\/button>)$/)?.[1];return '<footer class="v58-dock"><div class="v62-activity-tools">'+share+link('我的活动','U47',{},'link')+'</div>'+(primary||body)+'</footer>';});
}
for(const route of ['U28','U33','U44','U45']){
 const view=A.views[route];A.register({[route]:()=>{
  let intent;try{intent=sharedContext();}catch(e){return A.v07UI.head('活动邀请','U37')+A.empty(E(e.message));}
  if(intent?.redirected)return A.views[intent.route]();
  const p=N.raw(A.params.get('id'));
  if((V.is(p)||intent||shareable(p)&&A.S.guest)&&V.needsLogin())return loginGate(A.params.get('id'),route);
  if(V.is(p)||shareable(p)&&!V.needsLogin()){try{authorizeActivity(p);}catch(e){return A.v07UI.head('活动报名','U37')+'<div class="v58-owner"><section class="v58-section"><h2>暂不符合活动范围</h2><p>'+E(e.message)+'</p>'+link('返回活动日历','U37',{},'btn light')+'</section></div>';}}
  let h=view();if(V.is(p)){
   h=h.replace(/报名会员本人/g,'报名本人').replace(/会员本人/g,'报名本人').replace(/每位会员/g,'每位报名人').replace(/会员活动/g,'会所活动');
   if(p.activity.feeEnabled)h=h.replace(/<dt>携带人员<\/dt><dd>[^<]*<\/dd>/,'').replace(/携带人员免费，但占名额。本次共/,'本次报名共').replace(/携带人员费用<\/span><span>免费<\/span>/g,'参加方式</span><span>仅本人参加</span>');
   const q=V.offer(p);h=h.replace('</h1>','</h1><p class="v62-price-source">'+E(q.source)+'</p>');if(['U44','U45'].includes(route)&&!h.includes('v62-price-source'))h=h.replace('<h2>费用明细</h2>','<h2>费用明细</h2><p class="v62-price-source">'+E(q.source)+'</p>');
  }
  if(shareable(p)&&['U28','U33'].includes(route))h=shareDock(h,p);
  return h;
 }});
}
for(const route of ['U46','U30','U09','U34']){const view=A.views[route];A.register({[route]:()=>{let o;try{o=A.v58OwnerActivities.order(A.params.get('id'));}catch{}let h=view();if(o?.activitySnapshot?.rulesVersion>=62){h=h.replace(/报名会员本人/g,'报名本人').replace(/会员本人/g,'报名本人').replace(/会员活动/g,'会所活动');const e=o.activitySnapshot;h=h.replace('<article class="v58-ticket">','<article class="v58-ticket"><p class="v62-price-source">'+E(e.priceSource||'')+'</p>');if(e.feeEnabled)h=h.replace('已为报名本人及携带人员保留名额','已为报名本人保留名额');if(e.feeEnabled)h=h.replace(/<dt>携带人员<\/dt><dd>[^<]*<\/dd>/,'').replace(/<dt>携带人员费用<\/dt><dd>免费<\/dd>/,'');}return h;}});}
const mine=A.views.U47;A.register({U47:()=>mine().replace(/会员本人/g,'报名本人').replace(/报名本人 1 人 \+ 携带 0 人 · 携带免费/g,'报名本人 1 人')});
A.actions['v62-activity-login']=({id,route='U28',sessionId})=>{const intent=B.v62ShareReturn?.id===id?B.v62ShareReturn:{id,project:A.S.project,route};if(intent.project!==A.S.project)throw Error('请重新打开分享链接');B.v62ShareReturn={...intent,route,...(sessionId?{sessionId}: {})};B.v49ActivityLogin=null;B.v24LoginIntent=null;B.v16LoginReturn={route:'U01',args:{}};A.save();A.go('U39',{activityLogin:'1'});};
const loginView=A.views.U39;A.register({U39:()=>B.v62ShareReturn?.project===A.S.project?A.v07UI.head('手机号登录','U37')+'<div class="v58-owner"><section class="v58-section"><h1>授权手机号，继续查看活动</h1><p>以手机号识别会员身份及适用价格，登录后返回原活动。</p>'+A.form('v16-member-login',input('phone','手机号',A.filters.v53LoginPhone||'','tel','inputmode="tel" maxlength="11" required placeholder="请输入手机号"')+input('code','验证码','','text','inputmode="numeric" maxlength="6" required placeholder="演示验证码 123456"')+(A.filters.v53LoginCandidates?.length?A.select('memberId','选择账户',A.filters.v53LoginCandidates.map(m=>[m.id,m.name]),''):''),'登录并继续')+'</section></div>':loginView()});
function finishLogin(intent){
 if(!intent||V.needsLogin())return;
 try{importShared(intent);if(intent.sessionId){const p=N.raw(intent.id);authorizeActivity(p);A.v58OwnerActivities.update({id:p.id,sessionId:P.session(p,intent.sessionId).id});}}catch(e){A.toast(e.message);}
 B.v62ShareReturn=null;A.save();A.go(intent.route||'U28',{id:intent.id});
}
const login=A.forms['v16-member-login'];A.forms['v16-member-login']=f=>{const intent=B.v62ShareReturn&&V.copy(B.v62ShareReturn);if(intent?.project!==A.S.project&&intent)throw Error('会所已切换，请重新打开分享链接');if(intent){const candidates=A.v07.members().filter(m=>m.phone===String(f.phone).trim()),active=candidates.find(m=>P.activePlanIds({operator:true,memberId:m.id,identity:m.identity}).length);if(active&&!f.memberId)f={...f,memberId:active.id};}const result=login(f);finishLogin(intent);return result;};
const phoneLogin=A.actions['v24-phone-confirm'];A.actions['v24-phone-confirm']=(...args)=>{const intent=B.v62ShareReturn&&V.copy(B.v62ShareReturn);if(intent&&intent.project!==A.S.project)throw Error('会所已切换，请重新打开分享链接');const result=phoneLogin(...args);finishLogin(intent);return result;};
A.actions['v62-share']=d=>{const p=N.raw(d.id);if(!shareable(p))throw Error('请选择有效活动');if(V.needsLogin())return A.actions['v62-activity-login']({id:p.id,route:'U28'});const url=shareURL(p);A.modal('分享活动','<p>复制链接发送给好友，好友需输入手机号登录后查看及报名。</p><label class="field"><span>活动分享链接</span><textarea readonly rows="4" aria-label="活动分享链接">'+E(url)+'</textarea></label><p class="v61-hint">原型分享包含活动配置，报名与名额为浏览器本地演示。</p>'+btn('复制链接','v62-share-copy',{id:p.id},'btn'));};
A.actions['v62-share-copy']=async d=>{const url=shareURL(N.raw(d.id));try{await navigator.clipboard.writeText(url);A.toast('活动分享链接已复制');}catch{A.toast('请在上方文本框中选中并复制链接');}};
const begin=A.actions['v58-activity-begin'];A.actions['v58-activity-begin']=d=>{const p=N.raw(d.id);if(shareable(p)&&V.needsLogin()){B.v62ShareReturn={id:p.id,project:p.project,route:'U44',...(d.session?{sessionId:P.session(p,d.session).id}:{})};return A.actions['v62-activity-login']({id:p.id,route:'U44'});}return begin(d);};
const card=A.v58OwnerActivities.card;A.v58OwnerActivities.card=(p,...args)=>{let h=card(p,...args);if(!V.is(p))return h;let label='登录后查看价格';try{const q=V.offer(p);label=q.amount?A.money(q.amount)+'<small> / 报名本人</small>':p.activity.feeEnabled?'当前卡价 ¥0.00':'免费报名';}catch(e){if(!V.needsLogin())label=E(e.message);}return h.replace(/(<div><b>)[\s\S]*?(<\/b><span)/,'$1'+label+'$2');};
Object.assign(V,{shareData,shareURL,importShared,shareable});
})();
