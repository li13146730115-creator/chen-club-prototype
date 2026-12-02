const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const select=A=>A.actions['project-select']({id:'zj'});
function openMyLogin(A,go){select(A);go('U12');assert.equal(typeof A.actions['v24-profile-login'],'function');A.actions['v24-profile-login']();return go('U39');}

test('中建首次我的页以头像区域提供登录入口，其他项目保持已登录展示',()=>{
 const {A,go}=load();select(A);const html=go('U12');
 assert.match(html,/请点击登录/);assert.match(html,/data-action="v24-profile-login"/);
 assert.doesNotMatch(html,/data-action="member-code"/);
 assert.match(html,/其他权益[\s\S]*?aria-label="消息"[\s\S]*?aria-label="设置"/);
 for(const id of ['bj','zx']){A.actions['project-select']({id});const h=go('U12');assert.doesNotMatch(h,/v24-profile-login|请点击登录/);assert.match(h,/data-action="member-code"/);}
});

test('我的登录入口打开单按钮账号登录页，取消返回我的且保留游客',()=>{
 const {A,go,scope}=load();const html=openMyLogin(A,go);
 assert.match(html,/账号登录/);assert.match(html,/中建项目会所/);
 assert.match(html,/data-action="v24-phone-request"/);assert.match(html,/>立即登录</);
 assert.doesNotMatch(html,/name="code"|name="phone"|演示验证码/);
 assert.match(html,/owner-back[^>]*data-direct-back/);
 A.actions['v24-login-cancel']();assert.equal(scope.location.hash,'#/U12');assert.equal(A.S.guest,true);
});

test('申请手机号时仅展示确认弹窗，取消不创建账号',()=>{
 const {A,go}=load();openMyLogin(A,go);let modal='';A.modal=(_title,html)=>modal=html;
 const before=JSON.stringify(A.S);A.actions['v24-phone-request']();
 assert.match(modal,/申请获取您的手机号/);assert.match(A.cleanHTML(modal),/体验手机号/);
 assert.match(modal,/data-action="v24-phone-cancel"/);assert.match(modal,/data-action="v24-phone-confirm"/);
 assert.equal(JSON.stringify(A.S),before);A.actions['v24-phone-cancel']();
 assert.equal(A.S.guest,true);assert.equal(JSON.stringify(A.S),before);
 assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);
});

test('确认手机号后返回我的并保存账号，刷新和重新登录不重复创建',()=>{
 const storage={},first=load([],{storage}),{A,go,scope}=first;openMyLogin(A,go);
 A.actions['v24-phone-request']();A.actions['v24-phone-confirm']();assert.equal(scope.location.hash,'#/U12');
 assert.equal(A.S.guest,false);const member=A.v08.me();assert.ok(member?.phone);assert.equal(member.planIds.length,0);
 assert.doesNotMatch(go('U12'),/请点击登录|v24-profile-login|data-action="member-code"/);
 assert.match(go('U12'),/138\*\*\*\*0099/);
 const count=A.v07.members().length,id=member.id;
 const next=load([],{storage});next.go('U12');assert.equal(next.A.S.guest,false);assert.equal(next.A.v08.me().id,id);
 A.actions.logout();go('U12');A.actions['v24-profile-login']();go('U39');A.actions['v24-phone-request']();A.actions['v24-phone-confirm']();
 assert.equal(A.v08.me().id,id);assert.equal(A.v07.members().length,count);
});

test('手机号确认不能越过当前项目或绕过申请，通用关闭也撤销本次申请',()=>{
 const {A,go}=load();openMyLogin(A,go);
 assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);
 A.actions['v24-phone-request']();A.actions.close();assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);
 A.actions['v24-phone-request']();A.close();assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);
 A.actions['v24-phone-request']();A.actions['project-select']({id:'bj'});go('U39');
 assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);
 assert.equal(A.S.project,'bj');assert.equal(A.S.identity,'ma');
});

test('购物登录页顶部返回阻止默认锚点覆盖原商品返回',()=>{
 const {A,go,scope}=load();select(A);const p=A.v07.products()[0];
 A.actions['v19-spec-open']({id:p.id,mode:'buy'});A.actions['v19-spec-confirm']();go('U39');
 let prevented=false;A.actions['v24-login-cancel']({},null,{preventDefault(){prevented=true;}});
 assert.equal(prevented,true);assert.equal(scope.location.hash,'#/U33?id='+p.id);assert.equal(A.S.guest,true);
});

test('Escape关闭及页面切换撤销尚未确认的手机号授权',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
 const context=load([],{skipScripts:['v24-customer.js']}),{A,go,scope}=context,events={};
 scope.document.addEventListener=(name,fn)=>events[name]=fn;scope.addEventListener=(name,fn)=>events[name]=fn;
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../v24-customer.js'),'utf8'),scope);
 openMyLogin(A,go);A.actions['v24-phone-request']();assert.equal(typeof events.keydown,'function');
 events.keydown({key:'Escape'});assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);
 A.actions['v24-phone-request']();assert.equal(typeof events.hashchange,'function');events.hashchange();
 assert.throws(()=>A.actions['v24-phone-confirm'](),/请重新发起/);assert.equal(A.S.guest,true);
});

test('购物中手机号授权后恢复原商品数量并继续结算',()=>{
 const {A,go,scope}=load();select(A);const p=A.v07.products()[0];
 A.actions['v19-spec-open']({id:p.id,mode:'buy'});A.actions['v19-spec-qty']({delta:1});A.actions['v19-spec-confirm']();
 assert.equal(scope.location.hash,'#/U39');go('U39');A.actions['v24-phone-request']();A.actions['v24-phone-confirm']();
 assert.equal(scope.location.hash,'#/U22');assert.equal(A.v07.B.checkout.lines[0].item,p.id);assert.equal(A.v07.B.checkout.lines[0].qty,2);
 assert.equal(A.S.guest,false);assert.equal(A.S.identity,'na');
});
