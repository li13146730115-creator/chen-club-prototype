/* 平台建卡分配店铺；权益和会员创建来源独立保存。 */
(()=>{'use strict';
const A=Club;if(A.v26MembershipScope)return;
const M=A.v07,T=A.v10,X=A.v11Membership,Y=A.v12Membership,{B,shop}=M,V=A.S.v02;
const {E,btn,link,input,select,form,table,kv,empty}=A,old={...A.views};
const keys=(f,p)=>Object.keys(f).filter(k=>k.startsWith(p)&&f[k]).map(k=>k.slice(p.length));
const merchant=()=>A.route.startsWith('M');
const creationFields=()=>merchant()?{createdScope:'shop',createdShop:shop()}:{createdScope:'platform',createdShop:''};
const source=x=>x?.createdScope||'legacy';
const sourceLabel=x=>source(x)==='platform'?'平台创建':source(x)==='shop'?'店铺创建 · '+(A.projects[x.createdShop]||'未指定'):'历史来源';
const projects=m=>Array.isArray(m?.projects)?m.projects:m?.project?[m.project]:[];
const belongs=(m,project)=>!!m&&projects(m).includes(project);
function formProjects(f){let list;if(Object.hasOwn(f,'projects')){try{list=typeof f.projects==='string'?JSON.parse(f.projects):f.projects;}catch{throw Error('项目归属数据无效');}}else list=f.project?[f.project]:projects(V.members.find(m=>m.id===f.id));if(!Array.isArray(list)||!list.length||list.some(p=>!A.projects[p]))throw Error('请至少选择一个有效归属项目');return [...new Set(list)];}
function memberForForm(f){const m=V.members.find(m=>m.id===f.id);return {...(m||creationFields()),project:f.project||m?.project||shop(),projects:Object.hasOwn(f,'projects')||f.project?formProjects(f):projects(m).length?projects(m):[shop()]};}
function preserveForeignPlan(m,id){const p=B.plans.find(p=>p.id===id);return merchant()&&!!p&&p.project!==shop()&&belongs(m,p.project)&&!!m?.planIds?.includes(id);}
function preserveForeignManual(m,id){const t=B.marketingCoupons.find(t=>t.id===id);return merchant()&&!!t&&t.project!==shop()&&belongs(m,t.project)&&!!m?.manualCouponIds?.includes(id);}
function familyProjectFields(m,f){const selected=formProjects(f),list=m?[...new Set([...projects(m),...(merchant()?[shop()]:selected)])]:selected;return {project:m?.project&&list.includes(m.project)?m.project:list[0],projects:list};}
function canGrant(m,t){return !!m&&!!t&&belongs(m,t.project);}
function assertGrant(m,t){if(!canGrant(m,t))throw Error('权益不适用该会员的归属项目');}
function assertMember(id){const m=V.members.find(m=>m.id===id);if(!m||merchant()&&!belongs(m,shop()))throw Error('请选择本店会员');return m;}
function assertCoupon(t){if(!t||t.project!==shop())throw Error('请选择本店权益');if(merchant()&&source(t)==='platform')throw Error('平台权益由平台维护，店铺仅可查看和绑定');if(!merchant()&&source(t)==='shop')throw Error('店铺权益由创建店铺维护，平台可在会员卡中关联');}
function assertPlatform(){if(!A.route.startsWith('A'))throw Error('会员卡由平台统一创建和维护');}
A.v26MembershipScope={creationFields,source,sourceLabel,projects,belongs,formProjects,memberForForm,canGrant,assertGrant,assertCoupon,preserveForeignPlan,preserveForeignManual,familyProjectFields};
M.members=(p=shop())=>V.members.filter(m=>belongs(m,p));

// 创建来源仅用于审计，绑定权限按项目归属；商家编辑不得覆盖外项目关系。
const saveMember=A.forms['v08-member-save'];A.forms['v08-member-save']=f=>{
 const isMerchant=merchant(),m=f.id?assertMember(f.id):null;
 if(isMerchant&&f.project&&f.project!==shop())throw Error('店铺仅可维护本店会员');
 const selected=isMerchant?(m?projects(m):[shop()]):formProjects(f),project=m&&selected.includes(m.project)?m.project:selected[0];
 if(isMerchant&&Object.hasOwn(f,'projects')&&JSON.stringify(formProjects(f))!==JSON.stringify(selected))throw Error('归属项目由平台统一维护');
 const next={...f,project,projects:JSON.stringify(selected)};
 if(isMerchant&&m){for(const id of keys(f,'plan-'))if(!B.plans.some(p=>p.id===id&&p.project===shop()))throw Error('只能修改本店会员卡');for(const id of keys(f,'manualCoupon-'))if(!B.marketingCoupons.some(t=>t.id===id&&t.project===shop()))throw Error('只能修改本店权益');for(const id of m.planIds||[])if(B.plans.find(p=>p.id===id)?.project!==shop())next['plan-'+id]='yes';for(const id of m.manualCouponIds||[])if(B.marketingCoupons.find(t=>t.id===id)?.project!==shop())next['manualCoupon-'+id]='yes';}
 const removed=m?projects(m).filter(p=>!selected.includes(p)):[];
 if(removed.some(p=>A.S.v19StoredValue?.ledger.some(r=>(r.memberId===m.id||m.family?.includes(r.memberId))&&r.project===p)))throw Error('该项目已有储值流水，不能移除归属项目；原钱包与历史记录须保留');
 for(const id of keys(next,'manualCoupon-'))assertGrant(memberForForm(next),B.marketingCoupons.find(t=>t.id===id));
 const r=saveMember(next);if(isMerchant)A.go('M28');return r;
};
// 权益来源从创建入口写入；平台／店铺互相只读，关联会员卡不改变权益来源。
const couponSave=A.forms['v20-coupon-save'];A.forms['v20-coupon-save']=f=>{const id=A.params.get('id'),t=id?B.marketingCoupons.find(t=>t.id===id):null;if(id)assertCoupon(t);return couponSave(f);};
const couponPublish=A.actions['v11-coupon-publish'];A.actions['v11-coupon-publish']=d=>{assertCoupon(B.marketingCoupons.find(t=>t.id===d.id));return couponPublish(d);};
const couponName=t=>Y.selectedItems(t).map(Y.content).join('；');
const summary=t=>couponName(t)+(t.inventoryMode==='stock'?' · 库存 '+t.stock+' 张 · 按会籍配置赠送':' · 历史权益 '+t.quantity+(t.unit||'次'));
const badge=x=>'<span class="v26-source '+source(x)+'">'+E(sourceLabel(x))+'</span>';
function editCoupon(){const id=A.params.get('id'),t=id?B.marketingCoupons.find(t=>t.id===id&&t.project===shop()):null;if(id&&!t)return empty('请选择本店权益');if(t&&(merchant()&&source(t)==='platform'||!merchant()&&source(t)==='shop'))return '<div class="v26-readonly"><h3>'+E(t.name)+'</h3>'+badge(t)+kv('归属店铺',E(A.projects[t.project]))+kv('适用范围',source(t)==='shop'?'本项目会员':'所属项目的会员')+kv('权益内容',E(couponName(t)))+kv('状态',E(t.status))+'<p>该权益由'+(source(t)==='shop'?'创建店铺':'平台')+'维护，当前为只读查看。</p>'+link('返回权益管理',merchant()?'M13':'A33',{},'btn light')+'</div>';
 let h=old[A.route]();const s=t||creationFields();return '<div class="v26-coupon-context">'+badge(s)+'<span>'+E(A.projects[shop()])+' · '+(source(s)==='shop'?'本项目会员可绑定':'所属项目的会员均可绑定')+'</span></div>'+h.replace('选择适用会籍卡后设置赠送数量','可先保存权益，再由平台建卡时关联；已选会籍可设置赠送数量');}
function couponList(){let h=old[A.route]();h=h.replace(/<tr>[\s\S]*?<\/tr>/g,row=>{const id=row.match(/data-action="v11-coupon-publish"[^>]*data-id="([^"]+)"/)?.[1],t=B.marketingCoupons.find(t=>E(t.id)===id);if(!t)return row;row=row.replace(/(<td>[\s\S]*?<\/td>)(<td>)/,(_,first,next)=>first+next+badge(t)+'<br>');if(merchant()&&source(t)==='platform'||!merchant()&&source(t)==='shop')row=row.replace(/<td>(?:<a[^>]*>编辑<\/a>)[\s\S]*?<\/td>$/,()=>'<td>'+link('查看',merchant()?'M14':'A34',{id:t.id},'link')+'</td>');return row;});return '<div class="v26-policy-note">平台与店铺均可创建权益；会员可绑定所属项目的平台权益和项目权益。权益可先创建，再由平台会员卡关联。</div>'+h;}
A.register({A33:couponList,M13:couponList,A34:editCoupon,M14:editCoupon});

// 会员卡在平台建，project只表示归属店铺；权益选择与全局当前店铺相互独立。
let cardDraft=null,cardContext='';
function getCardDraft(){const id=A.params.get('id')||'',context=id+'|'+shop();if(!cardDraft||context!==cardContext){const p=id?B.plans.find(p=>p.id===id):null;cardDraft=p?JSON.parse(JSON.stringify(p)):{name:'',project:shop(),couponIds:[],gift:{},backgroundColor:''};cardDraft.gift=Object.fromEntries((p?.couponIds||[]).map(id=>[id,B.marketingCoupons.find(t=>t.id===id)?.giftQuantities?.[p.id]??1]));cardContext=context;}return cardDraft;}
const cardOptions=project=>B.marketingCoupons.filter(t=>t.project===project&&t.status==='已发布');
function changeCardShop(project){if(!A.projects[project])throw Error('请选择归属店铺');const d=getCardDraft(),p=B.plans.find(p=>p.id===d.id);if(p&&p.project!==project&&V.members.some(m=>m.planIds?.includes(p.id)))throw Error('该会员卡已绑定会员，不能修改归属店铺');if(d.project!==project){d.project=project;d.couponIds=[];d.gift={};}return d;}
function cardEditor(){assertPlatform();const d=getCardDraft(),id=A.params.get('id');if(id&&!d.id)return empty('会员卡不存在');const ts=cardOptions(d.project);return '<div class="v07-pc-form v26-card-editor"><div class="v07-pc-toolbar"><h3>'+E(d.id?'编辑会员卡':'新增会员卡')+'</h3>'+link('返回会籍卡管理','A05',{},'btn light')+'</div>'+form('v20-membership-save','<input type="hidden" name="id" value="'+E(d.id||'')+'">'+input('name','会籍卡名称',d.name,'text','required')+input('backgroundColor','会员卡背景色（可选）',d.backgroundColor||'','text','maxlength="7" placeholder="#RRGGBB，留空沿用预设" data-v53-card-color')+'<label class="v53-card-color-picker"><span>选择背景色</span><input type="color" value="'+E(d.backgroundColor||'#293e39')+'" data-v53-card-color-picker></label>'+select('project','归属店铺',Object.entries(A.projects),d.project).replace('<select name="project"','<select name="project" data-v26-card-shop')+'<div class="v26-policy-note">会员卡由平台统一创建。请选择归属店铺并关联权益；办卡时按会员归属项目发放适用权益，店铺权益发给本项目会员。</div><h3>关联营销卡券</h3><p class="muted">可关联该店铺的已发布平台权益、店铺权益；数量为每位会员办卡时的赠送数量。</p><div class="v20-coupon-choices">'+ts.map(t=>'<label><input type="checkbox" name="coupon-'+E(t.id)+'" '+(d.couponIds.includes(t.id)?'checked':'')+'><div><b>'+E(t.name)+'</b><small>'+E(summary(t))+'</small>'+badge(t)+'<small>'+(source(t)==='shop'?'本项目会员可绑定':'所属项目会员可绑定')+'</small></div><span class="v26-gift-field">赠送数量<input aria-label="'+E(t.name)+'赠送数量" name="gift-'+E(t.id)+'" type="number" min="1" max="9999" step="1" value="'+E(d.gift[t.id]??t.giftQuantities?.[d.id]??1)+'"></span></label>').join('')+(ts.length?'':empty('该店铺暂无已发布权益，请先创建权益并发布'))+'</div>','保存会籍卡')+'</div>';}
A.forms['v20-membership-save']=f=>{
 assertPlatform();const d=getCardDraft(),id=d.id,p=id?B.plans.find(p=>p.id===id):null,project=f.project||d.project,ids=keys(f,'coupon-');
 if(!f.name?.trim())throw Error('请填写会籍卡名称');if(!A.projects[project])throw Error('请选择归属店铺');if(p&&p.project!==project&&V.members.some(m=>m.planIds?.includes(p.id)))throw Error('该会员卡已绑定会员，不能修改归属店铺');
 const backgroundColor=String(f.backgroundColor??d.backgroundColor??'').trim();if(backgroundColor&&!/^#[0-9a-fA-F]{6}$/.test(backgroundColor))throw Error('背景颜色须为 #RRGGBB 格式');
 const ts=ids.map(id=>cardOptions(project).find(t=>t.id===id));if(ts.some(t=>!t))throw Error('仅可关联归属店铺下本店适用的已发布权益');
 const gifts=Object.fromEntries(ts.map(t=>{const n=Number(f['gift-'+t.id]??d.gift[t.id]??t.giftQuantities?.[id]??1);if(!Number.isSafeInteger(n)||n<1||n>9999)throw Error('赠送数量须为1—9999张');return [t.id,n];}));
 const plan=p||{id:A.C.uid('PLAN'),status:'草稿',created:A.C.now(),membership:true,createdScope:'platform',createdShop:''};if(!p)B.plans.push(plan);
 Object.assign(plan,{name:X.planName(f.name.trim()),project,backgroundColor,createdScope:'platform',createdShop:'',couponIds:ids,items:ts.map(t=>({templateId:t.id,item:t.item,alias:t.name,quantity:t.inventoryMode==='stock'?gifts[t.id]:t.quantity,unit:t.unit}))});
 for(const t of B.marketingCoupons){t.planIds=(t.planIds||[]).filter(pid=>pid!==plan.id);if(!ids.includes(t.id)){if(t.giftQuantities)delete t.giftQuantities[plan.id];continue;}t.planIds.push(plan.id);t.giftQuantities={...t.giftQuantities,[plan.id]:gifts[t.id]};}
 for(const t of ts)if(plan.status==='已发布')X.grantTemplate(t);
 cardDraft=null;cardContext='';B.membershipDraft=null;A.S.project=project;A.save();A.go('A05');A.toast('平台会员卡已保存并归属'+A.projects[project]);
};
const planPublish=A.actions['v07-plan-publish'];A.actions['v07-plan-publish']=d=>{assertPlatform();const p=B.plans.find(p=>p.id===d.id);if(!p||p.project!==shop())throw Error('请选择当前归属店铺会员卡');planPublish(d);if(p.status==='已发布')for(const t of cardOptions(p.project).filter(t=>p.couponIds?.includes(t.id)))X.grantTemplate(t);};
A.register({A29:cardEditor,A05:()=>'<div class="v26-policy-note">会员卡由平台统一创建、分配归属店铺；当前展示 '+E(A.projects[shop()])+' 的会员卡。可在右上角切换店铺查看。</div>'+old.A05(),M30:()=>'<div class="v26-policy-note">会员卡由平台统一创建并分配至店铺，本店仅可查看。为会员办卡请前往 '+link('会员管理','M28',{},'link')+'。</div>'+table(['会员卡','归属店铺','关联权益','状态','操作'],M.plans().map(p=>[E(p.name),E(A.projects[p.project]),(p.couponIds||[]).map(id=>B.marketingCoupons.find(t=>t.id===id)).filter(Boolean).map(t=>E(t.name)+'<small class="v08-cell-sub">'+E(sourceLabel(t))+'</small>').join('')||'暂无关联权益',E(p.status),btn('查看','v20-plan-view',{id:p.id},'link')]))});
A.actions['v20-plan-view']=d=>{const p=B.plans.find(p=>p.id===d.id&&p.project===shop());if(!p)throw Error('请选择本店会员卡');A.v08.rightDrawer('会员卡详情','<h2>'+E(p.name)+'</h2>'+kv('归属店铺',E(A.projects[p.project]))+kv('创建方','平台统一创建')+kv('状态',E(p.status))+table(['权益','来源／绑定范围','赠送数量'],(p.couponIds||[]).map(id=>B.marketingCoupons.find(t=>t.id===id)).filter(Boolean).map(t=>[E(t.name),E(sourceLabel(t))+'<small class="v08-cell-sub">'+('本项目会员')+'</small>',E(t.giftQuantities?.[p.id]??1)]))+(!merchant()?link('编辑会籍卡','A29',{id:p.id},'btn'):''));};
A.actions['v26-card-shop']=d=>{assertPlatform();changeCardShop(d.project);A.render();};
document.addEventListener('change',e=>{if(!e.target.matches?.('[data-v26-card-shop]'))return;const f=e.target.form,d=getCardDraft(),values=Object.fromEntries(new FormData(f));d.name=values.name;d.backgroundColor=values.backgroundColor||'';d.couponIds=keys(values,'coupon-');d.gift=Object.fromEntries(keys(values,'gift-').map(id=>[id,values['gift-'+id]]));try{changeCardShop(e.target.value);A.render();}catch(err){e.target.value=d.project;A.toast(err.message);}});
document.addEventListener('club:before-render',()=>{if(location.hash.split('?')[0]!=='#/A29'){cardDraft=null;cardContext='';}});

// 平台统一维护多项目归属；店铺只操作本项目的办卡关系。
const projectNames=m=>projects(m).map(p=>A.projects[p]).filter(Boolean).join('、');
const editableProjects=m=>merchant()?[shop()]:projects(m);
const visiblePlans=m=>B.plans.filter(p=>editableProjects(m).includes(p.project)&&p.status==='已发布');
function planChoices(m,d){return editableProjects(m).map(project=>{
 const ps=visiblePlans(m).filter(p=>p.project===project);
 return '<section class="v26-project-plans"><h4>'+E(A.projects[project])+'</h4><div class="v20-coupon-choices">'+ps.map(p=>'<label><input type="checkbox" name="plan-'+E(p.id)+'" '+(d['plan-'+p.id]?'checked':'')+'><div><b>'+E(p.name)+'</b><small>'+E((p.couponIds||[]).map(id=>B.marketingCoupons.find(t=>t.id===id)?.name).filter(Boolean).join('、')||'暂无自动发券')+'</small></div></label>').join('')+(ps.length?'':empty('该项目暂无已发布会员卡'))+'</div></section>';
 }).join('');}
function memberRows(){const f=A.filters['v08-A07']||{},rows=(merchant()?M.members():V.members).filter(m=>(!f.query||(m.name+' '+m.phone).includes(f.query))&&(!f.status||(m.planIds||[]).some(id=>B.plans.find(p=>p.id===id)?.name.includes(f.status))));
 return '<div class="v26-policy-note">'+(merchant()?'本店会员可绑定平台分配的本店会员卡，以及本项目的平台权益、店铺权益。其他项目关系由平台统一维护。':'会员由平台统一管理，可多选归属项目；每个项目均可绑定该项目的平台权益和店铺权益，创建入口不影响权益资格。')+'</div><div class="v07-pc-toolbar"><h3>会员管理</h3>'+link('新增会员',merchant()?'M29':'A21',{},'btn')+'</div>'+form('v11-member-search','<div class="v11-inline-filter">'+input('query','会员姓名／手机号',f.query||'','search')+input('status','会籍卡名称',f.status||'','search')+'</div>','查询')+table(['会员姓名','归属项目','创建来源','联系方式','会籍有效期','已绑定会籍','权益卡包','操作'],rows.map(m=>{
 const ps=(m.planIds||[]).map(id=>B.plans.find(p=>p.id===id)).filter(p=>p&&(!merchant()||p.project===shop())),all=T.issued(m.id).filter(a=>!merchant()||a.project===shop()),active=all.filter(a=>X.usableAsset(a,m)).reduce((n,a)=>n+a.remaining,0);
 return [E(m.name),E(projectNames(m)),badge(m),E(m.phone),E(m.expiry),ps.map(p=>E(p.name)+'<small class="v08-cell-sub">'+E(A.projects[p.project])+'</small>').join('')||'未绑定',btn('权益卡包 · '+active,'v11-member-wallet',{id:m.id},'link'),btn('查看','v08-member-detail',{id:m.id},'link')+link('编辑',merchant()?'M29':'A21',{id:m.id},'link space')+btn('绑定权益','v07-bind-open',{id:m.id},'link space')+btn('手动推送','v11-member-push',{id:m.id},'link space')];}));}
function changeMemberProjects(selected,values){if(merchant())throw Error('归属项目由平台统一维护');const d=Y.memberDraft();if(values){for(const k of Object.keys(d))if(k.startsWith('plan-')||k.startsWith('manualCoupon-'))delete d[k];Object.assign(d,values);}if(!Array.isArray(selected)||selected.some(p=>!A.projects[p]))throw Error('请选择有效归属项目');d.projects=JSON.stringify([...new Set(selected)]);d.project=selected.includes(d.project)?d.project:selected[0]||'';
 for(const id of keys(d,'plan-'))if(!selected.includes(B.plans.find(p=>p.id===id)?.project))delete d['plan-'+id];
 const ids=keys(d,'plan-');for(const id of keys(d,'manualCoupon-')){const t=B.marketingCoupons.find(t=>t.id===id);if(!t||!selected.includes(t.project)||t.planIds?.length&&!t.planIds.some(pid=>ids.includes(pid)))delete d['manualCoupon-'+id];}return d;}
A.v26MembershipScope.changeMemberProjects=changeMemberProjects;
function memberEditor(){const id=A.params.get('id'),m=id?V.members.find(m=>m.id===id):null;if(id&&(!m||merchant()&&!belongs(m,shop())))return empty('请选择本店会员');let h=old.A21();const d=Y.memberDraft(),ps=JSON.parse(d.projects),context={...(m||creationFields()),projects:ps};
 h=h.replace('<h3>基本信息</h3>','<h3>基本信息</h3><div class="v26-member-source">'+kv('创建来源',badge(m||context))+'<small>来源仅作建档记录，权益资格按归属项目判断。</small></div>');
 const projectField=merchant()?'<div class="field v26-member-projects"><span>归属项目</span><input type="hidden" name="project" value="'+E(shop())+'"><input type="hidden" name="projects" value="'+E(d.projects)+'"><div>'+E(projectNames(context))+'</div><small>当前维护 '+E(A.projects[shop()])+'，归属项目由平台统一管理。</small></div>':'<fieldset class="v26-member-projects"><legend>归属项目 <small>可多选</small></legend><input type="hidden" name="projects" value="'+E(d.projects)+'"><div>'+Object.entries(A.projects).map(([p,name])=>'<label><input type="checkbox" data-v26-member-project value="'+E(p)+'" '+(ps.includes(p)?'checked':'')+'>'+E(name)+'</label>').join('')+'</div><small>选择项目后，可办理对应会员卡并绑定平台＋项目权益。</small></fieldset>';
 h=h.replace(/<label class="field"><span>归属店铺<\/span><select name="project"[^>]*>[\s\S]*?<\/select><\/label>/,projectField);
 h=h.replace('选择会籍后按配置数量发放适用权益券；手动选择的权益券随会员档案一并保存。','按归属项目选择会员卡，办卡后发放关联的平台权益和项目权益；手动选择的权益券随会员档案一并保存。');
 h=h.replace(/<div class="v20-coupon-choices v12-member-plans">[\s\S]*?(?=<div class="v12-manual-summary">)/,'<div class="v12-member-plans">'+planChoices(context,d)+'</div>');
 if(merchant())h=h.replaceAll('#/A07','#/M28');return h;}
A.register({A07:memberRows,A21:memberEditor,M28:memberRows,M29:memberEditor});
document.addEventListener('change',e=>{if(!e.target.matches?.('[data-v26-member-project]'))return;const el=e.target.form,values=Object.fromEntries(new FormData(el)),selected=[...el.querySelectorAll('[data-v26-member-project]:checked')].map(n=>n.value);changeMemberProjects(selected,values);A.render();});
A.actions['v08-member-detail']=d=>{const m=assertMember(d.id),ps=(m.planIds||[]).map(id=>B.plans.find(p=>p.id===id)).filter(p=>p&&(!merchant()||p.project===shop()));A.v08.rightDrawer('会员详情','<h2>'+E(m.name)+'</h2>'+kv('创建来源',badge(m))+kv('联系方式',E(m.phone))+kv('归属项目',E(projectNames(m)))+kv('会籍卡',ps.map(p=>E(A.projects[p.project])+' · '+E(p.name)).join('<br>')||'未绑定')+kv('家庭成员',E((m.family||[]).map(id=>V.members.find(x=>x.id===id)?.name).filter(Boolean).join('、')||'未绑定'))+X.memberWallet(m));};
A.actions['v11-member-wallet']=d=>{const m=assertMember(d.id);A.v08.rightDrawer('会员权益卡包',kv('归属项目',E(projectNames(m)))+X.memberWallet(m));};
A.actions['v07-bind-open']=d=>{const m=assertMember(d.id),draft=Object.fromEntries((m.planIds||[]).map(id=>['plan-'+id,'yes']));A.modal('绑定会员权益',form('v07-bind-save','<input type="hidden" name="memberId" value="'+E(m.id)+'">'+kv('会员',E(m.name))+kv('归属项目',E(projectNames(m)))+'<div class="v26-policy-note">按项目办理会员卡，自动发放关联的平台权益与项目权益。'+(merchant()?'仅修改本店绑定，保留其他项目的会员卡。':'')+'</div>'+planChoices(m,draft),'保存绑定'),true);};
A.forms['v07-bind-save']=f=>{const m=assertMember(f.memberId),ids=keys(f,'plan-');if(ids.some(id=>!visiblePlans(m).some(p=>p.id===id)))throw Error('请选择所属项目已发布会员卡');const preserved=merchant()?(m.planIds||[]).filter(id=>B.plans.find(p=>p.id===id)?.project!==shop()):[];M.bind(m.id,[...new Set([...ids,...preserved])]);A.close();A.render();};
A.actions['v11-member-push']=d=>{const m=assertMember(d.id),ts=B.marketingCoupons.filter(t=>editableProjects(m).includes(t.project)&&t.status==='已发布'&&t.planIds.some(id=>m.planIds?.includes(id)));A.modal('手动推送权益券',form('v11-member-push','<input type="hidden" name="memberId" value="'+E(m.id)+'">'+kv('会员',E(m.name))+select('templateId','选择权益券',ts.map(t=>[t.id,A.projects[t.project]+' · '+t.name+' · '+sourceLabel(t)+' · '+(t.inventoryMode==='stock'?'库存 '+t.stock+' 张':'历史权益券')]),'')+input('quantity','推送数量（张）',1,'number','min="1" max="9999" required')+kv('有效期','跟随会籍至 '+E(m.expiry))+(ts.length?'':empty('请先绑定所属项目的适用会员卡，或发布权益券')),'确认推送'));};
const pushMember=A.forms['v11-member-push'];A.forms['v11-member-push']=f=>{const m=assertMember(f.memberId),t=B.marketingCoupons.find(t=>t.id===f.templateId);if(!t||!editableProjects(m).includes(t.project))throw Error('请选择本项目适用权益');assertGrant(m,t);return pushMember(f);};
for(const[id,title,hidden]of [['M28','会员管理',false],['M29','会员资料编辑',true],['M30','会员卡（平台分配）',false]])if(!A.pages.some(p=>p.id===id))A.pages.push({id,title,role:'M',desc:title,hidden});
for(const g of A.navigationGroups||[])if(g.ids.includes('M05'))for(const id of ['M28','M29','M30'])if(!g.ids.includes(id))g.ids.push(id);
})();
