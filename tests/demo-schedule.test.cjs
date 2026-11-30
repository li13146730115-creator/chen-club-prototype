const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const plain=x=>JSON.parse(JSON.stringify(x));
function clock(scope,day){const RealDate=Date;scope.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[day+'T10:00:00+08:00']));}static now(){return new RealDate(day+'T10:00:00+08:00').getTime();}};}
function future(A,n=20){return A.v07.iso(new Date(Date.now()+n*86400000));}

test('旧演示预约过期后自动顺延，首页、服务、预约列表和凭证读取同一条数据',()=>{
 const{A,go,scope}=load(),day=future(A),before=plain(A.S.orders),order=A.S.orders.find(o=>o.id==='CUSTOMER-BJX01-0'),count=A.S.orders.length;
 clock(scope,day);A.customerDemo.migrate(A.S);
 assert.ok(order.date>day,'未操作的待履约样单应更新至未来日期');assert.equal(A.S.orders.length,count);
 for(const route of ['U01','U05']){const h=go(route);assert.ok(h.includes(A.href('U09',{id:order.id})));assert.ok(h.includes('datetime="'+order.date+'"'));}
 assert.ok(go('U10').includes(A.href('U09',{id:order.id})));
 const voucher=go('U09?id='+order.id);assert.ok(voucher.includes(order.date));assert.doesNotMatch(voucher,/预约时段已结束|凭证已失效/);
 for(const o of before.filter(o=>o.status!=='待履约'||!o.customerDemo||!/^CUSTOMER-(BJX|ZJX)/.test(o.id)))assert.deepEqual(plain(A.S.orders.find(x=>x.id===o.id)),o);
 const after=JSON.stringify(A.S.orders);A.customerDemo.migrate(A.S);assert.equal(JSON.stringify(A.S.orders),after,'同日重载不得重复改动');
 clock(scope,future(A,50));A.customerDemo.migrate(A.S);assert.ok(order.date>A.v07.iso(),'后续日期仍可展示演示预约');
});

test('顺延仅处理未操作系统样单，保留改期、已核销、取消、退款及手工订单',()=>{
 const{A,scope}=load(),rows=['CUSTOMER-BJX01-0','CUSTOMER-BJX02-0','CUSTOMER-BJX03-0','CUSTOMER-BJX04-0','CUSTOMER-BJX05-0'].map(id=>A.S.orders.find(o=>o.id===id));
 rows[0].date='2026-01-02';rows[1].status='已完成';rows[2].status='已取消';rows[3].refundPending={status:'待审核',amount:100};
 A.S.logs.push({id:'KEEP-LOG',action:'预约改期',detail:rows[4].id+' · 用户修改'});
 const custom={...plain(rows[0]),id:'CY-USER-KEEP',customerDemo:false};A.S.orders.push(custom);
 const before=[...rows,custom].map(plain);clock(scope,future(A));A.customerDemo.migrate(A.S);
 for(const o of before)assert.deepEqual(plain(A.S.orders.find(x=>x.id===o.id)),o,o.id);
 assert.equal(A.S.orders.find(o=>o.id==='CUSTOMER-BJX01-1').status,'已完成');
});

test('没有排期标记的旧缓存可恢复近期预约，用户改过日期的样例不移动',()=>{
 const storage={},first=load([],{storage}),A=first.A;
 for(const o of A.S.orders.filter(o=>/^CUSTOMER-(?:BJX|ZJX)\d+-[04]$/.test(o.id))){
  const i=Number(o.id.slice(-1));o.created='2026-11-14 10:00';o.date=i===0?'2026-11-17':'2026-11-21';delete o.demoScheduleBaseline;
 }
 const changed=A.S.orders.find(o=>o.id==='CUSTOMER-BJX02-0');changed.date='2026-11-19';const before=plain(changed);A.save();
 const second=load([],{storage}),order=second.A.S.orders.find(o=>o.id==='CUSTOMER-BJX01-0');
 assert.ok(order.date>second.A.v07.iso());assert.ok(second.go('U01').includes('datetime="'+order.date+'"'));
 assert.deepEqual(plain(second.A.S.orders.find(o=>o.id===changed.id)),before);
 const count=second.A.S.orders.length,third=load([],{storage});assert.equal(third.A.S.orders.length,count);assert.equal(third.A.S.orders.find(o=>o.id===order.id).date,order.date);
});
