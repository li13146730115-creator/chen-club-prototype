const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const fields={project:'bj',name:'陈管家',phone:'13800008001',startTime:'09:00',endTime:'21:00',qrImage:'assets/contact-wecom-bj-preview.png',qrTitle:'添加工作人员企业微信'};
test('联系配置删除红框分组与四个配置项，保留添加企微提示',()=>{
 const {go}=load(),html=go('M31?tab=contact');
 for(const name of ['eyebrow','intro','qrHint','preview'])assert.ok(!html.includes('name="'+name+'"'),name);
 assert.doesNotMatch(html,/页面展示内容|页面引导语|扫码说明|展示标记|显示资料标识/);assert.match(html,/添加企微提示/);
});
test('精简表单可保存并保留移除项的已有页面文案',()=>{
 const {A,go}=load();A.S.configs['club-contact-bj']={...fields,eyebrow:'专属服务',intro:'预约与咨询',qrHint:'长按添加管家',preview:true};
 go('M31?tab=contact');assert.doesNotThrow(()=>A.forms['v43-contact-save']({...fields,eyebrow:'不应覆盖',intro:'不应覆盖',qrHint:'不应覆盖'}));
 const html=go('U14');assert.match(html,/专属服务/);assert.match(html,/预约与咨询/);assert.match(html,/长按添加管家/);assert.doesNotMatch(html,/不应覆盖|href="tel:/);
});
test('实际更换联系方式后不再沿用内置展示号码标记',()=>{
 const {A,go}=load();go('M31?tab=contact');A.forms['v43-contact-save']({...fields,phone:'13912345678',qrImage:'data:image/png;base64,bmV3'});
 const html=go('U14');assert.match(html,/href="tel:13912345678"/);assert.doesNotMatch(html,/展示号码|展示资料/);
});
