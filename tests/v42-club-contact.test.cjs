const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');

test('首页与装修预览统一使用联系会所文案并进入U14',()=>{
 const {A,go}=load();
 for(const project of ['bj','zx','zj']){
  A.actions['project-select']({id:project});
  for(const h of [go('U01'),A.decor.home()]){
   assert.doesNotMatch(h,/联系客服/);
   assert.match(h,/<a[^>]*href="#\/U14"[^>]*>[\s\S]*?<span>联系会所<\/span>/);
  }
 }
});

test('联系会所页使用各项目展示资料，号码与企微展示码不关联真实联系人',()=>{
 const {A,go}=load();
 for(const [project,name,phone] of [['bj','陈管家','138 0000 8001'],['zx','林管家','138 0000 8002'],['zj','周管家','138 0000 8003']]){
  A.actions['project-select']({id:project});const html=go('U14');
  assert.match(html,/v42-club-contact/);assert.match(html,/工作人员/);assert.ok(html.includes(name));assert.ok(html.includes(phone));
  assert.match(html,/展示资料/);assert.match(html,/添加工作人员企业微信/);assert.match(html,/长按识别二维码，沟通会所服务/);assert.match(html,new RegExp('assets/contact-wecom-'+project+'-preview.png'));
  assert.match(html,/会籍办理/);assert.match(html,new RegExp(A.projects[project]));
  assert.doesNotMatch(html,/待配置|前台服务台|现场地址|正式接入后|data-form=|href="tel:|data-qr=/);
 }
});

test('联系卡按项目显示已配置的工作人员资料并提供有效电话链接',()=>{
 const {A,go}=load();
 A.S.configs['club-contact-bj']={name:'王管家',role:'会员服务',phone:'13912345678',qrImage:'assets/staff-wecom.png'};
 A.S.configs['club-contact-zj']={name:'李管家',role:'会所前台',phone:'13812345678',qrImage:'data:image/png;base64,iVBORw0KGgo='};
 A.actions['project-select']({id:'bj'});let html=go('U14');
 assert.match(html,/王管家/);assert.match(html,/>工作时间：09:00-21:00<\/p>/);assert.doesNotMatch(html,/会员服务/);assert.match(html,/src="assets\/staff-wecom.png"/);
 assert.match(html,/alt="王管家的企业微信二维码"/);assert.match(html,/href="tel:13912345678"/);
 assert.match(html,/>139 1234 5678</);assert.doesNotMatch(html,/待配置|李管家/);
 A.actions['project-select']({id:'zj'});html=go('U14');assert.match(html,/李管家/);assert.match(html,/href="tel:13812345678"/);assert.doesNotMatch(html,/王管家|13912345678/);
 A.actions['project-select']({id:'zx'});html=go('U14');assert.match(html,/林管家/);assert.doesNotMatch(html,/王管家|李管家|href="tel:/);
});

test('明确清空联系方式配置后显示待配置，不恢复项目展示资料',()=>{
 const {A,go}=load();A.S.configs['club-contact-bj']={};const html=go('U14');
 assert.match(html,/企微码待配置/);assert.match(html,/手机号待配置/);assert.doesNotMatch(html,/陈管家|138 0000 8001/);
});

test('联系页拒绝无效电话和图片协议，文本按HTML转义',()=>{
 const {A,go}=load();A.S.configs['club-contact-bj']={name:'<script>alert(1)</script>',role:'<img>',phone:'123" onclick="alert(1)',qrImage:'javascript:alert(1)'};
 const html=go('U14');assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>alert|href="tel:|src="javascript:|onclick=/);
 assert.match(html,/企微码待配置/);assert.match(html,/手机号待配置/);
});

test('游客可以查看会所联系方式且不改登录状态和反馈数据',()=>{
 const {A,go}=load();A.actions['project-select']({id:'zj'});const before=JSON.stringify(A.S);const html=go('U14');
 assert.match(html,/工作人员/);assert.doesNotMatch(html,/请先登录/);assert.equal(JSON.stringify(A.S),before);
 A.actions['project-select']({id:'bj'});assert.match(go('U35'),/data-form="v11-feedback-submit"/);
});
