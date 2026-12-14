const {test}=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
function setup(){const ctx=load(),{A}=ctx;ctx.P=A.v57Products;return ctx;}
function product(A,extra={}){const p=A.v09.raw('V07-bj-coffee');Object.assign(p,{product_type:'physical',visibility:'all',visibleCardIds:[],validityMode:'range',validFrom:'2026-01-01T00:00',validUntil:'2029-01-01T00:00',...extra});return p;}
function activity(A,extra={}){const p=product(A);Object.assign(p,{product_type:'activity',passService:'',activity:{bookingStart:'2026-01-01T00:00',bookingEnd:'2028-12-20T12:00',start:'2028-12-20T15:00',end:'2028-12-20T17:00',address:'雅集茶室',maxPeople:4,redemptionMinutes:30,notice:'整单到场核销'},...extra});p.skus=[{id:'standard',label:'标准名额',price:'58.00',stock:12,image:p.image}];p.price='58.00';p.stock=12;return p;}
function draft(A,p,qty=2){return {kind:'retail',lines:[{item:p.id,skuId:p.skus?.[0]?.id||'default',qty}],memberId:A.v09.me()?.id,identity:'ma',name:'测试联系人',phone:'13800138000',coupons:[],activityAgreed:true,operator:false};}
const time=raw=>Date.parse(raw+':00+08:00');
test('会员可见支持卡类型多选，任一有效卡匹配，访客和不匹配卡不能查看/报价',()=>{
 const {A,P,go}=setup();assert.ok(P,'integrated product policy missing');
 const p=product(A,{visibility:'members',visibleCardIds:[A.v07.plans()[0].id,A.v07.plans()[1].id]});
 assert.equal(P.canView(p),true);A.S.guest=true;assert.equal(P.canView(p),false);
 assert.throws(()=>A.v07.quote(draft(A,p)),/可见|会籍|会员/);assert.doesNotMatch(go('U33?id='+p.id),/立即购买|加入购物车/);
 A.S.guest=false;p.visibleCardIds=[A.v07.plans()[1].id];assert.equal(P.canView(p),false);
});
test('可见卡必须是本店已发布卡，空选与跨店卡拒绝；全部可见清空卡限制',()=>{
 const {A,P}=setup();const p=product(A);
 assert.throws(()=>P.validateFields({visibility:'members',visibleCardIds:[]},p),/至少/);
 assert.throws(()=>P.validateFields({visibility:'members',visibleCardIds:['V07-PLAN-zx-0']},p),/本店|会所/);
 assert.deepEqual(Array.from(P.validateFields({visibility:'all',visibleCardIds:['invalid']},p).visibleCardIds),[]);
});
test('指定时间生效和到期边界准确，到期自动下架并拒绝重新上架',()=>{
 const {A,P}=setup(),p=product(A,{validFrom:'2026-12-12T10:00',validUntil:'2026-12-13T10:00'});
 assert.equal(P.saleState(p,time('2026-12-12T09:59')).code,'future');
 assert.equal(P.saleState(p,time('2026-12-12T10:00')).code,'on');
 assert.equal(P.saleState(p,time('2026-12-13T10:00')).code,'expired');
 P.sweep(time('2026-12-13T10:00'));assert.equal(p.status,'已下架');assert.equal(p.offReason,'expired');
 assert.throws(()=>P.toggle(p.id,time('2026-12-13T10:00')),/有效期/);
});
test('有效期非法、倒置、无效日历日期均在保存前拒绝，旧商品默认长期有效',()=>{
 const {A,P}=setup(),p=product(A);
 for(const f of [{validityMode:'range',validFrom:'2026-02-30T00:00',validUntil:'2026-03-01T00:00'},{validityMode:'range',validFrom:'2028-01-01T00:00',validUntil:'2027-01-01T00:00'}])assert.throws(()=>P.validateFields(f,p),/有效/);
 assert.equal(P.validateFields({},{}).validityMode,'permanent');
});
test('商品下架或会员范围改变后，旧详情/结算草稿也不能继续支付',()=>{
 const {A}=setup(),p=product(A),d=draft(A,p),g=A.v07.submit(d);p.validUntil='2026-01-02T00:00';
 assert.throws(()=>A.v07.pay(g.id,'online'),/有效期|下架/);
 p.validUntil='2029-01-01T00:00';p.status='已上架';p.visibility='members';p.visibleCardIds=[A.v07.plans()[1].id];
 assert.throws(()=>A.v07.pay(g.id,'online'),/可见|会籍|会员/);
});
test('活动购买复用原商城订单，人数即数量，付款后库存扣减并带活动快照',()=>{
 const {A,P}=setup(),p=activity(A),g=A.v07.submit(draft(A,p,3)),o=A.S.orders.find(o=>o.id===g.orderIds[0]);
 assert.ok(A.v07.B.groups.includes(g));assert.equal(o.activitySnapshot.people,3);assert.equal(o.amount,17400);assert.equal(o.paid,false);
 A.v07.pay(g.id,'online');assert.equal(o.paid,true);assert.equal(p.skus[0].stock,9);assert.equal(o.people,3);assert.ok(o.code);
 assert.equal(P.remaining(p),9);
});
test('活动拒绝混单、快递、超额人数及无须知确认',()=>{
 const {A}=setup(),p=activity(A),d=draft(A,p);
 assert.throws(()=>A.v07.submit({...d,lines:[...d.lines,{item:'V07-bj-tea',qty:1}]}),/单独|混/);
 assert.throws(()=>A.v07.submit({...d,deliveryMode:'shipping'}),/配送|快递/);
 assert.throws(()=>A.v07.submit(draft(A,p,5)),/人数/);
 assert.throws(()=>A.v07.submit({...d,activityAgreed:false}),/须知/);
});
test('活动待支付15分钟锁定人数，超时释放且旧订单不可继续支付',()=>{
 const {A,P}=setup(),p=activity(A),g=A.v07.submit(draft(A,p,4));assert.equal(P.remaining(p),8);
 P.sweep(g.activityExpiresAt);assert.equal(P.remaining(p),12);assert.equal(g.status,'已取消');
 assert.throws(()=>A.v07.pay(g.id,'online'),/超时|取消/);
});
test('活动免费报名复用订单直接支付成功，仍按人数扣名额',()=>{
 const {A}=setup(),p=activity(A);p.skus[0].price='0';p.price='0';const g=A.v07.submit(draft(A,p,2)),o=A.S.orders.find(o=>o.id===g.orderIds[0]);
 assert.equal(g.status,'已支付');assert.equal(o.amount,0);assert.equal(p.skus[0].stock,10);assert.ok(o.activitySnapshot);
});
test('到期下架不影响已付款订单，核销使用订单快照并要求确认整单人数',()=>{
 const {A,P}=setup(),p=activity(A),g=A.v07.submit(draft(A,p,2));A.v07.pay(g.id,'online');const o=A.S.orders.find(o=>o.id===g.orderIds[0]),start=time(o.activitySnapshot.start);
 p.validUntil='2026-01-02T00:00';P.sweep();assert.equal(p.status,'已下架');
 assert.throws(()=>P.redeem(o.code,1,start),/人数|整单/);P.redeem(o.code,2,start);assert.equal(o.status,'已完成');assert.throws(()=>P.redeem(o.code,2,start),/核销/);
});
test('活动已售后锁场次并禁止改类型，新公共字段在商城编辑持久回显',()=>{
 const {A,P,go}=setup(),p=activity(A);A.v07.submit(draft(A,p));
 assert.throws(()=>P.validateFields({product_type:'physical'},p),/订单|类型/);
 assert.throws(()=>P.validateFields({activity:{...p.activity,address:'更换地点'}},p),/订单|场次/);
 const h=go('M11?id='+p.id);for(const text of ['活动类商品','商品可见范围','会员卡类型','商品有效期','活动设置'])assert.ok(h.includes(text),text);
 assert.match(go('M05'),/活动类商品/);
});
test('商品公共配置随原保存链持久化，多卡勾选与有效期重载回显',()=>{
 const storage={},ctx=load([],{storage}),{A,go}=ctx;go('M11');const d=A.v07.B.skuDraft,cards=A.v07.plans();
 const f={name:'会员可见茶礼',menuCategory:'茶礼',image:'assets/home-tea.jpg',images:'',detail:'商品详情',status:'已上架',fulfilment:'store',product_type:'physical',v21TagProject:A.S.project,tagIds:'',visibility:'members',v57VisibilityFields:'yes',['visible-card-'+cards[0].id]:'yes',['visible-card-'+cards[1].id]:'yes',validityMode:'range',validFrom:'2026-01-01T00:00',validUntil:'2029-01-01T00:00',...Object.fromEntries(d.skus.flatMap((s,i)=>[['label-'+i,'茶礼'],['price-'+i,'58'],['stock-'+i,'9'],['skuImage-'+i,'assets/home-tea.jpg']]))};
 const p=A.forms['v19-product-save'](f);assert.equal(p.visibility,'members');assert.equal(p.visibleCardIds.length,2);assert.equal(p.validUntil,f.validUntil);
 const next=load([],{storage});const h=next.go('M11?id='+p.id);assert.match(h,/value="2029-01-01T00:00"/);assert.ok(h.includes('name="visible-card-'+cards[1].id+'" value="yes" checked'));
});
test('新增活动类型复用商品保存，拒绝多规格；已核销活动不可退款',()=>{
 const {A,P,go}=setup();go('M11?type=activity');const d=A.v07.B.skuDraft;
 assert.throws(()=>P.validateFields({product_type:'activity',skus:[{},{}],activity:d.activity},d),/规格/);
 const p=activity(A),g=A.v07.submit(draft(A,p));A.v07.pay(g.id,'online');const o=A.S.orders.find(x=>x.id===g.orderIds[0]);P.redeem(o.code,2,time(p.activity.start));
 assert.throws(()=>A.C.requestRefund(A.S,o.id,o.amount,'测试退款'),/核销/);
});
test('活动商品加入原提醒模型，支付后实例类型和开始基准正确',()=>{
 const {A}=setup(),p=activity(A),O=A.v55Operations;
 assert.equal(O.listProducts().find(x=>x.id===p.id).kind,'activity');
 O.saveProductRule({project:A.S.project,productId:p.id,type:'活动类商品',mode:'custom',value:1,unit:'hours'});
 const g=A.v07.submit(draft(A,p));A.v07.pay(g.id,'online');const instance=O.listInstances().find(i=>i.id===g.orderIds[0]);
 assert.equal(instance.kind,'activity');assert.equal(instance.startsAt,time(p.activity.start));
});
test('散客代客报价及付款不借用前台当前账号会员卡',()=>{
 const {A}=setup(),p=product(A,{visibility:'members',visibleCardIds:[A.v07.plans()[0].id]}),d={...draft(A,p),operator:true,memberId:'',identity:'na'};
 assert.throws(()=>A.v07.quote(d),/可见|会员/);
 assert.throws(()=>A.v07.submit(d),/可见|会员/);
});
test('代客活动确认页包含须知及人数，确认后原表单能提交；后台核销先确认整单',()=>{
 const {A,go,nodes}=setup(),p=activity(A);go('M17?step=4');const d={...draft(A,p),operator:true,activityAgreed:false};A.v07.B.checkout=d;
 const html=A.views.M17();assert.match(html,/activityAgreed|activity-agreed/);
 A.forms['v07-submit']({name:'前台报名',phone:'13800138000',remark:'',activityAgreed:'yes',activityPeople:'2'});
 const g=A.v07.B.groups[0];assert.ok(g.activityOrder);A.v07.pay(g.id,'offline');const o=A.S.orders.find(o=>o.id===g.orderIds[0]);
 A.forms['v10-admin-verify']({code:o.code});assert.match(nodes.overlay.innerHTML,/现场实到人数|核对活动订单/);
});
test('活动商品进入首页活动日历与月历，旧活动详情入口复用商品报名',()=>{
 const {A,go}=setup(),p=activity(A);p.name='融合日历活动';
 const c={id:'integrated-calendar',visible:true,v49Configured:true,type:'calendar',style:1,activityMode:'manual',activityIds:[p.id],count:2,more:true};
 assert.match(A.activityCalendar.component(c,false),/融合日历活动/);
 assert.match(go('U37?month=2028-12'),/融合日历活动/);
 assert.match(go('U28?id='+p.id),/v58-activity-begin/);
 p.visibility='members';p.visibleCardIds=[A.v07.plans()[1].id];
 assert.doesNotMatch(A.activityCalendar.component(c,false),/融合日历活动/);
 assert.doesNotMatch(go('U37?month=2028-12'),/融合日历活动/);
 p.visibility='all';p.validUntil='2026-01-02T00:00';
 assert.doesNotMatch(go('U37?month=2028-12'),/融合日历活动/);
});
test('原双后台活动入口能管理活动商品，新增统一进入商品编辑',()=>{
 const {A,go}=setup(),p=activity(A);p.name='统一商品后台活动';
 for(const id of ['M22','A38']){
  const h=go(id);assert.match(h,/统一商品后台活动/);assert.ok(h.includes('M11?type=activity'));assert.ok(!h.includes(A.href(id==='M22'?'M23':'A39',{kind:'activity'})));
 }
});
test('旧订单支付入口同样拦截到期商品，失败不改变订单或库存',()=>{
 const {A}=setup(),p=activity(A),g=A.v07.submit(draft(A,p)),o=A.S.orders.find(o=>o.id===g.orderIds[0]),stock=p.skus[0].stock;
 p.validUntil='2026-01-02T00:00';
 assert.throws(()=>A.actions['v04-pay-confirm']({id:o.id}),/有效期|下架/);
 assert.equal(o.paid,false);assert.equal(g.status,'待支付');assert.equal(p.skus[0].stock,stock);
});
test('旧订单支付入口复用整组支付与库存扣减，禁止重复支付',()=>{
 const {A}=setup(),p=activity(A),g=A.v07.submit(draft(A,p)),o=A.S.orders.find(o=>o.id===g.orderIds[0]),stock=p.skus[0].stock;
 A.actions['v04-pay-confirm']({id:o.id});assert.equal(g.status,'已支付');assert.equal(o.paid,true);assert.equal(p.skus[0].stock,stock-2);
 assert.throws(()=>A.actions['v04-pay-confirm']({id:o.id}),/支付/);assert.equal(p.skus[0].stock,stock-2);
});
test('储值付款按购买人的有效卡再次校验，失败不扣钱包、不记消费、不扣库存',()=>{
 const {A,go}=setup(),p=activity(A),W=A.v19Wallet,me=A.v09.me();go('M17');
 W.configure({enabled:true,categories:[p.menuCategory]});const g=A.v07.submit({...draft(A,p),operator:true});g.paymentMethod='wallet';
 const account=W.account(me.id);account.balance=100000;const balance=account.balance,stock=p.skus[0].stock,ledger=W.records(me.id).length;
 p.visibility='members';p.visibleCardIds=[A.v07.plans().find(x=>!me.planIds.includes(x.id)).id];
 assert.throws(()=>A.actions['v19-wallet-pay']({id:g.id}),/会员|可见/);
 assert.equal(account.balance,balance);assert.equal(W.records(me.id).length,ledger);assert.equal(p.skus[0].stock,stock);assert.equal(g.status,'待支付');
 p.visibility='all';A.actions['v19-wallet-pay']({id:g.id});assert.equal(g.status,'已支付');assert.equal(account.balance,balance-g.total);assert.equal(p.skus[0].stock,stock-2);
});
test('会员码查到的活动订单从现场核销按钮进入整单人数确认',()=>{
 const {A,go,nodes}=setup(),p=activity(A),g=A.v07.submit(draft(A,p));A.v07.pay(g.id,'online');const o=A.S.orders.find(o=>o.id===g.orderIds[0]);go('S05');
 A.actions['verify-location']({id:o.id,code:o.code});assert.match(nodes.overlay.innerHTML,/现场实到人数|核对活动订单/);assert.equal(o.status,'待履约');
});
test('切换类型或修改场次的未保存草稿不能绕过已售活动锁定',()=>{
 const {A,go}=setup(),p=activity(A);A.v07.submit(draft(A,p));go('M11?id='+p.id);const d=A.v07.B.skuDraft;
 const f={name:p.name,menuCategory:p.menuCategory,image:p.image,detail:p.detail,status:'已上架',fulfilment:'store',product_type:'physical',v21TagProject:A.S.project,tagIds:'',...Object.fromEntries(d.skus.flatMap((s,i)=>[['label-'+i,s.label],['price-'+i,s.price],['stock-'+i,s.stock],['skuImage-'+i,s.image]]))};
 A.v22ProductEditor.capture({product_type:'physical'});assert.throws(()=>A.forms['v19-product-save'](f),/订单|类型/);assert.equal(p.product_type,'activity');
 go('M11?id='+p.id);A.v22ProductEditor.capture({'activity-address':'被更改的场地'});
 assert.throws(()=>A.forms['v19-product-save']({...f,product_type:'activity','activity-address':'被更改的场地'}),/订单|场次/);assert.equal(p.activity.address,'雅集茶室');
});
test('业主与代客对注销、停用和禁用档案使用一致的会员可见校验',()=>{
 const {A,P}=setup(),m=A.v09.me(),p=product(A,{visibility:'members',visibleCardIds:[m.planIds[0]]});
 for(const state of ['已注销','已停用','冻结','禁用']){m.status=state;assert.equal(P.canView(p),false,state);assert.equal(P.canView(p,{operator:true,memberId:m.id,identity:m.identity}),false,state);}
 m.status='正常';m.enabled=false;assert.equal(P.canView(p),false);assert.equal(P.canView(p,{operator:true,memberId:m.id,identity:m.identity}),false);
});
test('会员可见的到期日期统一按北京时间，不随浏览器所在日期延长',()=>{
 const {A,P}=setup(),m=A.v09.me(),p=product(A,{visibility:'members',visibleCardIds:[m.planIds[0]]});m.expiry='2026-12-11';m.joinDate='2026-01-01';
 const now=Date.parse('2026-12-11T16:01:00Z');assert.equal(P.canView(p,{},now),false);assert.equal(P.canView(p,{operator:true,memberId:m.id,identity:m.identity},now),false);
});
test('已过期商品修改有效期并上架一次保存即生效，返回列表展示最终规则',()=>{
 const {A,P,go}=setup(),p=activity(A,{validUntil:'2026-01-02T00:00'});P.sweep();assert.equal(p.status,'已下架');go('M11?id='+p.id);const d=A.v07.B.skuDraft;
 const f={name:p.name,menuCategory:p.menuCategory,image:p.image,detail:p.detail,status:'已上架',fulfilment:'store',product_type:'activity',validityMode:'range',validFrom:'2026-01-01T00:00',validUntil:'2029-01-01T00:00',v21TagProject:A.S.project,tagIds:'',...Object.fromEntries(d.skus.flatMap((s,i)=>[['label-'+i,s.label],['price-'+i,s.price],['stock-'+i,s.stock],['skuImage-'+i,s.image]]))};
 A.forms['v19-product-save'](f);assert.equal(p.status,'已上架');assert.equal(P.saleState(p).code,'on');
 assert.match(A.views.M05(),/2029-01-01 00:00/);assert.ok(A.v07.products().some(x=>x.id===p.id));
});
test('有效继承子卡在权益上下文仍可购买会员可见商品',()=>{
 const {A,P}=setup(),parent=A.v09.me();
 const child={...parent,id:'TEST-INHERITED-CHILD',identity:'mc',family:[],memberRole:'family',planIds:[...parent.planIds],v53Family:{holderId:parent.id}};
 A.S.v02.members.push(child);parent.family=[...(parent.family||[]),child.id];
 const p=product(A,{visibility:'members',visibleCardIds:[parent.planIds[0]]}),card=A.membershipCards.list().find(c=>c.memberId===child.id);
 A.membershipCards.select(card.key);assert.equal(A.membershipCards.current().usable,true);assert.equal(P.canView(p),true);assert.equal(A.membershipBenefits.withContext(()=>P.canView(p)),true);
});
