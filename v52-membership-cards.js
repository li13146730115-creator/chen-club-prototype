/* 会员卡展示上下文；账号、订单及活动多卡报价继续由原模型维护。 */
(()=>{'use strict';
const A=Club;if(A.membershipCards)return;
const M=A.v07,{B,shop,iso}=M,{E,btn,kv,empty}=A;
const phone=value=>String(value||'').trim().replace(/[\s-]/g,'').replace(/^\+86/,'');
const account=()=>!A.S.guest&&A.S.identity?.startsWith('m')?phone(A.S.profile.phone):'';
const accountKey=()=>shop()+':'+account();
const cardKey=(memberId,planId)=>encodeURIComponent(memberId)+'|'+encodeURIComponent(planId);
function state(m,p){
 if(A.v53Family?.membershipAvailable(m,p.id)===false)return '主卡不可用';
 if(p.status!=='已发布')return '已下架';
 if(['冻结','停用','禁用','已失效','已过期'].includes(m.status))return '已停用';
 if(!m.expiry||m.expiry<iso())return '已过期';
 if(m.joinDate&&m.joinDate>iso())return '未生效';
 return '可使用';
}
function list(){
 const number=account();if(!number)return [];
 const primary=A.v09.me()?.id,rows=M.members().filter(m=>phone(m.phone)===number&&m.identity?.startsWith('m'));
 rows.sort((a,b)=>Number(b.id===primary)-Number(a.id===primary));
 return rows.flatMap(m=>[...new Set(m.planIds||[])].map(id=>B.plans.find(p=>p.id===id&&p.project===shop())).filter(Boolean).map(p=>({key:cardKey(m.id,p.id),memberId:m.id,planId:p.id,planName:p.name,backgroundColor:/^#[0-9a-f]{6}$/i.test(p.backgroundColor||'')?p.backgroundColor:'',holder:m.name,phone:m.phone,expiry:m.expiry,isChild:m.identity.endsWith('c'),status:state(m,p),usable:state(m,p)==='可使用'})));
}
function current(){const rows=list().filter(c=>c.usable),key=B.v52SelectedCards?.[accountKey()];return rows.find(c=>c.key===key)||rows[0]||null;}
function select(key){
 const c=list().find(c=>c.key===key);if(!c?.usable)throw Error('该会员卡不存在或已不可用，请重新选择');
 if(current()?.key===key)return c;
 const before=B.v52SelectedCards;
 B.v52SelectedCards={...(before||{}),[accountKey()]:key};
 try{if(A.save()===false)throw Error('会员卡选择保存失败，请重试');}catch(err){B.v52SelectedCards=before;throw Error('会员卡选择保存失败：'+err.message);}
 return c;
}
function code(c=current()){return c?'CHENCLUB:MEMBER:'+shop()+':'+encodeURIComponent(c.memberId)+':'+encodeURIComponent(c.planId):'';}
function parseCode(value){
 const parts=String(value||'').trim().split(':');if(parts.length!==5||parts[0]!=='CHENCLUB'||parts[1]!=='MEMBER')throw Error('会员码无效');
 if(parts[2]!==shop())throw Error('会员码所属会所与当前项目不匹配');
 let memberId,planId;try{memberId=decodeURIComponent(parts[3]);planId=decodeURIComponent(parts[4]);}catch{throw Error('会员码无效');}
 const m=M.members().find(m=>m.id===memberId),p=B.plans.find(p=>p.id===planId&&p.project===shop());
 if(!m||!p||!m.identity?.startsWith('m')||!m.planIds?.includes(p.id)||state(m,p)!=='可使用')throw Error('会员卡已不可用，请重新出示有效会员码');
 return {memberId,planId,holder:m.name,planName:p.name,expiry:m.expiry,isChild:m.identity.endsWith('c')};
}
function colorAttributes(c){const color=c?.backgroundColor;if(!/^#[0-9a-f]{6}$/i.test(color||''))return '';const values=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4),luminance=values[0]*0.2126+values[1]*0.7152+values[2]*0.0722;return ' data-v53-card-color="true" style="--v53-card-bg:'+color+';--v53-card-fg:'+(luminance>0.179?'#231f1a':'#ffffff')+'"';}
const trigger=(inside=false)=>'<button type="button" class="v52-card-switch'+(inside?' v52-card-switch-inside':'')+'" data-action="v52-card-open" aria-haspopup="dialog" aria-label="切换会员卡">'+(inside?'切换':'切换会员卡')+' <span aria-hidden="true">⇄</span></button>';
const cardBadge=c=>c.isChild?'<small class="v52-card-kind"><em>儿童</em></small>':'';
function open(){
 if(A.S.guest)return A.go('U02');
 const rows=list(),selected=current();
 A.modal('切换会员卡','<p class="v52-switch-intro">选择本次展示的会员卡</p><div class="v52-card-list">'+rows.map(c=>'<button type="button" class="v52-card-option'+(c.key===selected?.key?' on':'')+'"'+colorAttributes(c)+' data-action="v52-card-select" data-key="'+E(c.key)+'" aria-pressed="'+(c.key===selected?.key)+'" '+(!c.usable?'disabled':'')+'><span class="v52-card-option-main"><b>'+E(c.planName)+'</b>'+cardBadge(c)+'<time>有效至 '+E(c.expiry||'—')+'</time></span><span class="v52-card-mark">'+E(c.key===selected?.key?'✓ 当前使用':c.usable?'选择此卡':c.status)+'</span></button>').join('')+(rows.length?'':empty('当前手机号在本会所暂无已绑定的会员卡'))+'</div><button type="button" class="btn light full v52-switch-cancel" data-action="close">取消</button>');
}
A.actions['v52-card-open']=open;
A.actions['v52-card-select']=d=>{const c=select(d.key);A.close();A.render();A.toast('已切换至'+c.planName);};
const previousInfo=A.v05.membershipInfo,previousCard=A.v05.membership;
const useCurrent=forced=>!forced||forced===A.v04.role();
const previousEmpty=A.v05.noMembership;
A.v05.noMembership=(...args)=>{
 const h=previousEmpty(...args);return account()&&!current()?h.replace(/<b>[\s\S]*?<\/b>/,'<b>暂无会籍</b>').replace('有效期以所购卡券为准','开通会员，悦享会所礼遇'):h;
};
function displayTitle(c){
 const m=A.v09.me(),title=A.S.configs['member-ui-'+shop()]?.[A.v04.role()]?.title;
 const standard=['宸享卡','宸阖卡','宸和卡','单次体验卡','会籍业主','家庭成员','悦享生活'];
 return c.memberId===m?.id&&c.planId===m.planIds?.[0]&&title&&!standard.includes(title)?A.v11Membership.planName(title):c.planName;
}
A.v05.membershipInfo=forced=>{
 const info=previousInfo(forced);if(!useCurrent(forced)||A.S.guest||!A.S.identity?.startsWith('m'))return info;
 const c=current();return c?{...info,title:displayTitle(c),expiry:c.expiry,validity:'有效至 '+c.expiry,backgroundColor:c.backgroundColor,holder:c.holder,cardKey:c.key,isChild:c.isChild,noMembership:false}:{...info,title:'暂无会籍',expiry:'',validity:'开通会员，悦享会所礼遇',noMembership:true};
};
A.v05.membership=forced=>{
 if(!useCurrent(forced)||A.S.guest||!A.S.identity?.startsWith('m'))return previousCard(forced);
 const c=current();if(!c)return A.v05.noMembership();
 let h=previousCard(forced);
 h=h.replace(/<a\b[^>]*class="v09-wallet-card"[^>]*>[\s\S]*?<\/a>/,()=>'<a href="'+A.href('U03')+'" class="v09-wallet-card" title="'+E(c.planName)+'"><b>'+E(displayTitle(c))+'</b>'+cardBadge(c)+'<time datetime="'+E(c.expiry)+'">有效至 '+E(c.expiry)+'</time></a>');
 h=h.replace('<span class="v09-wallet-pocket"',()=>trigger(true)+'<span class="v09-wallet-pocket"');
 return '<div class="v52-membership'+(c.isChild?' v52-child-card':'')+'"'+colorAttributes(c)+'>'+h+'</div>';
};
// 简约横卡和云遮月卡套均读取同一选择，装修预览也遵循现有组件链。
const component=A.v07Decoration.component;
A.v07Decoration.component=(c,...args)=>{
 const h=component(c,...args);if(c.type!=='membership'||!h||h.includes('v52-card-switch-inside')||!current())return h;
 return h.replace('class="v11-membership-compact"','class="v11-membership-compact v52-card-with-switch"'+colorAttributes(current())).replace(/(<a\b[^>]*class="v12-member-copy"[^>]*>)([\s\S]*?)(<\/a>)/,(_all,start,body,end)=>start+body.replace('</b>','</b>'+cardBadge(current()))+end).replace(/(<\/div>)(<\/section>)$/,()=>trigger(true)+'</div></section>');
};
for(const route of ['U03','U12']){
 const view=A.views[route];A.register({[route]:()=>{
  let h=view(),c=current();if(!c)return h;
  const summary=cardBadge(c)+trigger();
  if(route==='U03')h=h.replace(/(<section\b[^>]*v07-rights-stats[^>]*>)([\s\S]*?)(<h2>[\s\S]*?<\/h2>)/,(_a,start,before,title)=>start+before+title+'<div class="v52-card-context">'+summary+'</div>');
  else h=h.replace(/(<div class="v07-profile-meta">)([\s\S]*?)(<\/div>)/,(_a,start,body,end)=>start+'<div class="v52-selected-card"'+colorAttributes(c)+'><b>'+E(c.planName)+'</b>'+cardBadge(c)+'<time>有效至 '+E(c.expiry)+'</time></div>'+trigger()+end);
  return h;
 }});
}
const oldCode=A.actions['member-code'];
A.actions['member-code']=()=>{
 if(A.S.guest)return oldCode();
 const c=current();if(!c)return A.modal('暂无可用会员卡',empty('当前暂无有效会员卡，请联系会所办理或续期'));
 A.modal('会员码','<div class="v52-member-code"><h3>'+E(c.planName)+'</h3><p>'+E(c.holder)+(c.isChild?' · 儿童':'')+'</p><div class="owner-member-qr" data-qr="'+E(code(c))+'"></div><time>有效至 '+E(c.expiry)+'</time><p class="v52-code-note">'+E(A.projects[shop()])+' · 演示会员码</p>'+trigger()+'</div>');
};
function reviewCardCode(f){
 const c=parseCode(f.code),rows=A.S.orders.filter(o=>o.project===shop()&&o.memberId===c.memberId&&o.paid&&o.status==='待履约'&&o.date>=iso());
 A.modal('会员可核销服务',kv('持卡人',E(c.holder))+kv('会员卡',E(c.planName))+rows.map(o=>'<div class="card"><h4>'+E(o.title)+'</h4><p>'+E(o.date+' '+o.time)+'</p>'+btn('选择并确认位置','verify-location',{id:o.id},'btn full space')+'</div>').join('')+(rows.length?'':empty('当前持卡人在本会所暂无可核销预约')));
}
for(const key of ['review-code','v07-verify']){
 const previous=A.forms[key];A.forms[key]=f=>String(f.code||'').trim().startsWith('CHENCLUB:MEMBER:')?reviewCardCode(f):previous(f);
}
const verifyView=A.views.S05;A.register({S05:()=>verifyView().replace('将预约凭证二维码放入框内','将会员码或预约凭证二维码放入框内').replace('凭证编号（也可手动输入）','会员码或凭证编号（也可手动输入）').replace('确认核销','识别并查询')});
function seedDemo(){
 const project='bj',parentId='V52-DEMO-PARENT',childId='V52-DEMO-CHILD',planId='V52-DEMO-CHILD-PLAN';
 let parent=A.S.v02.members.find(m=>m.id===parentId);
 if(!parent){
  const expiry=iso(new Date(new Date().getFullYear()+1,11,31)),base={customerDemo:true,v52Demo:true,project,phone:'13800005200',expiry,joinDate:iso(),bindDate:iso(),family:[],rights:[],v07Balances:{}};
  B.plans.push({id:planId,project,name:'儿童会员卡',status:'已发布',membership:true,createdScope:'platform',items:[],couponIds:[],v52Demo:true});
  parent={...base,id:parentId,name:'陈女士（演示）',identity:'ma',memberRole:'owner',family:[childId],planIds:['V07-PLAN-bj-1']};
  const child={...base,id:childId,name:'陈小宸（演示）',identity:'mc',memberRole:'family',family:[],planIds:[planId]};
  A.S.v02.members.push(parent,child);B.v52FamilyDemo=true;
 }
 A.S.project=project;A.S.guest=false;A.S.identity='ma';A.S.memberRole='owner';Object.assign(A.S.profile,{nickname:parent.name,name:parent.name,phone:parent.phone});A.save();return list();
}
A.membershipCards={list,current,select,code,parseCode,seedDemo,colorAttributes};
if(new URLSearchParams(location.search||'').get('cardsDemo')==='family'&&!B.v52FamilyDemo)seedDemo();
})();
