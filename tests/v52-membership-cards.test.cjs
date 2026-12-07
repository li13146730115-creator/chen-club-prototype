const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
function setup(options={}){
 const x=load([],options),{A}=x,M=A.v07,parent=A.v09.me(),p=M.plans()[1];
 parent.planIds=[p.id];
 const child={id:'CARD-CHILD',project:'bj',name:'同号儿童',phone:parent.phone,identity:'mc',expiry:'2099-12-31',joinDate:'2026-01-01',planIds:['CHILD-PLAN'],family:[]};
 A.S.v02.members.push(child);M.B.plans.push({id:'CHILD-PLAN',project:'bj',name:'儿童会员卡',status:'已发布',membership:true,items:[],couponIds:[]});
 return {...x,M,parent,child,C:A.membershipCards};
}
test('同手机号独立成人儿童卡及同一会员多卡均可选，默认仅一张',()=>{
 const {C,parent,A}=setup();assert.ok(C,'会员卡切换模型应已加载');
 assert.equal(C.list().length,2);assert.equal(C.current().memberId,parent.id);
 parent.planIds.push('V07-PLAN-bj-0');assert.equal(C.list().length,3);
 const h=A.v05.membership();assert.equal((h.match(/class="v09-wallet-card"/g)||[]).length,1);assert.match(h,/宸阖卡/);assert.match(h,/切换会员卡/);
 assert.doesNotMatch(h,/v52-card-footer|当前会员卡/);
 assert.match(h,/<div class="v05-member-card[^>]*>[\s\S]*data-action="v52-card-open"[\s\S]*v09-wallet-pocket/);
 for(const link of h.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g))assert.doesNotMatch(link[0],/<button\b/);
 const compact=A.v07Decoration.component({type:'membership',visible:true,v11Style:true,style:0});
 assert.match(compact,/<div class="v11-membership-compact[^>]*>[\s\S]*data-action="v52-card-open"/);assert.doesNotMatch(compact,/v52-card-footer|当前会员卡/);
});
test('切换儿童卡同步首页、我的、权益标题和会员码，账号不改变',()=>{
 const {A,C,child,go}=setup(),profile=JSON.stringify(A.S.profile),identity=A.S.identity;
 C.select(C.list().find(c=>c.memberId===child.id).key);
 assert.equal(C.current().planName,'儿童会员卡');assert.equal(JSON.stringify(A.S.profile),profile);assert.equal(A.S.identity,identity);
 for(const route of ['U01','U03','U12']){const h=go(route);assert.match(h,/儿童会员卡/);assert.doesNotMatch(h,/同号儿童|持卡人 ·/);assert.match(h,/v52-card-switch/);}
 let body;A.modal=(_title,h)=>{body=h;};A.actions['member-code']();assert.ok(body.includes(C.code()));assert.match(body,/儿童会员卡/);assert.match(body,/同号儿童/);
});
test('列表按完整手机号和会所隔离，不把其他家人的卡当同号卡',()=>{
 const {A,C,child,parent}=setup();parent.family=[child.id];child.phone='13912345678';assert.equal(C.list().length,1);
 child.phone=parent.phone;child.project='zx';assert.equal(C.list().length,1);
 A.S.profile.phone='';assert.equal(C.list().length,0);assert.equal(C.current(),null);
 A.S.profile.phone='19912345678';assert.equal(C.list().length,0);
});
test('无效卡可查看但不可选，当前卡解绑或过期后回退有效卡',()=>{
 for(const kind of ['expiry','future','disabled','plan','unbind']){
  const {C,child,M}=setup(),c=C.list().find(c=>c.memberId===child.id);C.select(c.key);
  if(kind==='expiry')child.expiry='2000-01-01';if(kind==='future')child.joinDate='2099-01-01';if(kind==='disabled')child.status='冻结';if(kind==='plan')M.B.plans.find(p=>p.id===c.planId).status='已下架';if(kind==='unbind')child.planIds=[];
  assert.notEqual(C.current()?.key,c.key,kind);assert.throws(()=>C.select(c.key),/不可用|不存在|无效/,kind);
 }
});
test('选择按手机号及会所记住，刷新可恢复且别的账号不继承',()=>{
 const storage={},x=setup({storage}),key=x.C.list().find(c=>c.memberId===x.child.id).key;x.C.select(key);
 const y=load([],{storage});assert.equal(y.A.membershipCards.current().key,key);
 y.A.S.project='zx';assert.notEqual(y.A.membershipCards.current()?.key,key);
 y.A.S.project='bj';y.A.S.profile.phone='13999999999';assert.equal(y.A.membershipCards.current(),null);
});
test('保存返回false或抛错时回滚选择，弹层不关闭',()=>{
 for(const mode of ['false','throw']){const {A,C,child}=setup(),before=C.current().key;A.save=()=>{if(mode==='throw')throw Error('存储异常');return false;};let closed=false;A.close=()=>{closed=true;};assert.throws(()=>C.select(C.list().find(c=>c.memberId===child.id).key),/保存|存储/);assert.equal(C.current().key,before);assert.equal(closed,false);}
});
test('弹层保留当前卡、有效期和儿童标记，卡上不显示持卡人姓名',()=>{
 const {A,C,child}=setup();child.expiry='2000-01-01';let h;A.modal=(_t,b)=>{h=b;};A.actions['v52-card-open']();
 assert.match(h,/当前使用/);assert.doesNotMatch(h,/同号儿童|林女士|持卡人/);assert.match(h,/有效至/);assert.match(h,/儿童/);assert.match(h,/disabled/);
 const before=JSON.stringify(A.S.profile);C.select(C.current().key);assert.equal(JSON.stringify(A.S.profile),before);
});
test('单卡仍可查看，无有效卡和游客不展示可使用的虚假卡码',()=>{
 const {A,C,parent,child}=setup();child.phone='13912345678';assert.equal(C.list().length,1);assert.match(A.v05.membership(),/切换会员卡/);
 parent.planIds=[];assert.equal(C.current(),null);assert.match(A.v05.membership(),/暂无会籍/);
 const compact=A.v07Decoration.component({type:'membership',visible:true,v11Style:true,style:0});assert.match(compact,/暂无会籍/);assert.doesNotMatch(compact,/单次体验卡|出示会员码|v52-card-switch/);
 let title;A.modal=t=>{title=t;};A.actions['member-code']();assert.equal(title,'暂无可用会员卡');
 A.S.guest=true;A.go=r=>{title=r;};A.actions['member-code']();assert.equal(title,'U02');
});
test('会员码按卡区分，实际员工扫码表单仅查询该持卡人本店订单',()=>{
 const {A,C,parent,child,go}=setup(),adult=C.code();C.select(C.list().find(c=>c.memberId===child.id).key);const code=C.code();assert.notEqual(code,adult);
 assert.equal(C.parseCode(code).memberId,child.id);A.S.orders.push({id:'CHILD-ORDER',project:'bj',memberId:child.id,user:child.name,title:'儿童课程专属预约',date:'2099-01-01',time:'10:00',paid:true,status:'待履约'});
 A.S.orders.push({id:'OTHER-LEGACY',project:'bj',user:child.name,phone:'13999999999',title:'别的同名客人预约',date:'2099-01-01',time:'10:00',paid:true,status:'待履约'});
 const formId=go('S05').match(/data-form="([^"]+)"/)[1];
 let body;A.modal=(_t,h)=>{body=h;};A.forms[formId]({code});assert.match(body,/儿童课程专属预约/);assert.doesNotMatch(body,/林女士|别的同名客人预约/);
 A.S.project='zx';assert.throws(()=>A.forms[formId]({code}),/项目|会所/);A.S.project='bj';child.planIds=[];assert.throws(()=>C.parseCode(code),/不可用|无效/);
});
test('切换展示卡不改活动账号报价及历史订单',()=>{
 const {A,C,child}=setup(),p=A.activityPricing,activity={project:'bj',priceEnabled:true,priceCents:5800,memberPrices:{'V07-PLAN-bj-1':3800,'CHILD-PLAN':0}},before=JSON.stringify(A.S.orders);
 const q=JSON.stringify(p.resolve(activity));C.select(C.list().find(c=>c.memberId===child.id).key);assert.equal(JSON.stringify(p.resolve(activity)),q);assert.equal(JSON.stringify(A.S.orders),before);
});
test('卡名和持卡人含HTML及替换符时仍显示安全的单张卡',()=>{
 const {A,C,child,M}=setup();child.name='$&<小宸>';M.B.plans.find(p=>p.id==='CHILD-PLAN').name='$&儿童卡<script>';
 C.select(C.list().find(c=>c.memberId===child.id).key);const h=A.v05.membership();
 assert.equal((h.match(/class="v09-wallet-card"/g)||[]).length,1);assert.ok(h.includes('$&amp;儿童卡&lt;script&gt;'));assert.ok(!h.includes('$&amp;&lt;小宸&gt;'));assert.doesNotMatch(h,/<script>/);
});
test('显式同号双卡演示使用独立档案，不改原会员资料且重复加载不重复建卡',()=>{
 const {A}=load(),before=JSON.stringify(A.S.v02.members),C=A.membershipCards;assert.ok(C);C.seedDemo();
 const rows=C.list();assert.equal(rows.length,2);assert.deepEqual(Array.from(rows,c=>c.planName).sort(),['儿童会员卡','宸阖卡'].sort());assert.equal(new Set(rows.map(c=>c.phone)).size,1);
 for(const m of JSON.parse(before))assert.equal(JSON.stringify(A.S.v02.members.find(x=>x.id===m.id)),JSON.stringify(m));
 const count=A.S.v02.members.length,plans=A.v07.B.plans.length;C.seedDemo();assert.equal(A.S.v02.members.length,count);assert.equal(A.v07.B.plans.length,plans);
});
