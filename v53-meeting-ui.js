/* 12月8日会议：游客/非会员会所样式、到店履约及酒廊菜单。 */
(()=>{'use strict';const A=Club,M=A.v07,N=A.v09,{B,shop}=M,{E,link,btn,kv,input,form}=A,U=A.v07UI;
const clone=x=>JSON.parse(JSON.stringify(x)),owned=()=>Boolean(A.S.profile.v53Isolated&&A.S.profile.memberId),member=()=>M.members().find(m=>m.id===A.S.profile.memberId);
B.v53Sessions??={};A.projects.zj='中建宸园会所';
const addressPage=A.pages.find(p=>p.id==='U32');if(addressPage)Object.assign(addressPage,{hidden:true,title:'到店服务',desc:'会所到店服务指引'});
function snapshot(){return {profile:clone(A.S.profile),guest:A.S.guest,identity:A.S.identity,memberRole:A.S.memberRole};}
function restore(s){A.S.profile=clone(s.profile);A.S.guest=s.guest;A.S.identity=s.identity;A.S.memberRole=s.memberRole;}
function use(m){A.S.guest=false;A.S.identity=m.identity||'na';A.S.memberRole=A.v53Family?.owner(m)?'family':m.identity?.startsWith('m')?'owner':'visitor';Object.assign(A.S.profile,{memberId:m.id,nickname:m.name,phone:m.phone,avatar:m.avatar||'',v53Isolated:true});}
function nonmember(){let m=M.members().find(m=>m.id==='V53-ZX-NONMEMBER');if(!m){m={id:'V53-ZX-NONMEMBER',project:'zx',projects:['zx'],name:'紫京访客',phone:'13800005300',identity:'na',grade:'无会籍成人',status:'启用',planIds:[],expiry:'',family:[],familyType:'成人',joinDate:M.iso(),v53Nonmember:true};A.S.v02.members.push(m);}return m;}
function enter(){const saved=B.v53Sessions[shop()];if(saved){restore(saved);return;}if(shop()==='zx')use(nonmember());else if(shop()==='zj'){A.S.guest=true;A.S.identity='na';A.S.memberRole='visitor';A.S.profile={name:'游客',nickname:'游客',phone:'',avatar:'',v53Isolated:true};}B.v53Sessions[shop()]=snapshot();}
A.projectContext??={leave(){},enter(){}};const leave=A.projectContext.leave,previousEnter=A.projectContext.enter;
A.projectContext.leave=()=>{B.v53Sessions[shop()]=snapshot();B.v49ActivityLogin=null;leave();};
A.projectContext.enter=()=>{previousEnter();enter();};
const projectSelect=A.actions['project-select'];A.actions['project-select']=d=>{if(!A.projects[d.id])return projectSelect(d);B.v53Sessions[shop()]=snapshot();B.v49ActivityLogin=null;projectSelect(d);enter();A.draft=null;B.checkout=null;B.ownerDraft=null;B.specDraft=null;B.walletUse=null;A.v13Scan?.clear();A.save();A.render();};A.switchOwnerProject=id=>A.actions['project-select']({id});
// 初次直接打开指定店铺时也采用对应样式；北京保持现有会员演示。
if(!B.v53Sessions[shop()])enter();
const previousMe=A.v08.me;A.v08.me=()=>A.S.guest?null:owned()?member()||null:previousMe();
const assets=A.assets;A.assets=(...args)=>A.S.guest?[]:owned()?assets(...args).filter(a=>a.memberId===member()?.id):assets(...args);
const orders=A.currentOrders;A.currentOrders=(...args)=>{const rows=orders(...args).filter(o=>!o.v09Demo||o.deliveryMode!=='shipping');if(!A.route.startsWith('U'))return rows;return A.S.guest?[]:owned()?rows.filter(o=>o.memberId===member()?.id):rows;};
const wallet=A.v10.wallet;A.v10.wallet=()=>A.S.guest?[]:owned()?wallet().filter(a=>a.memberId===member()?.id||a.source==='会籍权益'):wallet();N.walletCards=A.v10.wallet;
const info=A.v05.membershipInfo;A.v05.membershipInfo=forced=>{const x=info(forced);return A.S.guest||!A.S.identity?.startsWith('m')?{...x,title:'暂无会籍',expiry:'',validity:A.S.guest?'登录后查看会籍与权益':'开通会员，悦享会所礼遇',noMembership:true}:x;};
const membership=A.v05.membership;A.v05.membership=forced=>A.S.guest||!A.S.identity?.startsWith('m')?A.v05.noMembership():membership(forced);
const emptyCard=A.v05.noMembership;A.v05.noMembership=(...args)=>emptyCard(...args).replace(/<b>[\s\S]*?<\/b>/,'<b>暂无会籍</b>').replace('有效期以所购卡券为准',A.S.guest?'登录后查看会籍与权益':'开通会员，悦享会所礼遇').replace(/data-action="v24-membership-contact"/g,A.S.guest?'data-action="v53-open-login"':'data-action="v24-membership-contact"').replace('开通会员，悦享会所礼遇',A.S.guest?'登录后查看会籍与权益':'开通会员，悦享会所礼遇').replace('<span>开通会员</span>',A.S.guest?'<span>立即登录</span>':'<span>开通会员</span>');
A.actions['v53-open-login']=()=>A.go('U39',{next:A.route});
function loginPage(){const candidates=A.filters.v53LoginCandidates||[];return U.head('账号登录','U12')+U.pad('<section class="v53-login"><span class="v16-login-mark v53-login-brand">'+A.v20Brand.wordmark('login')+'</span><h1>欢迎来到宸CLUB</h1><p>'+E(A.projects[shop()])+'</p>'+form('v16-member-login',input('phone','手机号',A.filters.v53LoginPhone||'','tel','inputmode="tel" maxlength="11" required placeholder="请输入手机号"')+input('code','验证码','','text','inputmode="numeric" maxlength="6" required placeholder="演示验证码 123456"')+(candidates.length?A.select('memberId','选择账户',candidates.map(m=>[m.id,m.name+' · '+A.identities[m.identity]]),''):'')+'<p class="v53-login-note">未注册手机号将创建普通用户账户。</p>','登录')+link('暂不登录，继续浏览','U01',{},'link')+'</section>');}
A.forms['v16-member-login']=f=>{
 A.v46ShopCoupons?.trackLoginRoute();
 const couponReturn=B.v46LoginReturn?.project===shop(),activityReturn=B.v49ActivityLogin?.project===shop()?clone(B.v49ActivityLogin):null,purchaseReturn=B.v24LoginIntent?.project===shop()?clone(B.v24LoginIntent):null;
 const number=String(f.phone||'').trim();if(!/^1[3-9]\d{9}$/.test(number))throw Error('请输入有效的11位手机号');if(String(f.code||'').trim()!=='123456')throw Error('验证码不正确，请输入演示验证码 123456');
 const registered=M.members().filter(m=>m.phone===number);if(registered.length&&registered.every(m=>['停用','禁用','冻结'].includes(m.status)))throw Error('当前账号已停用，请联系会所');const matches=registered.filter(m=>!['停用','禁用','冻结'].includes(m.status));let m=f.memberId?matches.find(m=>m.id===f.memberId):matches.length===1?matches[0]:null;
 if(f.memberId&&!m)throw Error('请选择该手机号在当前会所的账户');
 if(matches.length>1&&!m){A.filters.v53LoginCandidates=matches.map(m=>({id:m.id,name:m.name,identity:m.identity}));A.filters.v53LoginPhone=number;A.render();throw Error('该手机号有多个账户，请选择本次登录账户');}
 const next=activityReturn?{route:activityReturn.route,args:activityReturn.id?{id:activityReturn.id}:{}}:couponReturn?{route:'U43',args:{}}:B.v16LoginReturn||{route:A.params.get('next')||'U01',args:A.params.get('id')?{id:A.params.get('id')}:{}};
 const before=snapshot(),count=A.S.v02.members.length,sessions=clone(B.v53Sessions),keys=['v24CustomerSession','v49ActivityLogin','v24LoginIntent','v46LoginReturn','v16LoginReturn','checkout','ownerDraft'],prior=Object.fromEntries(keys.map(k=>[k,B[k]===undefined?undefined:clone(B[k])]));
 try{
  if(!m){const base='顾客'+number.slice(-4),name=M.members().some(x=>x.name===base)?base+' · '+number.slice(3,7):base;m={id:A.C.uid('USER'),project:shop(),projects:[shop()],name,phone:number,identity:'na',status:'启用',planIds:[],family:[],expiry:'',joinDate:M.iso(),v53Customer:true,...(shop()==='zj'?{v24Customer:true}:{})};A.S.v02.members.push(m);}
  use(m);if(shop()==='zj')B.v24CustomerSession={memberId:m.id,loggedOut:false};B.v53Sessions[shop()]=snapshot();
  for(const k of ['v49ActivityLogin','v24LoginIntent','v46LoginReturn','v16LoginReturn','checkout','ownerDraft'])B[k]=null;
  if(A.save()===false)throw Error('账户保存失败，请重试');
 }catch(error){restore(before);A.S.v02.members.splice(count);B.v53Sessions=sessions;for(const k of keys)B[k]=prior[k];throw error;}
 A.filters.v53LoginCandidates=null;A.filters.v53LoginPhone=null;
 if(purchaseReturn){try{if(purchaseReturn.kind==='buy'){B.specDraft=clone(purchaseReturn.spec);A.actions['v19-spec-confirm']();}else if(purchaseReturn.kind==='cart')A.actions['v09-cart-checkout']();return;}catch(error){A.go(purchaseReturn.back?.route||'U42',purchaseReturn.back?.args||{});A.toast(error.message);return;}}
 A.go(A.pages.some(p=>p.id===next.route&&p.role==='U')&&next.route!=='U39'?next.route:'U01',next.args||{});
};
const phoneConfirm=A.actions['v24-phone-confirm'];A.actions['v24-phone-confirm']=(...args)=>A.v53Family.transaction(()=>{const result=phoneConfirm(...args),m=previousMe();if(m)use(m);B.v53Sessions[shop()]=snapshot();return result;});
const cancelLogin=A.actions['v24-login-cancel'];A.actions['v24-login-cancel']=(...args)=>{B.v49ActivityLogin=null;return cancelLogin(...args);};
const logout=A.actions.logout;A.actions.logout=(...args)=>{const result=logout(...args);B.v53Sessions[shop()]=snapshot();A.save();return result;};
// 未登录私有页面使用统一状态，不读取其他演示账户的资料。
const publicPages=new Set(['U01','U03','U05','U06','U11','U12','U14','U17','U18','U21','U25','U26','U27','U28','U33','U37','U38','U39','U42','U43']);
function loginRequired(id,bodyOnly=false){const body='<section class="v53-login-required">'+A.icon('user')+'<h2>登录后继续</h2><p>请先登录后查看您的预约、订单与权益。</p>'+link('立即登录','U39',{next:id,...(A.params.get('id')?{id:A.params.get('id')}:{})},'btn gold-btn full')+link('继续浏览会所服务','U05',{},'link')+'</section>';return bodyOnly?body:U.head(A.pages.find(p=>p.id===id)?.title||'会所服务','U12')+U.pad(body);}
function ownerOrder(id,group=false){
 if(!A.route.startsWith('U')||!owned()&&!A.S.guest)return true;
 const current=A.v08.me(),g=group?B.groups.find(g=>g.id===id&&g.project===shop()):null,rows=g?g.orderIds.map(id=>A.S.orders.find(o=>o.id===id)): [A.S.orders.find(o=>o.id===id&&o.project===shop())];
 if(A.S.guest||!current||!rows.length||rows.some(o=>!o||o.project!==shop()||o.memberId!==current.id&&!A.membershipBenefits?.ownsOrder(o))||g&&g.memberId!==current.id&&!rows.every(o=>A.membershipBenefits?.ownsOrder(o)))throw Error('该订单不属于当前账号');return true;
}
for(const key of ['v04-cancel','v19-order-cancel','reschedule','refund-request','refund-edit','v04-pay-confirm','v10-refund-open','order-detail']){const previous=A.actions[key];if(previous)A.actions[key]=(d,...args)=>{ownerOrder(typeof d==='string'?d:d.id);return previous(d,...args);};}
for(const key of ['v08-reschedule','reschedule','refund-request','review-refund','v10-refund-request']){const previous=A.forms[key];if(previous)A.forms[key]=(f,...args)=>{ownerOrder(f.id);return previous(f,...args);};}
const wechatPay=A.actions['v19-wechat-pay'];A.actions['v19-wechat-pay']=(d,...args)=>{ownerOrder(d.id,true);return wechatPay(d,...args);};
// 保留历史配送模型供记录追溯，现有前台和后台界面仅提供到店履约。
function paired(html,start,tag){const re=new RegExp('<\\/?'+tag+'\\b[^>]*>','gi');re.lastIndex=start;let depth=0,m;while((m=re.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(!depth)return re.lastIndex;}return start;}
function removeElements(html,predicate){const re=/<(a|button|label|section|div)\b[^>]*>/gi;let m;while((m=re.exec(html))){const end=paired(html,m.index,m[1]);if(end>m.index&&predicate(m[0],html.slice(m.index,end))){html=html.slice(0,m.index)+html.slice(end);re.lastIndex=m.index;}}return html;}
function cleanDelivery(html){return removeElements(html,(open,body)=>/data-action="(?:address-edit|address-default|address-delete|v10-ship|v10-receive)"/.test(open)||/href="#\/U32(?:[?"&])/.test(open)||(/class="[^"]*\bkv\b/.test(open)&&/^<div[^>]*>\s*<(?:span|b)>?(?:收货|物流|发货)/.test(body))||/v19-shipping-card/.test(open)||(/^<section[^>]*>\s*<h3>配送信息/.test(body))||(/^<(?:a|button)[^>]*>待(?:发货|收货)<\//.test(body))).replace(/<label\b[^>]*>\s*<span>(?:配送方式|履约方式)<\/span><select name="fulfilment">[\s\S]*?<\/select><\/label>/g,'<input type="hidden" name="fulfilment" value="store">'+kv('履约方式','到店使用')).replace(/确认商品、规格和配送信息/g,'确认商品与规格').replace(/待发货|待收货/g,'待履约').replace(/配送方式/g,'履约方式');}
function storeCheckout(){for(const d of [B.checkout,A.draft?.v07Checkout])if(d&&!d.operator){d.deliveryMode='store';d.address=null;delete d.addressId;}}
for(const key of ['v09-owner-submit','place-order']){const previous=A.forms[key];A.forms[key]=f=>{storeCheckout();return previous(f);};}
A.actions['v19-delivery']=d=>{if(d.value!=='store')throw Error('当前仅支持到店使用');storeCheckout();A.render();};
for(const key of ['address-edit','address-default','address-delete','v10-ship','v10-receive'])A.actions[key]=()=>{throw Error('当前仅提供到店服务');};
const drawer=A.v07Admin.drawer;A.v07Admin.drawer=(...args)=>{const h=cleanDelivery(drawer(...args));const el=document.getElementById('overlay');if(el)el.innerHTML=h;return h;};
const modal=A.modal;A.modal=(title,html,...args)=>modal(title,cleanDelivery(html),...args);
function loungeGroups(){const R=A.v13Scan,all=R.entries();return R.menus().filter(m=>m.scene==='lounge'&&m.status==='启用').flatMap(m=>(m.displayCategories||m.categories).filter(c=>c.visible!==false).sort((a,b)=>a.sort-b.sort).map(c=>({key:m.id+':'+c.name,name:c.name,merchantCategory:m.merchantCategory,items:m.items.filter(i=>i.enabled!==false).map(i=>{const x=all.find(x=>x.id===i.item&&x.enabled&&x.merchantCategory===m.merchantCategory);return x&&{...x,menuPrice:i.priceOverride,displayCategory:i.displayCategory||x.category};}).filter(x=>x&&(c.all||x.displayCategory===c.name))}))).filter(g=>g.items.length);}
function loungeMenu(){const groups=loungeGroups(),g=groups.find(g=>g.key===A.filters.v53LoungeGroup)||groups[0];return U.head('行政酒廊菜单','U05')+U.pad('<div class="v53-lounge-intro"><h3>慢享一段会所时光</h3><p>到店后扫描桌码，即可按所在桌位点单。</p>'+link('扫码点单','U11',{},'link')+'</div>')+'<div class="v13-menu v53-lounge-menu"><nav aria-label="菜单分类">'+groups.map(x=>btn(x.name,'v53-lounge-group',{value:x.key},x===g?'on':'')).join('')+'</nav><section>'+(g?g.items.map(x=>{const q=A.v13Scan.withContext(null,()=>x.product_type==='booking'?A.offer(x.raw):N.sku(x.raw)),price=q.memberPrice||q.amount===0&&A.S.identity.startsWith('m')?q.amount:x.menuPrice??q.amount;return '<article class="v13-menu-item" data-merchant-category="'+E(x.merchantCategory)+'"><a href="'+A.href(x.product_type==='booking'?'U06':'U33',{id:x.id})+'"><img src="'+E(x.image)+'" alt="'+E(x.name)+'"></a><div><h3>'+E(x.name)+'</h3><small>'+E(x.raw.detail||x.category)+'</small><strong>'+E(price===null?'到店咨询':A.money(price))+'</strong>'+link('查看详情',x.product_type==='booking'?'U06':'U33',{id:x.id},'link')+'</div></article>';}).join(''):A.empty('菜单筹备中，请联系会所'))+'</section></div>';}
A.actions['v53-lounge-group']=d=>{if(!loungeGroups().some(g=>g.key===d.value))throw Error('菜单分类已更新');A.filters.v53LoungeGroup=d.value;A.render();};
for(const [id,view] of Object.entries({...A.views})){if(!id.startsWith('U')&&!id.startsWith('A')&&!id.startsWith('M'))continue;A.register({[id]:()=>{
 if(id.startsWith('U')&&A.S.guest&&!publicPages.has(id))return loginRequired(id);
 if(id==='U39'&&(shop()!=='zj'||A.filters.v53LoginCandidates?.length))return loginPage();
 if(['U09','U30','U23','U34'].includes(id)&&owned()){try{ownerOrder(A.params.get('id'),['U23','U34'].includes(id));}catch{return U.head('订单详情','U24')+U.pad(A.empty('该订单不存在或不属于当前账号')+link('返回我的订单','U24',{},'btn light full'));}}
 if(id==='U32')return U.head('到店服务','U12')+U.pad(A.empty('服务均在会所到店使用')+link('联系会所','U14',{},'btn full gold-btn'));
 if(id==='U11'&&A.params.get('browse')==='lounge')return loungeMenu();
 if(id==='U03'&&A.S.guest)return U.head('会员权益','U01')+U.pad(A.v05.noMembership()+loginRequired('U03',true));
 storeCheckout();let h=view();
 if(id==='U39'&&shop()==='zj')h=h.replace(/<\/div>$/, '<details class="v53-other-phone"><summary>使用其他手机号登录</summary>'+form('v16-member-login',input('phone','手机号','','tel','inputmode="tel" maxlength="11" required')+input('code','验证码','','text','inputmode="numeric" maxlength="6" required placeholder="演示验证码 123456"'),'登录')+'</details></div>');
 if(id==='U01'&&A.v05.membershipInfo().noMembership)h=h.replace('<b>单次体验卡</b>','<b>暂无会籍</b>').replace('有效期以所购卡券为准',A.S.guest?'登录后查看会籍与权益':'开通会员，悦享会所礼遇');
 if(id==='U06'&&/行政酒廊/.test(M.service(A.params.get('id'))?.name||''))h=h.replace(/(<a\b[^>]*href="[^\"]*U11[^\"]*"[^>]*>在线点单<\/a>)/,link('查看酒廊菜单','U11',{browse:'lounge'},'btn light full space')+'$1');
 if(A.S.guest)h=h.replace(/href="#\/U02(?:[^"]*)"/g,'href="'+A.href('U39',{next:id})+'"');
 return cleanDelivery(h);
 }});}
A.v53Meeting={enter,snapshot,cleanDelivery,loungeGroups};A.save();
})();
