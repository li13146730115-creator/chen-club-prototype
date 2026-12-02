const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const between=(html,a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
test('所有移动页面共用固定胶囊，状态栏保留系统信息且业务表单不丢失',()=>{
 const {A,go}=load();assert.ok(A.v27Miniapp,'缺少小程序顶部公共模块');
 for(const p of A.pages.filter(p=>['U','S'].includes(p.role))){
  const h=go(p.id),nav=between(h,'<header class="v27-miniapp-nav','<main class="mobile-screen');
  assert.equal((nav.match(/class="v27-capsule"/g)||[]).length,1,p.id);
  assert.ok(h.indexOf('v27-miniapp-nav')<h.indexOf('<main class="mobile-screen'),p.id);
  const status=between(h,'<div class="device-status"','<header class="v27-miniapp-nav');
  assert.match(status,/系统信号与电量/,p.id);assert.doesNotMatch(status,/v20-brand-wordmark/,p.id);
  const raw=A.cleanHTML(A.views[A.route]());
  const forms=s=>[...s.matchAll(/\bdata-form="([^"]*)"/g)].map(x=>x[1]);
  assert.deepEqual(forms(h),forms(raw),p.id+'的业务表单发生变化');
 }
});
test('首页品牌位于固定导航、店铺入口位于 Banner 内容区，保留三个项目的原地下拉',()=>{
 const {A,go}=load(),h=go('U01'),nav=between(h,'<header class="v27-miniapp-nav','<main class="mobile-screen');
 assert.match(nav,/class="wordmark"[^]*?v20-brand-wordmark/);assert.doesNotMatch(nav,/home-project-picker/);
 assert.match(h,/<div class="v27-home-context"[^]*?<details class="home-project-picker/);
 for(const id of ['bj','zx','zj'])assert.match(h,new RegExp('data-action="project-select" data-id="'+id+'"'));
 assert.match(h,/近期预约/);assert.match(h,/今日可约/);
});
test('详情返回与关注、我的消息设置、权益项目选择各保留一个且不占胶囊位置',()=>{
 const {A,go}=load();
 let h=go('U06?id=BJX01'),nav=between(h,'<header class="v27-miniapp-nav','<main class="mobile-screen');
 assert.match(nav,/href="#\/U05"/);assert.match(nav,/<h2[^>]*>商品详情<\/h2>/);assert.doesNotMatch(nav,/data-action="favorite"/);
 assert.equal((h.match(/data-action="favorite"/g)||[]).length,1);assert.match(h,/v27-page-tools[^]*?data-action="favorite"/);
 h=go('U12');nav=between(h,'<header class="v27-miniapp-nav','<main class="mobile-screen');
 assert.doesNotMatch(nav,/aria-label="消息"|aria-label="设置"/);assert.match(h,/owner-profile-card/);
 assert.doesNotMatch(h,/class="v27-page-tools"|v27-my-service-head/);
 assert.equal((h.match(/aria-label="消息"/g)||[]).length,1);assert.equal((h.match(/aria-label="设置"/g)||[]).length,1);
 const otherLinks=h.match(/<div class="owner-personal-links">([\s\S]*?)<\/div>/)?.[1]||'';
 assert.match(h,/其他权益[\s\S]*?class="owner-personal-links"/);
 assert.match(otherLinks,/<a[^>]*href="#\/U19"[^>]*aria-label="消息"/);assert.match(otherLinks,/<a[^>]*href="#\/U15"[^>]*aria-label="设置"/);
 assert.match(otherLinks,/v27-personal-entry[^>]*>[\s\S]*?<span>消息<\/span>/);assert.match(otherLinks,/v27-personal-entry[^>]*>[\s\S]*?<span>设置<\/span>/);
 h=go('U17');nav=between(h,'<header class="v27-miniapp-nav','<main class="mobile-screen');assert.doesNotMatch(nav,/home-project-picker/);assert.match(h,/v27-page-tools[^]*?home-project-picker/);
});
test('其他权益列表中的消息与设置保留48px以上点击行高',()=>{
 const fs=require('node:fs'),path=require('node:path'),{A,go}=load(),html=go('U12');
 assert.ok(A.v27Miniapp);
 const css=fs.readFileSync(path.join(__dirname,'../v27-miniapp-navigation.css'),'utf8');
 assert.match(html,/class="owner-personal-links"[^]*?v27-personal-entry/);
 assert.match(css,/\.v27-personal-entry\s*\{[^}]*min-height:\s*48px/);
});
test('预约步骤无标题时也有安全导航，扫码页保留关闭和相机区域',()=>{
 const {A,go}=load();assert.ok(A.v27Miniapp);
 const source='<nav class="v07-stepper"><a href="#/U06?id=BJX01">选择服务</a></nav><form data-form="book-draft"><input name="date"></form>';
 const r=A.v27Miniapp.prepare(source,'U07');assert.match(r.navigation,/href="#\/U06\?id=BJX01"/);assert.ok(r.content.includes(source));
 const scan=A.v27Miniapp.prepare(A.views.U11(),'U11');assert.match(scan.navigation,/aria-label="关闭扫描"/);assert.match(scan.navigation,/扫码点单/);assert.match(scan.content,/<video id="scan-video"/);assert.equal(scan.tone,'scan');
});
test('运营、商家装修画布和草稿预览使用同一顶部，胶囊不能作为组件维护',()=>{
 const {A,go}=load();
 for(const route of ['A10','A32','M12']){const h=go(route);assert.match(h,/studio-phone-status[^]*?系统信号与电量/);assert.match(h,/studio-phone-status[^]*?v27-miniapp-nav[^]*?studio-phone-body/,route);assert.doesNotMatch(h,/data-type="capsule"|studio-block-label/);}
 go('A10');let body='';A.modal=(_t,h)=>body=h;A.actions['v07-decor-preview']({});assert.match(body,/v27-miniapp-nav/);assert.match(body,/v27-home-context/);assert.match(body,/v27-draft-body/);
});
test('顶部适配不会修改原业务表单、返回参数或项目数据，也不会修改后台内容',()=>{
 const {A}=load();assert.ok(A.v27Miniapp);const before=JSON.stringify(A.S);
 const src='<div class="mall-core"><header class="mp-head"><a class="owner-back" data-action="v11-order-back" href="#/U30?id=A&amp;from=U24">返回</a><h2>订单核对</h2><span></span></header><form data-form="checkout"><input name="service" value="BJX01"></form></div>';
 const r=A.v27Miniapp.prepare(src,'U22');assert.match(r.navigation,/data-action="v11-order-back" href="#\/U30\?id=A&amp;from=U24"/);assert.match(r.content,/<form data-form="checkout"><input name="service" value="BJX01"><\/form>/);assert.equal(JSON.stringify(A.S),before);
 assert.equal(A.v27Miniapp.prepare(src,'A03').content,src);
});
test('旧版文字返回入口归入导航，扫码后的菜单页使用正常浅色导航',()=>{
 const {A,go}=load();let h=go('U02'),nav=between(h,'<header class="v27-miniapp-nav','<main class="mobile-screen');
 assert.match(nav,/<a[^>]*href="#\/U12"[^>]*>返回<\/a>/);assert.doesNotMatch(h,/<div class="v27-page-tools"[^]*?<a class="link" href="#\/U12">返回<\/a>/);
 go('U11?mode=menu&scene=tea&table=T01');const r=A.v27Miniapp.prepare(A.views.U11(),'U11');assert.equal(r.tone,'light');assert.match(r.content,/T01桌/);assert.match(r.navigation,/茶叙饮品/);
});
test('固定导航的返回仍回到原分类与滚动位置，直接返回入口保留原动作',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const {A,scope,nodes,go}=load(),events={};let anchors=[],backCalls=0,historyEntries=[],cursor=-1;
 scope.document.addEventListener=(type,fn)=>events[type]=fn;
 scope.history.replaceState=state=>{scope.history.state=state;historyEntries[cursor]={hash:scope.location.hash,state};};
 scope.history.back=()=>{backCalls++;const previous=historyEntries[--cursor];scope.history.state=previous.state;scope.location.hash=previous.hash;events['club:before-render']();A.render();events['club:render']();};
 scope.document.querySelectorAll=selector=>anchors.filter(a=>selector.split(',').some(s=>s.trim().startsWith('.v27-miniapp-nav')&&(/owner-back/.test(s)?a.attrs.class?.includes('owner-back'):s.includes('a.link')?a.attrs.class==='link':a.attrs.class==='btn')));
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../v05-adjustments.js'),'utf8'),scope,{filename:'v05-adjustments.js'});
 function enter(route){events['club:before-render']();cursor++;scope.history.state=null;go(route);const nav=between(nodes.app.innerHTML,'<header class="v27-miniapp-nav','<main class="mobile-screen');anchors=[...nav.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(m=>{const attrs=Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));return {attrs,dataset:{},textContent:m[2].replace(/<[^>]*>/g,''),hasAttribute:k=>Object.hasOwn(attrs,k),setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],querySelector:s=>s==='.el-icon-arrow-left'&&m[2].includes('el-icon-arrow-left')?{}:null};});events['club:render']();return anchors[0];}
 enter('U18?kind=water');nodes.screen.scrollTop=237;const back=enter('U06?id=BJX01');assert.equal(back.dataset.action,'v05-back');A.actions[back.dataset.action]({},back,{preventDefault(){}});assert.equal(backCalls,1);assert.equal(scope.location.hash,'#/U18?kind=water');assert.equal(nodes.screen.scrollTop,237);
 const direct={attrs:{'data-direct-back':'',class:'owner-back'},dataset:{action:'checkout-back'},textContent:'返回',hasAttribute:k=>k==='data-direct-back',querySelector:()=>({})};anchors=[direct];events['club:render']();assert.equal(direct.dataset.action,'checkout-back');
});
test('装修画布和草稿中的店铺入口只显示当前项目，不触发业主切店动作',()=>{
 const {A,go}=load();go('A10');const before=JSON.stringify({project:A.S.project,profile:A.S.profile,guest:A.S.guest,identity:A.S.identity});
 const context=A.v27Miniapp.homeContext();assert.match(context,new RegExp(A.projects[A.S.project]));assert.doesNotMatch(context,/data-action="project-select"|<details/);
 let body='';A.modal=(_t,h)=>body=h;A.actions['v07-decor-preview']({});const previewContext=between(body,'<div class="v27-home-context"','<section class=');assert.doesNotMatch(previewContext,/data-action="project-select"|<details/);assert.equal(A.route,'A10');assert.equal(JSON.stringify({project:A.S.project,profile:A.S.profile,guest:A.S.guest,identity:A.S.identity}),before);
});
