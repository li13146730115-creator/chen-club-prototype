const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),load=require('./helpers/load.cjs');
const today='2026-12-08',range={project:'bj',start:'2026-12-01',end:'2026-12-08',today,now:new Date('2026-12-08T12:00:00').getTime()};
const plain=x=>JSON.parse(JSON.stringify(x));
function setup(){
 const extra=fs.existsSync(path.join(__dirname,'../v54-member-overview-model.js'))?['v54-member-overview-model.js']:[],{A}=load(extra);
 A.S.project='bj';A.S.v02.members=[];A.S.assets=[];A.S.orders=[];A.S.v49Activities={reservations:[]};A.S.v19StoredValue={accounts:[],ledger:[]};
 Object.assign(A.v07.B,{plans:[{id:'P1',project:'bj',name:'宸享卡',status:'已发布'},{id:'P2',project:'bj',name:'宸阖卡',status:'已发布'},{id:'PZ',project:'zx',name:'外店卡',status:'已发布'},{id:'PD',project:'bj',name:'下架卡',status:'草稿'}],redemptions:[],grantLedger:[],marketingCoupons:[]});
 const member=(id,extra={})=>{const m={id,name:id,phone:'13800000001',project:'bj',projects:['bj'],identity:'ma',memberRole:'owner',family:[],planIds:['P1'],joinDate:'2026-01-01',expiry:'2027-12-31',...extra};A.S.v02.members.push(m);return m;};
 const snap=extra=>{assert.ok(A.v54OverviewModel,'只读概览模型应已加载');return A.v54OverviewModel.snapshot({...range,...extra});};
 return {A,member,snap};
}
test('按明确档案 ID 和项目归属统计，同号双档案与多卡均不合并人数',()=>{
 const {A,member,snap}=setup();member('adult',{planIds:['P1','P2','P1']});member('child',{identity:'mc',planIds:['P2']});member('cross',{project:'zx',projects:['zx','bj'],planIds:['P1','PZ']});member('foreign',{project:'zx',projects:['zx'],planIds:['PZ']});
 const s=snap();assert.equal(s.stock.total,3);assert.equal(s.stock.valid,3);assert.equal(s.stock.multiCard,1);assert.equal(s.stock.singleCard,2);assert.equal(s.cards.find(c=>c.id==='P1').holders,2);assert.equal(s.records.members.find(m=>m.id==='child').automaticTags.includes('儿童'),true);assert.equal(s.records.members.some(m=>m.id==='foreign'),false);
 assert.equal(snap({project:'zx'}).stock.total,2);assert.equal(A.S.project,'bj');
});
test('任意有效卡使会员有效，停用、未生效和过期严格区分',()=>{
 const {member,snap}=setup();member('valid',{planIds:['PD','P1']});member('disabled',{status:'冻结'});member('future',{joinDate:'2026-12-09'});member('expired',{expiry:'2026-12-07'});member('visitor',{identity:'na',planIds:[],expiry:''});
 const s=snap();assert.deepEqual(plain([s.stock.valid,s.stock.disabled,s.stock.pending,s.stock.expired,s.stock.nonMember]),[1,1,1,1,1]);assert.equal(s.records.members.find(m=>m.id==='valid').status,'valid');
});
test('显式继承副卡受主卡状态约束，历史家庭关系中的独立购卡儿童保持有效',()=>{
 const {member,snap}=setup();member('holder',{status:'停用',family:['inherited','independent']});member('inherited',{identity:'mc',memberRole:'family',v53Family:{holderId:'holder'}});member('independent',{identity:'mc',memberRole:'family',planIds:['P2']});
 const s=snap();assert.equal(s.records.members.find(m=>m.id==='inherited').status,'disabled');assert.equal(s.records.members.find(m=>m.id==='independent').status,'valid');assert.equal(s.families.inherited,0);assert.equal(s.families.two,0);assert.equal(s.families.owners,1);assert.equal(s.families.zero,1);
});
test('查询其他项目不借用当前店铺的家庭资格，不调用会同步会籍或建钱包的读取接口',()=>{
 const {A,member,snap}=setup();member('holder',{project:'zx',projects:['zx'],planIds:['PZ'],family:['child']});member('child',{project:'zx',projects:['zx'],planIds:['PZ'],v53Family:{holderId:'holder'},expiry:'2027-12-31'});
 let saves=0;A.save=()=>{saves++;throw Error('不应保存');};A.v53Family.membershipAvailable=()=>{throw Error('依赖当前项目');};A.v19Wallet.accounts=()=>{throw Error('不应创建钱包');};A.v09.me=()=>{throw Error('不应同步家属');};
 const before=JSON.stringify(A.S),s=snap({project:'zx'});assert.equal(s.stock.valid,2);assert.equal(JSON.stringify(A.S),before);assert.equal(saves,0);s.records.members[0].name='改返回值';assert.equal(A.S.v02.members[0].name,'holder');
});
test('注册日期缺失返回未知及覆盖率，不把会籍开始时间当注册或推测续费',()=>{
 const {member,snap}=setup();member('no-registration',{joinDate:'2026-12-04'});let s=snap();assert.equal(s.flows.registrations,null);assert.equal(s.flows.firstMembers,null);assert.equal(s.flows.renewals,null);assert.equal(s.coverage.registration.known,0);assert.equal(s.coverage.registration.total,1);assert.equal(s.records.members[0].registeredAt,null);
 member('registered',{registeredAt:'2026-12-08 23:59:59'});s=snap();assert.equal(s.flows.registrations,1);assert.equal(s.coverage.registration.known,1);assert.equal(s.commerce.current.registrations,1);
});
test('手工标签按实际保存值去重，自动身份标签独立统计且目录包含零覆盖默认标签',()=>{
 const {member,snap}=setup();member('tagged',{tags:['游泳','游泳','会籍业主']});member('blank',{identity:'nc',planIds:[],tags:[]});const s=snap();assert.equal(s.tags.covered,1);assert.equal(s.tags.missing,1);assert.equal(s.tags.manual.find(t=>t.name==='游泳').count,1);assert.equal(s.tags.automatic.find(t=>t.name==='儿童').count,1);assert.ok(s.tags.catalog.includes('配偶'));assert.equal(s.tags.manual.some(t=>t.name==='儿童'),false);
});
test('券张数与可用次数分别计算，独立有效期券不受无会籍档案到期约束',()=>{
 const {A,member,snap}=setup();member('m',{identity:'na',planIds:[],expiry:'2026-10-01'});A.S.assets.push({id:'tickets',project:'bj',memberId:'m',templateId:'T',name:'两张三次券',remaining:6,total:6,unit:'次',couponUnit:'张',usePerCoupon:3,validityMode:'fixed',expiry:'2026-12-10',issuedAt:'2026/12/1 12:00'},{id:'membership',project:'bj',memberId:'m',templateId:'T',remaining:2,total:2,unit:'张',expiry:'2027-01-01',validityMode:'membership'});
 const s=snap();assert.equal(s.coupons.tickets,4);assert.equal(s.coupons.usable,2);assert.equal(s.coupons.remainingUses,6);assert.equal(s.coupons.expired,2);assert.equal(s.reminders.coupon7.length,1);assert.equal(s.reminders.coupon7[0].independentExpiry,true);assert.equal(s.records.coupons[0].remaining,6);
});
test('会籍到期提醒按档案去重且覆盖今日与第7/15/30天边界',()=>{
 const {member,snap}=setup();member('today',{expiry:today,planIds:['P1','P2']});member('seven',{expiry:'2026-12-15'});member('fifteen',{expiry:'2026-12-23'});member('thirty',{expiry:'2027-01-07'});member('late',{expiry:'2027-01-08'});const s=snap();assert.equal(s.reminders.membership7.length,2);assert.equal(s.reminders.membership15.length,3);assert.equal(s.reminders.membership30.length,4);
});
test('消费订单只认 memberId，剔除重复 legacy，期间按建单时间且不从身份推断价格来源',()=>{
 const {A,member,snap}=setup();member('m');const order=(id,extra={})=>A.S.orders.push({id,project:'bj',memberId:'m',title:id,status:'已完成',paid:true,amount:1000,refunded:0,created:'2026/12/01 10:00',...extra});order('paid',{amount:2300,refunded:300,paidAt:'2027-01-01'});order('unpaid',{paid:false,status:'待支付',amount:900});order('legacy',{v07Legacy:true,amount:100000});order('unknown',{memberId:'',phone:'13800000001',amount:99999});order('foreign',{project:'zx',amount:99999});order('previous',{created:'2026-11-30 23:59:59',amount:1000});
 const s=snap();assert.equal(s.commerce.current.orders,1);assert.equal(s.commerce.current.paidAmount,2300);assert.equal(s.commerce.current.consumers,1);assert.equal(s.flows.refundAmount,300);assert.equal(s.commerce.previous.paidAmount,1000);assert.equal(s.commerce.current.monetaryBasis,'orderCreated');assert.equal(s.commerce.priceSources.find(r=>r.name==='unknown').count,1);assert.equal(s.coverage.priceSource.known,0);assert.equal(s.commerce.comparison.paidAmount.absolute,1300);assert.equal(s.records.orders.find(o=>o.id==='unpaid').isConsumption,false);
});
test('钱包聚合只读实际账本，充值与退款消费分开且余额不造账户',()=>{
 const {A,member,snap}=setup();member('m');A.S.v19StoredValue={accounts:[{project:'bj',memberId:'m',balance:7000}],ledger:[{id:'top',project:'bj',memberId:'m',type:'线下储值',amount:10000,time:'2026-12-01 09:00'},{id:'spend',project:'bj',memberId:'m',type:'储值消费',amount:-3000,time:'2026-12-02'},{id:'refund',project:'bj',memberId:'m',type:'退款退回',amount:1000,time:'2026-12-03'},{id:'foreign',project:'zx',memberId:'m',type:'线下储值',amount:99999,time:'2026-12-03'}]};const s=snap();assert.equal(s.commerce.current.rechargeAmount,10000);assert.equal(s.commerce.current.rechargeOrders,1);assert.equal(s.commerce.current.rechargeMembers,1);assert.equal(s.records.wallet.length,3);assert.equal(s.wallet.balance,7000);
});
test('权益使用按实际核销时间与订单事件去重，免费使用保留而付款不算使用',()=>{
 const {A,member,snap}=setup();member('m');A.S.orders.push({id:'not-used',project:'bj',memberId:'m',paid:true,status:'待履约',amount:10000,created:'2026-12-03'});A.v07.B.redemptions=[{id:'r1',project:'bj',memberId:'m',order:'free',quantity:1,time:'2026-12-01 10:00'},{id:'r2',project:'bj',memberId:'m',order:'free',quantity:2,time:'2026-12-01 10:00'},{id:'r3',project:'bj',memberId:'m',order:'second',quantity:1,time:'2026-12-08 23:59:59'},{id:'r4',project:'bj',memberId:'missing',order:'unknown',quantity:1,time:'2026-12-02'},{id:'past',project:'bj',memberId:'m',order:'past',quantity:1,time:'2026-11-30'}];
 const s=snap();assert.equal(s.usage.events,3);assert.equal(s.usage.members,1);assert.equal(s.usage.units,5);assert.equal(s.usage.records.length,3);assert.equal(s.usage.lines.length,4);assert.equal(s.flows.redemptionEvents,3);assert.ok(s.charts.usage.every(r=>typeof r.name==='string'&&typeof r.count==='number'));
});
test('活动按自己的账号标识统计报名名额与核验，未知档案账号不经手机号映射',()=>{
 const {A,member,snap}=setup();member('m');A.S.v49Activities.reservations=[{id:'a',project:'bj',owner:'bj:m',activityId:'A',people:3,status:'已参加',createdAt:new Date('2026-12-01T12:00:00').getTime(),checkedAt:new Date('2026-12-02T12:00:00').getTime()},{id:'b',project:'bj',owner:'bj:m',activityId:'B',people:1,status:'待参加',createdAt:new Date('2026-12-03T12:00:00').getTime()},{id:'c',project:'bj',owner:'bj:13800000001',activityId:'B',people:2,status:'待参加',createdAt:new Date('2026-12-03T12:00:00').getTime()},{id:'d',project:'bj',owner:'bj:m',people:9,status:'已取消',createdAt:new Date('2026-12-04T12:00:00').getTime()},{id:'old',project:'bj',owner:'bj:m',people:2,status:'已参加',createdAt:new Date('2026-11-01T12:00:00').getTime(),checkedAt:new Date('2026-12-04T12:00:00').getTime()}];
 const s=snap();assert.equal(s.activities.reservations,3);assert.equal(s.activities.accounts,2);assert.equal(s.activities.places,6);assert.equal(s.activities.checkins,2);assert.equal(s.activities.checkinPlaces,5);assert.equal(s.activities.records.find(a=>a.id==='c').memberId,null);
});
test('日期校验、含首尾期间、等长前期和按周趋势均提供明确范围',()=>{
 const {member,snap}=setup();member('first',{registeredAt:'2026-12-01'});member('last',{registeredAt:'2026-12-08'});member('before',{registeredAt:'2026-11-30'});const s=snap();assert.equal(s.start,range.start);assert.equal(s.end,range.end);assert.equal(s.period.previousStart,'2026-11-23');assert.equal(s.period.previousEnd,'2026-11-30');assert.equal(s.period.days,8);assert.equal(s.commerce.current.registrations,2);assert.equal(s.commerce.previous.registrations,1);assert.equal(s.commerce.weekly.reduce((n,w)=>n+w.registrations,0),2);assert.ok(s.commerce.weekly.every(w=>w.start&&w.end&&w.label));
 assert.throws(()=>snap({start:'2026-02-30'}),/日期/);assert.throws(()=>snap({start:'2026-12-09'}),/开始|范围/);assert.throws(()=>snap({project:'all'}),/项目/);
});
test('旧券缺少张数换算时对应状态张数保持未知，次卡自身到期仍可提醒',()=>{
 const {A,member,snap}=setup();member('m',{planIds:[],identity:'na',expiry:''});A.S.assets.push({id:'legacy',project:'bj',memberId:'m',templateId:'old',total:10,remaining:8,unit:'小时',validityMode:'fixed',expiry:'2026-12-10'},{id:'purchased',project:'bj',memberId:'m',passService:'swim',type:'次卡',total:5,remaining:3,unit:'次',expiry:'2026-12-11'});
 const s=snap();assert.equal(s.coupons.tickets,null);assert.equal(s.coupons.usable,null);assert.equal(s.coupons.remainingUses,11);assert.equal(s.coverage.couponTickets.known,0);assert.equal(s.reminders.coupon7.length,2);assert.equal(s.records.coupons.find(a=>a.id==='purchased').independentExpiry,true);
});
test('固定券同时保存日期和截止时间时以较早边界失效，缺失期初记录不假造历史存量',()=>{
 const {A,member,snap}=setup();member('m');A.S.assets.push({id:'ended',project:'bj',memberId:'m',templateId:'t',total:1,remaining:1,unit:'张',validityMode:'fixed',expiry:'2027-01-01',validUntil:'2026-12-07T23:59'});const s=snap();assert.equal(s.records.coupons[0].status,'expired');assert.equal(s.records.coupons[0].expiry,'2026-12-07');assert.equal(s.coverage.historicalStock.complete,false);
});
test('已支付记录缺少金额时保留未知与覆盖率，不把缺失金额当零元免费单',()=>{
 const {A,member,snap}=setup();member('m');A.S.orders.push({id:'missing-amount',project:'bj',memberId:'m',paid:true,status:'已完成',created:range.start});const s=snap();assert.equal(s.commerce.current.paidAmount,null);assert.equal(s.coverage.orderAmount.known,0);assert.equal(s.coverage.orderAmount.total,1);
});
test('单卡多卡与主副家庭均限有效会籍，名额仅统计显式继承关系',()=>{
 const {member,snap}=setup();member('owner',{family:['inherited','independent'],planIds:['P1','PD']});member('inherited',{v53Family:{holderId:'owner'}});member('independent',{identity:'mc'});member('disabled',{status:'停用',planIds:['P1','P2']});const s=snap();assert.equal(s.stock.singleCard,3);assert.equal(s.stock.multiCard,0);assert.equal(s.families.owners,2);assert.equal(s.families.inherited,1);assert.equal(s.families.one,1);assert.equal(s.families.zero,1);assert.equal(s.families.two,0);
});
test('消费及价格来源仅统计已支付正金额订单，零元核销不充当付费消费',()=>{
 const {A,member,snap}=setup();member('m');const o=(id,extra={})=>A.S.orders.push({id,project:'bj',memberId:'m',paid:true,status:'已完成',created:range.start,amount:1000,...extra});o('explicit',{priceSource:'member'});o('unknown');o('free',{amount:0,priceSource:'free'});o('pending',{paid:false,status:'待支付',priceSource:'member'});const s=snap();assert.equal(s.commerce.current.orders,2);assert.equal(s.commerce.priceSources.reduce((n,r)=>n+r.count,0),2);assert.deepEqual(plain(s.commerce.priceSummary),{memberOrders:1,memberMembers:1,unknownOrders:1});
});
test('确认活动名额不包含待付款和过期保留，核验人次按真实报名人数计',()=>{
 const {A,member,snap}=setup();member('m');const at=new Date('2026-12-03T12:00').getTime();A.S.v49Activities.reservations=[{id:'paid',project:'bj',owner:'bj:m',people:2,status:'待参加',createdAt:at},{id:'held',project:'bj',owner:'bj:m',people:3,status:'待支付',expiresAt:at+60000,createdAt:at},{id:'expired',project:'bj',owner:'bj:m',people:4,status:'待支付',expiresAt:at-60000,createdAt:at}];const s=snap();assert.equal(s.activities.reservations,1);assert.equal(s.activities.places,2);assert.equal(s.activities.accounts,1);
});
test('免费服务实际核验与多行扣券按同一订单合并事件，分类读取真实商品服务目录',()=>{
 const {A,member,snap}=setup();member('m');const service=A.services.find(s=>s.project==='bj');A.S.orders.push({id:'verified',project:'bj',memberId:'m',service:service.id,title:service.name,paid:true,amount:0,status:'已完成',created:'2026-11-01',verifiedAt:'2026-12-02 12:00'},{id:'free-no-coupon',project:'bj',memberId:'m',service:service.id,title:service.name,paid:true,amount:0,status:'已完成',created:'2026-11-01',verifiedAt:'2026-12-03 12:00'});A.v07.B.redemptions=[{id:'l1',project:'bj',memberId:'m',order:'verified',item:service.id,quantity:1,time:'2026-12-02 12:00'},{id:'l2',project:'bj',memberId:'m',order:'verified',item:service.id,quantity:2,time:'2026-12-02 12:00'}];const s=snap();assert.equal(s.usage.events,2);assert.equal(s.usage.records.length,2);assert.equal(s.usage.members,1);assert.equal(s.commerce.current.orders,0);assert.equal(s.charts.usage.find(c=>c.name===service.category).count,2);
});
test('商城等级只投影明确 mallLevel，会籍身份与 grade 不填补商城等级',()=>{
 const {member,snap}=setup();member('explicit',{mallLevel:'SVIP',grade:'会籍业主'});member('only-grade',{grade:'会籍儿童',identity:'mc'});const s=snap(),explicit=s.records.members.find(m=>m.id==='explicit'),absent=s.records.members.find(m=>m.id==='only-grade');assert.equal(explicit.mallLevel,'SVIP');assert.equal(explicit.grade,'会籍业主');assert.equal(absent.mallLevel,null);assert.equal(absent.grade,'会籍儿童');
});
test('历史会员价仅依明确价源识别，当前身份卡种报价和低价不能补历史快照',()=>{
 const {A,member,snap}=setup();member('m');A.S.orders.push({id:'implicit',project:'bj',memberId:'m',paid:true,amount:100,gross:1000,identity:'ma',planId:'P1',memberPrice:true,v53BenefitContext:{planId:'P1',memberId:'m'},created:range.start},{id:'explicit',project:'bj',memberId:'m',paid:true,amount:100,priceSource:'member',created:range.start},{id:'normal',project:'bj',memberId:'m',paid:true,amount:100,priceSource:'normal',created:range.start});const s=snap();assert.deepEqual(plain(s.commerce.priceSummary),{memberOrders:1,memberMembers:1,unknownOrders:1});assert.equal(s.records.orders.find(o=>o.id==='implicit').priceSource,'unknown');
});
test('固定券今日精确截止已过即失效，今日晚间生效前仍未生效',()=>{
 const {A,member,snap}=setup();member('m');const base={project:'bj',memberId:'m',templateId:'t',total:1,remaining:1,unit:'张',validityMode:'fixed',expiry:today};A.S.assets.push({...base,id:'midnight',validUntil:today+'T00:00'},{...base,id:'evening',validFrom:today+'T23:59',validUntil:today+'T23:59:59'},{...base,id:'date-only'});const s=snap({start:'2025-01-01',end:'2025-01-31'});assert.equal(s.records.coupons.find(a=>a.id==='midnight').status,'expired');assert.equal(s.records.coupons.find(a=>a.id==='evening').status,'pending');assert.equal(s.records.coupons.find(a=>a.id==='date-only').status,'usable');assert.equal(s.coupons.usable,1);assert.equal(s.coupons.pending,1);assert.equal(s.coupons.expired,1);assert.equal(s.reminders.coupon7.length,1);assert.equal(s.now,range.now);
});
test('精确生效截止时间按本地时刻比较，截止相等仍可用而过一毫秒即失效',()=>{
 const {A,member,snap}=setup();member('m');A.S.assets.push({id:'timed',project:'bj',memberId:'m',templateId:'t',total:1,remaining:1,unit:'张',validityMode:'fixed',expiry:today,validFrom:today+'T12:00',validUntil:today+'T18:00'});assert.equal(snap({now:new Date(today+'T11:59:59').getTime()}).records.coupons[0].status,'pending');assert.equal(snap({now:today+'T12:00:00'}).records.coupons[0].status,'usable');const until=new Date(today+'T18:00').getTime();assert.equal(snap({now:until}).records.coupons[0].status,'usable');assert.equal(snap({now:until+1}).records.coupons[0].status,'expired');assert.throws(()=>snap({now:'invalid'}),/时刻/);
});
test('未注入时刻时使用当前时钟，历史查询区间不会改变当前存量时刻',()=>{
 const {A}=setup(),before=Date.now(),s=A.v54OverviewModel.snapshot({project:'bj',start:'2020-01-01',end:'2020-01-31'}),after=Date.now();assert.ok(s.now>=before&&s.now<=after);assert.equal(s.today,A.v07.iso());
});
test('明确 purchaseOrder 识别自购来源，次卡类型本身不推断自购且保留发放来源',()=>{
 const {A,member,snap}=setup();member('m');const base={project:'bj',memberId:'m',type:'次卡',passService:'swim',total:5,remaining:3,unit:'次',expiry:'2027-01-01'};A.S.assets.push({...base,id:'purchase',purchaseOrder:'ORDER-123'},{...base,id:'purchase-with-source',purchaseOrder:'ORDER-456',source:'原购买流水'},{...base,id:'unproven'},{...base,id:'manual',source:'手动推送'},{...base,id:'auto',source:'会籍自动发放'});const s=snap(),source=id=>s.records.coupons.find(c=>c.id===id).source;assert.equal(source('purchase'),'自购');assert.equal(source('purchase-with-source'),'自购');assert.equal(source('unproven'),'券资产');assert.equal(source('manual'),'手动推送');assert.equal(source('auto'),'会籍自动发放');assert.equal(A.S.assets.find(a=>a.id==='purchase').source,undefined);
});
