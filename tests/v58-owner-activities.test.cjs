const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
function setup(options){const ctx=load([],options),{A}=ctx,p=A.v09.raw('V07-bj-coffee'),date=A.v57Products.local(Date.now()+3*86400000).slice(0,10);
 Object.assign(p,{name:'茶香邻里活动闭环',product_type:'activity',visibility:'all',visibleCardIds:[],validityMode:'permanent',status:'已上架',fulfilment:'store',passService:'',price:'58.00',stock:12,image:'assets/home-tea.jpg',intro:'围坐一席茶香，共享会所时光。',detail:'品茶与邻里交流。',activity:{bookingStart:A.v57Products.local(Date.now()-86400000),bookingEnd:date+'T12:00',start:date+'T15:00',end:date+'T17:00',address:'雅集茶室',maxPeople:4,redemptionMinutes:30,notice:'按整单人数核验，请提前到场。'},skus:[{id:'event-standard',label:'标准名额',price:'58.00',stock:12,image:'assets/home-tea.jpg'}]});
 return {...ctx,p,F:A.v58OwnerActivities};}
const fields=p=>({id:p.id,people:'2',name:'测试报名人',phone:'13800138000',remark:'希望坐在一起'});
test('日历活动商品采用带封面与名额的卡片，并进入活动详情及报名流程',()=>{
 const {A,p,go,F}=setup();assert.ok(F,'missing owner activity flow');
 const h=go('U37?month='+p.activity.start.slice(0,7));assert.match(h,/v58-activity-card/);assert.match(h,/剩余 12 人/);assert.ok(h.includes(p.name));
 const detail=go('U28?id='+p.id);assert.match(detail,/v58-activity-detail/);assert.match(detail,/v58-activity-begin/);assert.match(detail,/#\/U37\?month=/);assert.match(detail,/我的活动/);
 A.actions['v58-activity-begin']({id:p.id});assert.match(go('U44?id='+p.id),/v58-activity-prepare/);
});
test('填写信息、确认及支付创建原订单，重复确认只产生一组，支付后能在我的活动和凭证查看',()=>{
 const {A,p,go,F}=setup();assert.ok(F);const d=F.prepare(fields(p));assert.equal(A.v07.B.groups.filter(g=>g.activityOrder).length,0);
 assert.match(go('U45?id='+p.id),/测试报名人/);assert.match(A.views.U45(),/116.00/);
 const g=F.submit({token:d.token,agreed:'yes'}),again=F.submit({token:d.token,agreed:'yes'});assert.equal(g.id,again.id);assert.equal(g.total,11600);assert.equal(g.status,'待支付');
 const o=F.order(g.id);assert.match(go('U47'),/茶香邻里活动闭环/);assert.match(go('U46?id='+o.id),/继续支付/);assert.match(go('U23?id='+g.id),/v58-payment-summary/);
 A.v07.pay(g.id,'online');assert.equal(p.skus[0].stock,10);assert.match(go('U34?id='+g.id),/查看活动订单/);assert.match(go('U46?id='+o.id),/待参加/);assert.match(A.views.U46(),/查看核销凭证/);assert.match(go('U09?id='+o.id),/2 人/);
});
test('免费活动确认直接成功，下架和有效期改变后仍可查看已支付快照',()=>{
 const {A,p,go,F}=setup();assert.ok(F);p.price=p.skus[0].price='0.00';const d=F.prepare(fields(p)),g=F.submit({token:d.token,agreed:'yes'}),o=F.order(g.id);
 assert.equal(g.status,'已支付');p.status='已下架';p.visibility='members';p.visibleCardIds=[];p.activity.address='变更后的地址';assert.match(go('U46?id='+o.id),/雅集茶室/);assert.match(go('U47'),/茶香邻里活动闭环/);assert.match(go('U09?id='+o.id),/雅集茶室/);
});
test('游客从活动商品登录后回到相同活动报名，切换会所不能使用旧草稿',()=>{
 const {A,p,scope,F}=setup();assert.ok(F);A.S.guest=true;A.actions['v58-activity-begin']({id:p.id});assert.match(scope.location.hash,/#\/U39/);
 A.forms['v16-member-login']({phone:'13977775858',code:'123456'});assert.equal(scope.location.hash,'#/U44?id='+p.id);const d=F.prepare(fields(p));A.actions['project-select']({id:'zx'});assert.throws(()=>F.submit({token:d.token,agreed:'yes'}),/失效|会所|重新/);
});
test('非法报名信息不创建订单，未同意或确认后价格资格变化不能提交',()=>{
 const {A,p,F}=setup();assert.ok(F);for(const f of [{people:'0'},{people:'5'},{name:' '},{phone:'123'}])assert.throws(()=>F.prepare({...fields(p),...f}));
 const d=F.prepare(fields(p));assert.throws(()=>F.submit({token:d.token}),/同意|须知/);p.skus[0].price='68.00';assert.throws(()=>F.submit({token:d.token,agreed:'yes'}),/价格|重新确认/);assert.equal(A.v07.B.groups.filter(g=>g.activityOrder).length,0);
 p.skus[0].price='58.00';p.visibility='members';p.visibleCardIds=[];assert.throws(()=>F.submit({token:d.token,agreed:'yes'}),/会员|可见/);
});
test('报名草稿重载保留人数联系人备注，账号变化不能查看或提交他人的草稿与订单',()=>{
 const storage={},ctx=setup({storage}),{A,p,F}=ctx;assert.ok(F);const d=F.prepare(fields(p));A.save();const next=load([],{storage});assert.match(next.go('U44?id='+p.id),/希望坐在一起/);
 const g=F.submit({token:d.token,agreed:'yes'}),o=F.order(g.id);A.S.profile={...A.S.profile,memberId:'NO-SUCH-ACCOUNT',phone:'13812345678',v53Isolated:true};assert.throws(()=>F.order(o.id),/不存在|本人/);assert.equal(F.mine().length,0);assert.throws(()=>F.submit({token:d.token,agreed:'yes'}),/失效|本人|重新/);
});
test('我的活动同时保留旧报名，待支付可取消释放名额，退款与核销状态可查看',()=>{
 const {A,p,go,F}=setup();assert.ok(F);const d=F.prepare(fields(p)),g=F.submit({token:d.token,agreed:'yes'}),o=F.order(g.id);assert.equal(A.v57Products.remaining(p),10);F.cancel(o.id);assert.equal(A.v57Products.remaining(p),12);assert.match(go('U47?status=closed'),/茶香邻里活动闭环/);
 const d2=F.prepare(fields(p)),g2=F.submit({token:d2.token,agreed:'yes'});A.v07.pay(g2.id,'online');const o2=F.order(g2.id);F.requestRefund(o2.id,'行程变化');assert.ok(o2.refundPending);assert.match(go('U46?id='+o2.id),/退款处理中/);assert.doesNotMatch(go('U09?id='+o2.id),/data-qr=/);
 A.C.resolveRefund(A.S,o2.id,'成功');assert.match(go('U47?status=closed'),/已退款/);
});
test('返回修改信息后必须重新核对，不沿用旧确认令牌',()=>{
 const {p,F}=setup(),d=F.prepare(fields(p));F.update({id:p.id,name:'修改后的联系人'});assert.throws(()=>F.confirmed(),/失效|确认|填写/);assert.throws(()=>F.submit({token:d.token,agreed:'yes'}),/失效|确认|填写/);
});
test('日历默认突出活动商品，可切换全部活动且月份日期切换保留来源',()=>{
 const {A,p,go}=setup(),old=A.S.v02.articles.find(a=>a.id==='V49-ACT-bj-0');const h=go('U37?month='+p.activity.start.slice(0,7));assert.match(h,/活动商品/);assert.match(h,/kind=all/);assert.ok(!h.includes(old.name));
 const all=go('U37?month='+p.activity.start.slice(0,7)+'&kind=all');assert.ok(all.includes(old.name));assert.ok(all.includes(p.name));A.actions['v14-calendar-day']({day:p.activity.start.slice(0,10)});assert.match(A.href('U37',{kind:'all'}),/kind=all/);assert.equal(A.params.get('kind'),'all');
});
test('我的活动计数渲染为数字标签，不显示转义HTML',()=>{
 const {go}=setup();const h=go('U47');assert.doesNotMatch(h,/&lt;small&gt;/);assert.match(h,/>全部<small>0<\/small>/);
});
test('后台保存的活动商品进入日历，报名支付与库存及核销使用同一订单',()=>{
 const {A,go}=load();go('M11?type=activity');const d=A.v07.B.skuDraft;
 const f={name:'后台配置后闭环活动',menuCategory:'会所活动',unitName:'人',image:'assets/home-tea.jpg',images:'',detail:'后台配置的活动详情',status:'已上架',fulfilment:'store',passService:'',product_type:'activity',visibility:'all',validityMode:'permanent',v21TagProject:A.S.project,tagIds:'',...Object.fromEntries(d.skus.flatMap((s,i)=>[['label-'+i,'标准名额'],['price-'+i,'58'],['stock-'+i,'20'],['skuImage-'+i,'assets/home-tea.jpg']]))};
 const p=A.forms['v19-product-save'](f),F=A.v58OwnerActivities;assert.match(go('U37?month='+p.activity.start.slice(0,7)),/后台配置后闭环活动/);
 const enrollment=F.prepare({...fields(p),people:'3'}),g=F.submit({token:enrollment.token,agreed:'yes'});A.v07.pay(g.id,'online');const o=F.order(g.id);assert.equal(p.skus[0].stock,17);A.v57Products.redeem(o.code,3,A.v57Products.stamp(p.activity.start));assert.match(go('U46?id='+o.id),/已核销/);assert.doesNotMatch(go('U09?id='+o.id),/data-qr=/);
});
test('放弃商品报名后改报旧活动，旧U45确认页不会被残留商品草稿覆盖',()=>{
 const {A,p,F,go}=setup();F.prepare(fields(p));const a=A.S.v02.articles.find(a=>a.id==='V49-ACT-bj-0');A.forms['v49-activity-prepare']({project:'bj',id:a.id,people:'1',name:'旧活动报名人',phone:'13800138000'});const h=go('U45');assert.ok(h.includes(a.name));assert.doesNotMatch(h,/v58-activity-submit/);
});
test('确认后后台改变场次地点或须知，原确认令牌不能提交未重新核对的活动',()=>{
 for(const key of ['start','address','notice']){const {A,p,F}=setup(),d=F.prepare(fields(p));p.activity[key]=key==='start'?p.activity.start.replace('15:00','16:00'):'已变更内容';assert.throws(()=>F.submit({token:d.token,agreed:'yes'}),/活动信息|场次|重新确认/);assert.equal(A.v07.B.groups.filter(g=>g.activityOrder).length,0);}
});
test('非法人数草稿刷新后仍能填写修正，修正后能正常确认',()=>{
 const {p,F,go}=setup();F.update({id:p.id,people:'5'});assert.match(go('U44?id='+p.id),/data-form="v58-activity-prepare"/);assert.match(go('U44?id='+p.id),/报名人数/);const d=F.prepare({...fields(p),people:'2'});assert.equal(d.people,2);
});
test('显式商品确认路由在令牌失效后只提示重新填写，不回退到旧活动确认',()=>{
 const {A,p,F,go}=setup(),a=A.S.v02.articles.find(a=>a.id==='V49-ACT-bj-0');A.activityBooking.prepare({project:'bj',id:a.id,people:'1',name:'旧活动报名人',phone:'13800138000'});F.prepare(fields(p));F.update({id:p.id,name:'修改后的联系人'});const h=go('U45?id='+p.id);assert.doesNotMatch(h,/v49-activity-submit/);assert.match(h,/重新填写|报名信息已失效/);assert.ok(h.includes(A.href('U44',{id:p.id})));
});
test('商品与服务入口的活动卡片使用封面与可点击详情，不把HTML当文字显示',()=>{
 const {p,go}=setup();for(const route of ['U05','U11']){const h=go(route);assert.ok(h.includes(p.name));assert.doesNotMatch(h,/&lt;img src=/);assert.match(h,/class="v57-event-tile"/);}
});
test('显式更新报名演示创建当前可报名的免费收费活动，重复操作不重复建，历史配置保留',()=>{
 const {A}=load(),D=A.v58ActivityDemo;assert.ok(D,'missing renewable activity demo');const before=JSON.stringify(A.S.v02.v03.merchantProducts),now=Date.now(),ps=D.ensure(now);
 assert.equal(ps.length,2);assert.deepEqual(Array.from(ps.map(p=>Number(p.price))).sort((a,b)=>a-b),[0,58]);
 for(const p of ps){assert.equal(p.visibility,'all');assert.equal(A.v57Products.saleState(p,now).code,'on');assert.ok(A.v57Products.stamp(p.activity.bookingStart)<now);assert.ok(A.v57Products.stamp(p.activity.bookingEnd)>now);assert.ok(A.v57Products.stamp(p.activity.start)>now);assert.equal(p.skus[0].stock,20);}
 const ids=Array.from(ps.map(p=>p.id));assert.deepEqual(Array.from(D.ensure(now+60000).map(p=>p.id)),ids);
 const original=JSON.parse(before);for(const project of Object.keys(original))for(const p of original[project])assert.equal(JSON.stringify(A.S.v02.v03.merchantProducts[project].find(x=>x.id===p.id)),JSON.stringify(p));
});
test('演示场次过期后只新增未来场次，不移动已报名场次或修改已支付订单快照',()=>{
 const {A}=load(),D=A.v58ActivityDemo;assert.ok(D);const now=Date.now(),ps=D.ensure(now),p=ps.find(p=>Number(p.price)===58),F=A.v58OwnerActivities,d=F.prepare({...fields(p),sessionId:p.activity.sessions[0].id}),g=F.submit({token:d.token,agreed:'yes'});A.v07.pay(g.id,'online');const o=F.order(g.id),snapshot=JSON.stringify(o.activitySnapshot),previous=JSON.stringify(ps),next=D.ensure(now+7*86400000);
 assert.ok(next.every(x=>!ps.some(p=>p.id===x.id)));assert.ok(next.every(p=>A.v57Products.stamp(p.activity.bookingEnd)>now+7*86400000));assert.equal(JSON.stringify(ps),previous);assert.equal(JSON.stringify(o.activitySnapshot),snapshot);
});
test('演示活动按当前会所隔离，更新入口位于原型工具栏而非报名业务表单',()=>{
 const {A,go}=load();assert.ok(A.v58ActivityDemo);const bj=A.v58ActivityDemo.ensure();A.S.project='zx';const zx=A.v58ActivityDemo.ensure();assert.ok(zx.every(p=>p.project==='zx'));assert.ok(bj.every(p=>p.project==='bj'));assert.match(go('U37'),/更新报名演示/);assert.ok(A.actions['v58-demo-activities']);
});
test('宽屏活动页头与窄屏审阅栏均提供更新报名入口，不依赖被隐藏的手机审阅栏',()=>{
 const {A,go}=load();for(const route of ['U37','U28','U33']){go(route);assert.match(A.v47PageRules.button('desktop'),/data-action="v58-demo-activities"/,route);assert.match(A.v47PageRules.mobileBar(route),/data-action="v58-demo-activities"/,route);assert.doesNotMatch(A.v47PageRules.button('header'),/data-action="v58-demo-activities"/,route);}go('U01');assert.doesNotMatch(A.v47PageRules.button('desktop'),/data-action="v58-demo-activities"/);go('M05');assert.doesNotMatch(A.v47PageRules.button('desktop'),/data-action="v58-demo-activities"/);
});
