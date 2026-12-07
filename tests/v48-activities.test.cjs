const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
function valid(A,extra={}){return {project:A.S.project,name:'邻里阅读 · 新活动',image:'assets/home-tea.jpg',detail:'带一本喜欢的书，一起分享阅读时光。',eventDate:A.v08.days(A.v07.service('BJX15'))[2],eventTime:'16:00',eventEnd:'17:00',serviceId:'BJX15',variant:'standard',resource:'BJX15-1',address:'会所一层阅读空间',bookingStatus:'开放预约',status:'已发布',...extra};}
const manager=A=>{assert.ok(A.activityManager,'活动管理模型尚未注册');return A.activityManager;};

test('双后台可见活动入口按角色区分，编辑页固定当前会所与日历位置',()=>{
 const {A,go}=load();manager(A);
 for(const [list,edit,other] of [['A38','A39','M22'],['M22','M23','A38']]){
  const h=go(list),nav=h.match(/<aside class="mall-submenu">([\s\S]*?)<\/aside>/)?.[1]||'';
  assert.match(nav,new RegExp('href="#/'+list+'"'));assert.doesNotMatch(nav,new RegExp('href="#/'+other+'"'));
  assert.match(h,/活动管理/);assert.match(h,/活动日期|日期与时段/);
  const form=go(edit+'?kind=activity');assert.match(form,/data-v48-activity-form/);
  assert.match(form,/保存草稿/);assert.match(form,/预览/);assert.match(form,/发布活动/);
  assert.doesNotMatch(form,/归属项目（可多选）|name="display" type="text"/);
 }
});

test('只有名称的草稿保存到原数据，重载保留且业主不可见',()=>{
 const storage={},ctx=load([],{storage}),{A,go}=ctx,M=manager(A),before=A.S.v02.articles.length;
 const a=M.save({project:'bj',name:'只填标题的草稿',status:'草稿'});
 assert.equal(A.S.v02.articles.length,before+1);assert.equal(a.contentKind,'activity');assert.equal(a.display,'首页／活动日历');
 assert.ok(!A.v14Experience.eventRows().includes(a));assert.doesNotMatch(go('U37'),/只填标题的草稿/);
 assert.match(go('U28?id='+a.id),/下架|未发布/);
 assert.equal(load([],{storage}).A.S.v02.articles.find(x=>x.id===a.id).name,a.name);
});

test('发布校验必填项、日期和资源，失败不写入部分活动',()=>{
 const {A}=load(),M=manager(A);
 for(const extra of [{name:''},{image:'javascript:alert(1)'},{detail:''},{eventDate:'2026-02-31'},{eventTime:'25:00'},{eventEnd:'18:00'},{address:''},{serviceId:'ZX-FAKE'},{resource:'BJX01-1'},{variant:'不存在'},{status:'错误状态'},{bookingStatus:'无效'}]){
  const before=JSON.stringify(A.S.v02.articles);assert.throws(()=>M.save(valid(A,extra)));assert.equal(JSON.stringify(A.S.v02.articles),before);
 }
});

test('草稿发布、编辑和下架在首页组件、月历与详情使用同一记录',()=>{
 const {A,go}=load(),M=manager(A),a=M.save(valid(A,{name:'日历联动唯一标题',status:'草稿'}));
 const count=A.S.v02.articles.length;assert.doesNotMatch(M.homeHTML(),/日历联动唯一标题/);
 M.setStatus({id:a.id,project:'bj',status:'已发布'});
 assert.ok(A.v14Experience.eventRows().includes(a));assert.match(go('U37?month='+a.eventDate.slice(0,7)),/日历联动唯一标题/);
 assert.match(go('U28?id='+a.id),/日历联动唯一标题/);assert.match(M.homeHTML(),/日历联动唯一标题/);
 const same=M.save({...a,name:'更新后的活动标题'});assert.equal(same,a);assert.equal(A.S.v02.articles.length,count);
 M.setStatus({id:a.id,project:'bj',status:'草稿'});
 assert.doesNotMatch(M.homeHTML(),/更新后的活动标题/);assert.doesNotMatch(go('U37'),/更新后的活动标题/);
 assert.match(go('U28?id='+a.id),/下架|未发布/);
});

test('暂未开放预约的已发布活动仍可见并给出不可约原因',()=>{
 const {A,go}=load(),a=manager(A).save(valid(A,{bookingStatus:'暂未开放'}));
 assert.ok(A.v14Experience.eventRows().includes(a));assert.match(go('U28?id='+a.id),/活动预约暂未开放/);
 assert.doesNotMatch(A.views.U28(),/data-action="v14-event-book"/);
});

test('列表组合筛选名称日期状态，查询不会改活动数据',()=>{
 const {A}=load(),M=manager(A),a=M.save(valid(A,{name:'专项筛选标题',status:'草稿'})),before=JSON.stringify(A.S.v02.articles);
 assert.equal(M.list({q:'专项筛选',status:'草稿',from:a.eventDate,to:a.eventDate})[0],a);
 assert.equal(M.list({q:'专项筛选',status:'已发布'}).length,0);
 assert.equal(M.list({q:'专项筛选',from:'2099-01-01'}).length,0);
 assert.equal(JSON.stringify(A.S.v02.articles),before);
 assert.throws(()=>M.list({from:'2026-12-10',to:'2026-12-01'}),/日期/);
});

test('切换会所后旧表单、伪造ID和跨店活动操作被拒绝',()=>{
 const {A}=load(),M=manager(A),a=M.save(valid(A)),before=JSON.stringify(a);A.S.project='zx';
 assert.throws(()=>M.save({...a,name:'不该保存'}),/切换|本会所/);
 assert.throws(()=>M.setStatus({id:a.id,project:'bj',status:'草稿'}),/切换|本会所/);
 assert.throws(()=>M.save({...a,project:'zx'}),/本会所/);
 assert.throws(()=>M.save({project:'zx',id:'FAKE',name:'不存在',status:'草稿'}),/不存在/);
 assert.equal(JSON.stringify(a),before);assert.ok(!M.list().includes(a));
});

test('结束时间按套餐时长计算且拒绝跨日',()=>{
 const {A}=load(),M=manager(A);assert.equal(M.endTime('BJX19','standard','09:00'),'11:00');
 assert.equal(M.endTime('BJX20','long','09:00'),'13:00');
 assert.throws(()=>M.endTime('BJX19','standard','23:00'),/跨日/);
});

test('有关联订单的活动锁定场次，但可更新图文或下架且保留订单',()=>{
 const {A}=load(),M=manager(A),a=M.save(valid(A));
 A.S.orders.push({id:'V48-ORDER',project:'bj',activityId:a.id,status:'待履约',date:a.eventDate,time:a.eventTime});
 assert.equal(M.hasOrders(a),true);
 for(const extra of [{eventDate:'2027-01-03'},{serviceId:'BJX01'},{variant:'high'},{resource:'BJX15-2'},{eventTime:'17:00',eventEnd:'18:00'}])assert.throws(()=>M.save({...a,...extra}),/已有预约|场次/);
 M.save({...a,name:'修改图文'});M.setStatus({id:a.id,project:'bj',status:'草稿'});
 assert.equal(A.S.orders.find(x=>x.id==='V48-ORDER').date,a.eventDate);assert.equal(a.name,'修改图文');
});

test('本地保存失败回滚已有活动和新增记录',()=>{
 const {A,scope}=load(),M=manager(A),a=M.save(valid(A)),before=JSON.stringify(a),count=A.S.v02.articles.length;
 scope.localStorage.setItem=()=>{throw Error('QuotaExceededError');};
 assert.throws(()=>M.save({...a,name:'保存失败'}),/保存失败/);assert.equal(JSON.stringify(a),before);
 assert.throws(()=>M.save(valid(A,{name:'新增失败'})),/保存失败/);assert.equal(A.S.v02.articles.length,count);
});

test('预览读取未保存内容且安全转义，不发布也不写本地存储',()=>{
 const {A,go}=load(),M=manager(A);go('A39');const before=JSON.stringify(A.S);
 const h=M.previewHTML(valid(A,{name:'未保存 <script>内容</script>'}));
 assert.match(h,/预览/);assert.match(h,/未保存 &lt;script&gt;/);assert.doesNotMatch(h,/<script>/);
 assert.doesNotMatch(h,/v14-event-book|确认支付/);assert.equal(JSON.stringify(A.S),before);
});

test('上传只更新当前表单，忽略旧读取和切店回调，失败保留图片',()=>{
 const {A,scope,go}=load(),M=manager(A);go('A39');const readers=[];
 scope.FileReader=class{constructor(){readers.push(this);}readAsDataURL(){}finish(value){this.result=value;this.onload();}};
 const value={value:'assets/home-tea.jpg'},image={src:value.value},status={textContent:''},buttons=[{disabled:false}],form={isConnected:true,dataset:{v48Project:'bj'},elements:{image:value},querySelector:q=>q==='[data-v19-content-preview]'?image:q==='[data-v19-content-upload-status]'?status:null,querySelectorAll:()=>buttons};
 const field={files:[{name:'封面.png',type:'image/png',size:10}],form,value:'x'};
 M.upload(field);assert.equal(buttons[0].disabled,true);M.upload(field);readers[0].finish('data:image/png;base64,b2xk');assert.equal(value.value,'assets/home-tea.jpg');
 readers[1].finish('data:image/png;base64,bmV3');assert.equal(value.value,'data:image/png;base64,bmV3');assert.equal(buttons[0].disabled,false);
 M.upload(field);A.S.project='zx';readers[2].finish('data:image/png;base64,b2xk');assert.equal(value.value,'data:image/png;base64,bmV3');
 A.S.project='bj';field.files=[{name:'x.svg',type:'image/svg+xml',size:10}];M.upload(field);assert.match(status.textContent,/JPG|PNG|WebP/);assert.equal(value.value,'data:image/png;base64,bmV3');
});

test('新增页面和活动页均有独立的查看规则内容与证据',()=>{
 const {A}=load();manager(A);
 for(const id of ['A38','A39','M22','M23']){const r=A.v47PageRules.resolve(id);assert.ok(r,id);assert.ok(r.sections.length>=2);assert.ok(r.evidence.some(x=>x.file.startsWith('v48-')));}
});

test('旧内容发布入口同样拒绝不完整活动，旧保存失败必须回滚',()=>{
 const {A,go,scope}=load(),M=manager(A),a=M.save(valid(A,{status:'草稿',image:'',detail:''}));
 go('A16');assert.throws(()=>A.actions['v03-article-toggle']({id:a.id}),/封面|详情/);assert.equal(a.status,'草稿');
 const full=M.save({...a,...valid(A)}),before=JSON.stringify(full);go('A22?id='+full.id);
 scope.localStorage.setItem=()=>{throw Error('QuotaExceededError');};
 assert.throws(()=>A.forms['v03-article-save']({...full,name:'旧入口不能部分保存'}),/保存失败/);
 assert.equal(JSON.stringify(full),before);assert.match(scope.location.hash,/A22/);
});

test('新表单用回车提交时采用当前提交按钮意图，编辑器服务名称区分私教',()=>{
 const {A,go}=load();manager(A);const h=go('A39');
 assert.match(h,/健身房 · 私教课/);
 assert.equal(typeof A.activityManager.submitIntent,'function');
 const status={value:'草稿'},form={elements:{status}},submitter={dataset:{v48Intent:'已发布'}};
 A.activityManager.submitIntent(form,submitter);assert.equal(status.value,'已发布');
 A.activityManager.submitIntent(form,{dataset:{v48Intent:'草稿'}});assert.equal(status.value,'草稿');
});

test('首页周历活动日期标记随发布下架同步且保持原位置',()=>{
 const {A,go}=load(),M=manager(A),f=valid(A),date=f.eventDate,count=A.v14Experience.eventRows().filter(a=>a.eventDate===date).length;
 const mark=n=>'aria-label="'+Number(date.slice(5,7))+'月'+Number(date.slice(8))+'日，'+n+'项活动"';
 let h=go('U01');assert.match(h,/v51-week-calendar/);const before=h.indexOf('v49-calendar-component'),today=h.indexOf('component-today');assert.ok(before>today);
 const a=M.save(f);A.actions['v49-calendar-day']({id:'v49-default-bj',day:date});h=go('U01');assert.ok(h.includes(mark(count+1)));
 M.setStatus({id:a.id,project:'bj',status:'草稿'});h=go('U01');assert.ok(h.includes(mark(count)));assert.doesNotMatch(h,new RegExp(a.name));assert.doesNotMatch(go('U05'),/v14-calendar-entry/);
});

test('编辑已发布活动只提供保存修改，下架须走列表确认流程',()=>{
 const {A,go}=load(),M=manager(A),a=M.save(valid(A));const h=go('A39?id='+a.id);
 assert.match(h,/保存修改/);assert.doesNotMatch(h,/>保存草稿<\/button>/);
 let modal='';A.modal=(title,html)=>modal=html;A.actions['v48-activity-toggle']({id:a.id,project:'bj'});
 assert.equal(a.status,'已发布');assert.match(modal,/确认下架/);
});
