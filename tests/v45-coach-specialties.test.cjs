const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
function fields(A,extra={}){const c=A.v21Coaches.rows()[0];return {id:c.id,name:c.name,categoryId:c.categoryId,baseServices:[c.baseService],price:'520',duration:'60',image:c.photo,status:c.status,introductionHtml:'<p>专项训练课程</p>',scheduleHtml:'<p>以商品预约配置为准</p>',...extra};}
const choices=html=>Array.from(html.matchAll(/<input type="checkbox" name="specialtyTags" value="([^"]*)"([^>]*)>/g),match=>({value:match[1],checked:/\bchecked\b/.test(match[2])}));

test('擅长方向使用普通复选框多选，本店分类和未知旧方向均可勾选',()=>{
 const {A,go}=load(),X=A.v21Coaches,c=X.rows()[0];delete c.specialtyTags;c.specialties='力量基础 · 稀有旧方向、动作控制';const html=go('M27?id='+c.id),options=choices(html);
 assert.match(html,/type="checkbox" name="specialtyTags"/);assert.doesNotMatch(html,/<input name="specialties"|<select[^>]*multiple|Ctrl/);assert.ok(options.length>=3);
 for(const label of ['力量基础','稀有旧方向','动作控制'])assert.ok(options.some(x=>x.value===label&&x.checked),label);
 for(const category of X.categories())assert.ok(options.some(x=>x.value===category.name),category.name);
});

test('多选保存数组与兼容展示文本，重载后回填并同步人员首页列表详情',()=>{
 const storage={},first=load([],{storage}),{A,go}=first,X=A.v21Coaches,c=X.rows()[0],tags=['力量训练','核心稳定'];A.forms['v21-coach-save'](fields(A,{specialtyTags:tags}));
 assert.deepEqual(Array.from(c.specialtyTags||[]),tags);assert.equal(c.specialties,tags.join(' · '));const staff=A.S.staff.find(p=>p.id===c.id);assert.equal(staff.specialties,c.specialties);assert.deepEqual(Array.from(staff.specialtyTags||[]),tags);
 for(const html of [go('M26'),go('U25'),go('U26?id='+c.id),X.card(c)])assert.ok(html.includes(c.specialties));
 const next=load([],{storage}),loaded=next.A.v21Coaches.read(c.id),options=choices(next.go('M27?id='+c.id));assert.deepEqual(Array.from(loaded.specialtyTags||[]),tags);assert.deepEqual(options.filter(x=>x.checked).map(x=>x.value),tags);
});

test('页签与提交均读取全部方向复选框，取消部分和全部选择可保留草稿',()=>{
 const {A,scope,go}=load(),c=A.v21Coaches.rows()[0],form={tagName:'FORM'},values=fields(A);let tags=['力量训练','核心稳定'];go('M27?id='+c.id);
 scope.document.querySelector=q=>q==='[data-form="v21-coach-save"]'?form:null;scope.FormData=class{constructor(){return Object.assign(Object.entries({...values,specialtyTags:tags.at(-1)}),{getAll:key=>key==='specialtyTags'?tags:key==='baseServices'?[c.baseService]:[]});}};
 A.actions['v25-coach-tab']({tab:'detail'});assert.deepEqual(Array.from(A.v25CoachEditor.draft().specialtyTags||[]),tags);assert.deepEqual(choices(A.views.M27()).filter(x=>x.checked).map(x=>x.value),tags);
 tags=['核心稳定'];A.actions['v25-coach-tab']({tab:'info'});assert.deepEqual(Array.from(A.v25CoachEditor.draft().specialtyTags||[]),tags);
 tags=[];A.actions['v25-coach-tab']({tab:'schedule'});assert.deepEqual(Array.from(A.v25CoachEditor.draft().specialtyTags||[]),[]);assert.equal(choices(A.views.M27()).filter(x=>x.checked).length,0);
 tags=['力量训练','核心稳定'];A.forms['v21-coach-save']({...values,specialtyTags:'序列化前旧值'},form);assert.deepEqual(Array.from(c.specialtyTags||[]),tags);
});

test('旧字符串按分隔符完整迁移，未知文案安全显示，候选与校验按店铺隔离',()=>{
 const {A,go}=load(),X=A.v21Coaches,c=X.rows()[0],foreign=A.S.v21Coaches.entries.find(row=>row.project!==A.S.project);delete c.specialtyTags;c.specialties='力量基础 · 独家旧方向、动作控制， 核心稳定 / 徒手平衡';foreign.specialties='外店独家方向';delete foreign.specialtyTags;
 const html=go('M27?id='+c.id),expected=['力量基础','独家旧方向','动作控制','核心稳定','徒手平衡'];assert.deepEqual(choices(html).filter(x=>x.checked).map(x=>x.value).sort(),[...expected].sort());assert.doesNotMatch(html,/外店独家方向/);
 X.save(fields(A));assert.deepEqual(Array.from(c.specialtyTags||[]),expected);assert.throws(()=>X.save(fields(A,{specialtyTags:['外店独家方向']})),/方向|本店/);
 A.forms['staff-save']({id:c.id,name:c.name,role:'健身教练',service:c.baseService,status:'启用',hours:'09:00—18:00',specialties:'传统手法 <script>alert(1)</script>'});const next=go('M27?id='+c.id);assert.match(next,/传统手法 &lt;script&gt;/);assert.doesNotMatch(next,/<script>alert\(1\)<\/script>/);
});

test('取消选项不被旧文本恢复，旧人员文本保存同步新数组，未修改方向则保留',()=>{
 const {A}=load(),X=A.v21Coaches,c=X.rows()[0];X.save(fields(A,{specialtyTags:['力量训练','核心稳定']}));const id=c.serviceId,staff=A.S.staff.find(p=>p.id===c.id);X.save(fields(A,{specialtyTags:['核心稳定']}));assert.deepEqual(Array.from(c.specialtyTags||[]),['核心稳定']);assert.equal(c.specialties,'核心稳定');
 A.forms['staff-save']({id:c.id,name:c.name,role:'健身教练',service:c.baseService,status:'启用',hours:'10:00—19:00',specialties:'人员旧方向、动作控制'});assert.deepEqual(Array.from(c.specialtyTags||[]),['人员旧方向','动作控制']);assert.deepEqual(Array.from(staff.specialtyTags||[]),['人员旧方向','动作控制']);
 X.save(fields(A,{specialtyTags:[]}));assert.deepEqual(Array.from(c.specialtyTags||[]),[]);assert.equal(c.specialties,'');assert.equal(staff.specialties,'');A.forms['staff-save']({id:c.id,name:c.name,role:'健身教练',service:c.baseService,status:'启用',hours:'10:00—19:00'});assert.deepEqual(Array.from(c.specialtyTags||[]),[]);assert.equal(c.specialties,'');assert.equal(c.serviceId,id);
});

test('方向多选存储失败保留草稿并回滚教练人员和商品，重试后才生效',()=>{
 const {A,scope,go}=load(),X=A.v21Coaches,c=X.rows()[0];X.save(fields(A,{specialtyTags:['力量训练']}));const staff=A.S.staff.find(p=>p.id===c.id),cfg=A.S.v02.v03.merchantServices[c.serviceId],before={coach:JSON.stringify(c),staff:JSON.stringify(staff),cfg:JSON.stringify(cfg)},save=A.save,messages=[];go('M27?id='+c.id);A.save=()=>false;A.toast=message=>messages.push(message);const draft=fields(A,{specialtyTags:['核心稳定']});
 assert.throws(()=>A.forms['v21-coach-save'](draft),/本地保存失败/);assert.equal(scope.location.hash,'#/M27?id='+c.id);assert.deepEqual(Array.from(A.v25CoachEditor.draft().specialtyTags||[]),['核心稳定']);assert.equal(JSON.stringify(c),before.coach);assert.equal(JSON.stringify(staff),before.staff);assert.equal(JSON.stringify(cfg),before.cfg);assert.equal(messages.length,0);
 A.save=save;A.forms['v21-coach-save'](draft);assert.deepEqual(Array.from(c.specialtyTags||[]),['核心稳定']);assert.equal(staff.specialties,'核心稳定');assert.equal(scope.location.hash,'#/M26');
});
