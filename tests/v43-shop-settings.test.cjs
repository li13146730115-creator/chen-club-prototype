const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const valid=(project='bj',extra={})=>({project,name:'王管家',phone:'13912345678',startTime:'08:30',endTime:'20:30',eyebrow:'会所专属服务',intro:'预约咨询 · 到场协助',qrTitle:'添加会所管家企业微信',qrHint:'长按识别，联系您的管家',qrImage:'data:image/png;base64,aW1hZ2U=',preview:'yes',...extra});
function fixture(ctx,files){
 const {A,scope}=ctx,readers=[],image={src:'assets/contact-wecom-bj-preview.png',hidden:false},value={value:'assets/contact-wecom-bj-preview.png'},status={textContent:''},submit={disabled:false};
 const f={isConnected:true,dataset:{v43Project:A.S.project},elements:{qrImage:value},querySelector:s=>s==='[data-v43-qr-preview]'?image:s==='[data-v43-upload-status]'?status:s==='button[type="submit"]'?submit:null};
 const field={form:f,files,value:'selected'};
 scope.FileReader=class{constructor(){readers.push(this);}readAsDataURL(){}finish(data='data:image/png;base64,aW1hZ2U='){this.result=data;this.onload();}};
 return {field,form:f,image,value,status,submit,readers};
}

test('运营与商家设置均有店铺基本信息，独立联系会所Tab且角色菜单不重复',()=>{
 const {A,go}=load();assert.ok(A.clubContact,'缺少共享联系配置');
 for(const route of ['A37','M31']){
  const h=go(route+'?tab=contact');assert.match(h,/v43-shop-settings/);
  assert.match(h,/role="tab"[^>]*>基础信息<\/button>/);assert.match(h,/role="tab"[^>]*aria-selected="true"[^>]*>联系会所<\/button>/);
  const submenu=h.match(/<aside class="mall-submenu">([\s\S]*?)<\/aside>/)?.[1]||'';
  assert.match(submenu,new RegExp('href="#/'+route+'"'));
  assert.doesNotMatch(submenu,new RegExp('href="#/'+(route==='A37'?'M31':'A37')+'"'));
  for(const field of ['project','name','phone','startTime','endTime','eyebrow','intro','qrTitle','qrHint','qrImage','preview'])assert.ok(h.includes('name="'+field+'"'),field);
  assert.match(h,/type="file"[^>]*name="v43-contact-image"/);assert.match(h,/保存配置/);
 }
});

test('编辑默认读取当前U14资料，浏览编辑器不会写配置',()=>{
 const {A,go}=load();const before=JSON.stringify(A.S.configs);go('A37?tab=contact');
 const d=A.clubContact.draft();assert.equal(d.name,'陈管家');assert.equal(d.startTime,'09:00');assert.equal(d.endTime,'21:00');assert.equal(d.preview,true);
 assert.equal(JSON.stringify(A.S.configs),before);assert.match(go('U14'),/工作时间：09:00-21:00/);
});

test('保存全部联系配置同步U14并在重载后保留',()=>{
 const storage={},ctx=load([],{storage}),{A,go}=ctx;go('A37?tab=contact');A.forms['v43-contact-save'](valid());
 const html=go('U14');for(const text of ['王管家','工作时间：08:30-20:30','会所专属服务','预约咨询 · 到场协助','添加会所管家企业微信','长按识别，联系您的管家'])assert.ok(html.includes(text),text);
 assert.match(html,/src="data:image\/png;base64,aW1hZ2U="/);assert.doesNotMatch(html,/href="tel:/);
 const next=load([],{storage});assert.match(next.go('U14'),/王管家/);assert.match(next.go('M31?tab=contact'),/value="08:30"/);
});

test('联系配置按店铺隔离，旧店铺表单不能覆盖新店铺',()=>{
 const {A,go}=load();go('A37');A.forms['v43-contact-save'](valid());const bj=JSON.stringify(A.S.configs['club-contact-bj']);
 A.S.project='zx';go('A37?tab=contact');assert.equal(A.clubContact.draft().name,'林管家');
 assert.throws(()=>A.forms['v43-contact-save'](valid('bj')),/店铺已切换/);
 A.forms['v43-contact-save'](valid('zx',{name:'紫京管家'}));assert.equal(JSON.stringify(A.S.configs['club-contact-bj']),bj);
 A.S.project='zj';assert.match(go('U14'),/周管家/);assert.doesNotMatch(go('U14'),/紫京管家|王管家/);
});

test('表单校验拒绝非法姓名电话时间与图片，不写部分配置',()=>{
 const {A,go}=load();go('A37?tab=contact');const before=JSON.stringify(A.S.configs);
 for(const [extra,error] of [[{name:''},/姓名/],[{phone:'123'},/手机号/],[{startTime:'25:00'},/时间/],[{startTime:'22:00',endTime:'21:00'},/结束时间/],[{qrImage:'javascript:alert(1)'},/企微码/],[{qrTitle:''},/提示/]]){
  assert.throws(()=>A.forms['v43-contact-save'](valid('bj',extra)),error);assert.equal(JSON.stringify(A.S.configs),before);
 }
});

test('切Tab保留未保存输入，切店不携带旧草稿',()=>{
 const ctx=load(),{A,go,scope}=ctx;go('A37?tab=contact');const f=valid('bj',{name:'草稿工作人员'});
 scope.document.querySelector=q=>q==='[data-form="v43-contact-save"]'?{}:null;scope.FormData=class{constructor(){return Object.entries(f);}};
 A.actions['v43-settings-tab']({tab:'base'});assert.equal(A.clubContact.draft().name,f.name);assert.equal(A.S.configs['club-contact-bj'],undefined);
 A.actions['v43-settings-tab']({tab:'contact'});assert.match(A.views.A37(),/草稿工作人员/);
 A.S.project='zx';go('A37?tab=contact');assert.equal(A.clubContact.draft().name,'林管家');
});

test('取消演示标识后真实配置电话可拨打，内容正确转义',()=>{
 const {A,go}=load();go('M31?tab=contact');A.forms['v43-contact-save'](valid('bj',{preview:undefined,name:'王<管家>',qrTitle:'添加"企业微信"'}));
 const html=go('U14');assert.match(html,/href="tel:13912345678"/);assert.match(html,/王&lt;管家&gt;/);assert.doesNotMatch(html,/展示资料/);
});

test('二维码上传仅更新草稿，保存后才进入U14且读取中不允许提交',()=>{
 const ctx=load(),{A,go}=ctx;go('A37?tab=contact');const f=fixture(ctx,[{name:'企微.png',type:'image/png',size:100}]);
 A.clubContact.upload(f.field);assert.equal(f.submit.disabled,true);assert.throws(()=>A.forms['v43-contact-save'](valid(),f.form),/读取/);
 assert.equal(A.S.configs['club-contact-bj'],undefined);f.readers[0].finish();assert.equal(f.value.value,'data:image/png;base64,aW1hZ2U=');assert.equal(f.image.src,f.value.value);assert.equal(f.submit.disabled,false);
 assert.equal(A.S.configs['club-contact-bj'],undefined);A.forms['v43-contact-save'](valid('bj',{qrImage:f.value.value}),f.form);assert.equal(A.S.configs['club-contact-bj'].qrImage,f.value.value);
});

test('拒绝多图大图和不支持格式，读取失败保留原图',()=>{
 for(const files of [[{name:'1.png',type:'image/png',size:1},{name:'2.png',type:'image/png',size:1}],[{name:'big.png',type:'image/png',size:2097153}],[{name:'x.svg',type:'image/svg+xml',size:1}]]){
  const ctx=load();ctx.go('M31?tab=contact');const f=fixture(ctx,files);ctx.A.clubContact.upload(f.field);assert.equal(f.readers.length,0);assert.equal(f.value.value,'assets/contact-wecom-bj-preview.png');assert.match(f.status.textContent,/一张|2 MB|JPG/);
 }
 const ctx=load();ctx.go('M31?tab=contact');const f=fixture(ctx,[{name:'q.png',type:'image/png',size:1}]);ctx.A.clubContact.upload(f.field);f.readers[0].onerror();assert.equal(f.value.value,'assets/contact-wecom-bj-preview.png');assert.equal(f.submit.disabled,false);assert.match(f.status.textContent,/失败/);
});

test('上传仅接受最新结果，离开店铺后旧回调不写新草稿',()=>{
 const ctx=load(),{A,go}=ctx;go('A37?tab=contact');const f=fixture(ctx,[{name:'q.png',type:'image/png',size:1}]);
 A.clubContact.upload(f.field);A.clubContact.upload(f.field);f.readers[0].finish('data:image/png;base64,b2xk');assert.equal(f.value.value,'assets/contact-wecom-bj-preview.png');
 f.readers[1].finish('data:image/png;base64,bmV3');assert.equal(f.value.value,'data:image/png;base64,bmV3');
 A.clubContact.upload(f.field);A.S.project='zx';go('A37?tab=contact');f.readers[2].finish();assert.equal(A.clubContact.draft().name,'林管家');assert.notEqual(A.clubContact.draft().qrImage,'data:image/png;base64,aW1hZ2U=');
});

test('上传中离页再返回同店铺会撤销旧读取，保存和Tab恢复可用',()=>{
 const ctx=load(),{A,go}=ctx;go('A37?tab=contact');const f=fixture(ctx,[{name:'q.png',type:'image/png',size:1}]);
 A.clubContact.upload(f.field);f.form.isConnected=false;go('U14');
 const html=go('A37?tab=contact');assert.doesNotMatch(html,/<button[^>]*disabled/);
 f.readers[0].finish('data:image/png;base64,b2xk');assert.equal(A.clubContact.draft().qrImage,'assets/contact-wecom-bj-preview.png');
 assert.doesNotThrow(()=>A.forms['v43-contact-save'](valid()));
});

test('本地存储失败时回滚配置，保留已保存的联系资料',()=>{
 const storage={},ctx=load([],{storage}),{A,go,scope}=ctx;go('M31?tab=contact');A.forms['v43-contact-save'](valid());
 const old=A.S.configs['club-contact-bj'],saved=JSON.stringify(storage);scope.localStorage.setItem=()=>{throw Error('QuotaExceededError');};
 assert.throws(()=>A.forms['v43-contact-save'](valid('bj',{name:'不能保存的管家'})),/保存失败/);
 assert.equal(A.S.configs['club-contact-bj'],old);assert.equal(JSON.stringify(storage),saved);assert.match(go('U14'),/王管家/);
});
