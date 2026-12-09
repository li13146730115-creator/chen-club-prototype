const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const setup=()=>load();
function selected(A,type){const c=A.v11Decoration.draft('home').components.find(c=>c.type===type);assert.ok(c);A.actions['v07-decor-select']({id:c.id});return c;}
function readers(scope){const originals=[];scope.FileReader=class{readAsDataURL(file){originals.push(file);this.result=file.data;this.onload();}};return originals;}
const image=(label,size=12*1024*1024)=>({name:label+'.png',type:'image/png',size,data:'data:image/png;base64,'+Buffer.from(label).toString('base64')});

test('轮播支持多选原图且超过10MB不压缩，按选择顺序载入并保留逐图链接',async()=>{
 const {A,go,scope}=setup();go('A10');const c=selected(A,'banner');c.slides[0].link='#/U05';c.slides[1].link='#/U03';
 assert.equal(A.v11Decoration.validateUpload(image('large')),true);assert.equal(typeof A.v11Decoration.uploadFiles,'function');
 const files=[image('first'),image('second')],reads=readers(scope);await A.v11Decoration.uploadFiles(files);
 assert.deepEqual(Array.from(c.slides,s=>s.image),files.map(f=>f.data));assert.deepEqual(reads,files);assert.equal(c.slides[0].link,'#/U05');assert.equal(c.slides[1].link,'#/U03');
 const h=go('A10');assert.match(h,/<input[^>]+name="v53-banner-batch"[^>]+multiple/);assert.doesNotMatch(h,/2MB以内|10MB以内/);
 A.actions['v07-decor-publish']();assert.match(go('U01'),new RegExp(files[0].data));
});

test('轮播排序与删除移动图片链接整项，至少保留一张',()=>{
 const {A,go}=setup();go('A10');const c=selected(A,'banner');c.slides=[0,1,2].map(i=>({image:'assets/test-'+i+'.jpg',title:'标题'+i,link:'#/U06?id='+i}));
 assert.equal(typeof A.actions['v53-banner-move'],'function');A.actions['v53-banner-move']({index:2,step:-1});assert.equal(c.slides[1].link,'#/U06?id=2');
 A.actions['v53-banner-delete']({index:0});assert.equal(c.slides.length,2);assert.equal(c.slides[0].title,'标题2');A.actions['v53-banner-delete']({index:1});assert.throws(()=>A.actions['v53-banner-delete']({index:0}),/至少.*一张/);
});

test('原图读取或本地保存失败保留原轮播，发布失败不产生假快照和成功提示',async()=>{
 const {A,go,scope}=setup();go('A10');const c=selected(A,'banner'),before=JSON.stringify(c);readers(scope);A.save=()=>false;const messages=[];A.toast=m=>messages.push(m);
 assert.equal(typeof A.v11Decoration.uploadFiles,'function');await assert.rejects(()=>A.v11Decoration.uploadFiles([image('failure')]),/本地.*保存|存储/);assert.equal(JSON.stringify(c),before);
 assert.throws(()=>A.actions['v07-decor-save'](),/保存|存储/);assert.throws(()=>A.actions['v07-decor-publish'](),/保存|存储/);assert.equal(A.S.decoration.published['bj-home'],undefined);assert.ok(!messages.some(m=>/已保存|已发布/.test(m)));
});

test('首页新增日历默认当月摘要，显示跨周活动数量并跳完整U37，原周历保留',()=>{
 const {A,go}=setup();go('A10');A.actions['v07-decor-add']({type:'calendar'});const c=A.v11Decoration.draft('home').components.filter(c=>c.type==='calendar').at(-1);
 assert.equal(c.style,2);const a=A.S.v02.articles.find(a=>a.id==='V49-ACT-bj-0'),now=A.v07.iso(),month=now.slice(0,7),day='01';
 A.activityManager.save({...a,eventDate:month+'-'+day,bookingStart:month+'-01T00:00',bookingEnd:month+'-'+day+'T12:00'});const h=A.activityCalendar.component(c,false);
 assert.match(h,/v53-month-summary/);assert.doesNotMatch(h,/v51-week-calendar/);assert.ok(h.includes(a.name));assert.match(h,new RegExp('#/U37\\?month='+month));
 A.forms['v11-decor-content']({count:'1',activityMode:'month',more:'yes'});assert.equal(c.count,1);A.actions['v11-decor-style']({value:0});assert.match(A.activityCalendar.component(c,false),/v51-week-calendar/);
 A.actions['v11-decor-style']({value:1});assert.match(A.activityCalendar.component(c,false),/v49-activity-covers/);
});

test('会籍卡按卡种颜色在首页、我的及切换列表一致，卡面无姓名且保留卡内切换',()=>{
 const {A,go}=setup(),C=A.membershipCards;C.seedDemo();const current=C.current(),plan=A.v07.B.plans.find(p=>p.id===current.planId);plan.backgroundColor='#123456';
 assert.equal(C.current().backgroundColor,'#123456');const home=go('U01'),mine=go('U12');assert.match(home,/--v53-card-bg:#123456/);assert.match(mine,/--v53-card-bg:#123456/);
 const card=A.v05.membership();assert.match(card,/v52-card-switch-inside/);assert.doesNotMatch(card,new RegExp(A.E(current.holder)));let modal='';A.modal=(_,body)=>modal=body;A.actions['v52-card-open']();assert.match(modal,/--v53-card-bg:#123456/);
 plan.backgroundColor='red;position:fixed';assert.doesNotMatch(A.v05.membership(),/red;position/);
});

test('统一组件库保留原decoration.js全部类型，旧商城组件配置、渲染、发布和重载不丢失',()=>{
 const storage={},ctx=load([],{storage}),{A,go}=ctx;go('A10');const h=go('A10');for(const type of Object.keys(A.decor.kinds))assert.ok(h.includes('data-type="'+type+'"'),type+' 缺少入口');
 for(const type of ['goods','service','course','venue','space','benefits','cardpack','quick','culture','exclusive','assistance']){
  A.actions['v07-decor-add']({type});const c=A.v11Decoration.draft('home').components.at(-1);assert.equal(c.type,type);assert.ok(A.decor.component(c,true,true).length,type+' 缺少真实渲染');
  A.forms['v11-decor-content']({title:'保留'+type,count:'2',more:'yes'});assert.equal(c.title,'保留'+type);
 }
 A.actions['v07-decor-publish']();for(const type of ['goods','quick','exclusive','assistance'])assert.ok(A.S.decoration.published['bj-home'].components.some(c=>c.type===type));
 const next=load([],{storage});for(const type of ['goods','quick','exclusive','assistance'])assert.ok(next.A.v11Decoration.draft('home').components.some(c=>c.type===type));
});

test('近期预约一条两样式可更多与撤销，今日可约和私教遵守数量边界',()=>{
 const {A,go}=setup();go('A10');const c=selected(A,'appointment'),source=A.v07UI.bookingRows().find(o=>o.paid&&o.status==='待履约');assert.ok(source,'fixture预约');source.date=A.v07.iso();
 const one=A.decor.component({...c,style:0},true,true),two=A.decor.component({...c,style:1},true,true);assert.match(one,/data-action="v04-cancel"/);assert.match(one,/#\/U10/);assert.match(two,/v53-recent-ticket/);assert.equal((one.match(/data-action="v04-cancel"/g)||[]).length,1);
 const today=selected(A,'today');A.forms['v11-decor-content']({count:'1'});assert.equal((A.decor.component(today,true,true).match(/class="home-today-card"/g)||[]).length,1);
 assert.throws(()=>A.forms['v11-decor-content']({count:'13'}),/数量/);selected(A,'people');assert.throws(()=>A.forms['v11-decor-content']({count:'13'}),/数量/);
});

test('单张替换保留其他轮播，原图读取失败、非图及超过5张整批拒绝',async()=>{
 const {A,go,scope}=setup();go('A32');const c=A.v11Decoration.draft('services').components[0];A.actions['v11-banner-count']({value:2});c.slides[1].link='#/U03';const first=c.slides[0].image;readers(scope);await A.v11Decoration.uploadFiles([image('single')],{index:1});assert.equal(c.slides[0].image,first);assert.equal(c.slides[1].image,image('single').data);assert.equal(c.slides[1].link,'#/U03');
 const before=JSON.stringify(c);await assert.rejects(()=>A.v11Decoration.uploadFiles(Array.from({length:6},(_,i)=>image(String(i)))),/1—5/);await assert.rejects(()=>A.v11Decoration.uploadFiles([{type:'text/html',size:1}]),/图片/);
 scope.FileReader=class{readAsDataURL(){this.onerror();}};await assert.rejects(()=>A.v11Decoration.uploadFiles([image('read-error')]),/读取失败/);assert.equal(JSON.stringify(c),before);
});

test('删除已保存的旧组件不会被启动兼容副本复活，其他组件来源配置继续保留',()=>{
 const storage={},ctx=load([],{storage}),{A,go}=ctx;go('A10');A.actions['v07-decor-add']({type:'exclusive'});const c=A.v11Decoration.draft('home').components.at(-1);A.actions['v07-decor-publish']();A.actions['v07-decor-delete']({id:c.id});A.actions['v07-decor-publish']();const next=load([],{storage});assert.ok(!next.A.v11Decoration.draft('home').components.some(x=>x.id===c.id));assert.ok(!next.A.S.decoration.published['bj-home'].components.some(x=>x.id===c.id));
});

test('会所生活两种固定图文结构及今日可约两种预约入口继续可配置',()=>{
 const {A,go}=setup();go('A10');const story=selected(A,'content');A.actions['v11-decor-style']({value:0});assert.match(A.decor.component(story,true,true),/v11-story-cover/);A.actions['v11-decor-style']({value:1});assert.match(A.decor.component(story,true,true),/v11-story-split/);
 const today=selected(A,'today');for(const style of [0,1]){A.actions['v11-decor-style']({value:style});const h=A.decor.component(today,true,true);assert.match(h,/#\/U06\?id=/);assert.match(h,/立即预约/);assert.match(h,new RegExp('variant-'+style));}
});

test('旧身心健康未主动选样式时保留归一化样式一，月摘要样式二也保留',()=>{
 const {A}=setup(),wellness={...A.decor.create('wellness'),style:0};assert.equal(A.v07Decoration.normalize({components:[wellness]}).components[0].style,1);const calendar={...A.decor.create('calendar'),style:2};assert.equal(A.v07Decoration.normalize({components:[calendar]}).components[0].style,2);
});
