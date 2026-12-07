/* 私教资料与预约服务共用价格、排期及履约模型，按店铺隔离。 */
(()=>{'use strict';
const A=Club;if(A.v21Coaches)return;
const M=A.v07,{shop,iso}=M,{E,btn,link,input,select,form,table,empty}=A,U=A.v07UI,S=A.S;
const state=S.v21Coaches??={categories:[],entries:[],seeded:false};
const dateAt=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d);};
const categories=()=>state.categories.filter(c=>c.project===shop());
const rows=({online=false}={})=>state.entries.filter(c=>c.project===shop()&&(!online||c.status==='已上线'&&S.staff.find(s=>s.id===c.id)?.status!=='停用'));
const read=id=>rows().find(c=>c.id===id);
const baseServices=()=>A.services.filter(s=>s.project===shop()&&!s.v21CoachId&&/私教|课程/.test(s.kind));
function categorySave(f){
 if(f.project&&f.project!==shop())throw Error('店铺已切换，请重新打开私教类别设置');
 const name=String(f.name||'').trim();if(!name||name.length>20)throw Error('请填写20字以内的分类名称');let c=f.id?categories().find(c=>c.id===f.id):null;
 if(f.id&&!c)throw Error('请选择本店分类');if(categories().some(x=>x.id!==c?.id&&x.name===name))throw Error('该分类已存在');
 const created=!c,previous=c?.name;if(!c){c={id:A.C.uid('PTCAT'),project:shop()};state.categories.push(c);}c.name=name;
 try{if(A.save()===false)throw Error('本地保存失败，请重试');return c;}catch(error){if(created)state.categories.splice(state.categories.indexOf(c),1);else c.name=previous;throw error;}
}
function categoryDelete(f){
 if(f.project&&f.project!==shop())throw Error('店铺已切换，请重新打开私教类别设置');
 const c=categories().find(x=>x.id===f.id);if(!c)throw Error('请选择本店分类');
 if(rows().some(x=>x.categoryId===c.id))throw Error('分类正在被私教使用，请先调整私教分类');
 if(Object.values(S.decoration?.drafts||{}).concat(Object.values(S.decoration?.published||{})).some(v=>v.components?.some(x=>x.coachCategoryId===c.id)))throw Error('分类正在被装修组件引用，请先调整组件');
 const index=state.categories.indexOf(c);state.categories.splice(index,1);
 try{if(A.save()===false)throw Error('本地保存失败，请重试');return c;}catch(error){state.categories.splice(index,0,c);throw error;}
}
if(!state.seeded){
 for(const project of Object.keys(A.projects)){
  const cats=['力量训练','体态塑形','核心稳定'].map((name,i)=>({id:'PTCAT-'+project+'-'+i,project,name}));state.categories.push(...cats);
  const base=A.services.find(s=>s.project===project&&/健身/.test(s.name)&&/私教/.test(s.kind));
  if(!base)continue;
  for(const [i,c]of S.staff.filter(c=>c.project===project&&/健身/.test(c.role)&&c.services?.includes(base.id)).entries()){
   const price=A.offer(base,'na').amount;
   state.entries.push({id:c.id,project,name:c.name.replace(/（演示）/g,''),categoryId:cats[i%cats.length].id,baseService:base.id,baseServices:[base.id],serviceId:'',price:Number.isSafeInteger(price)?price:null,duration:60,photo:c.photo||'assets/home-coach.jpg',specialties:c.specialties||cats[i%cats.length].name,introduction:c.introduction||'从身体状态与训练目标出发，学习基础动作，在一对一指导中逐步提升力量与动作控制。',coursePlan:c.coursePlan||'训练沟通与动作观察|热身与关节活动|核心训练与动作指导|放松整理与训练反馈',audience:c.audience||'希望建立运动习惯、改善基础体能的成人。',status:Number.isSafeInteger(price)?'已上线':'草稿',dateStart:'',dateEnd:'',slots:['09:00','11:00','14:00','16:00','18:00'],customerDemo:true});
  }
 }
 state.seeded=true;A.save();
}
const legacyDates=c=>{if(!c.dateStart&&!c.dateEnd)return Array.from({length:7},(_,i)=>dateAt(i));const ds=[];for(let d=new Date(c.dateStart+'T12:00:00'),end=new Date(c.dateEnd+'T12:00:00');d<=end;d.setDate(d.getDate()+1))ds.push(iso(d));return ds;};
const serviceConfig=c=>S.v02.v03.merchantServices[c.serviceId]||{};
const dates=c=>Array.isArray(serviceConfig(c).dateList)?[...serviceConfig(c).dateList]:legacyDates(c);
const slotsFor=c=>Array.isArray(serviceConfig(c).slotList)?[...serviceConfig(c).slotList]:[...(c.slots||[])];
const available=c=>c.status==='已上线'&&slotsFor(c).length>0&&dates(c).some(d=>d>=iso());
const linkedServices=c=>Array.isArray(c.baseServices)&&c.baseServices.length?[...c.baseServices]:c.baseService?[c.baseService]:[];
function splitSpecialties(value){return [...new Set((Array.isArray(value)?value:String(value??'').split(/[·、,，/\n|]+/)).map(item=>String(item??'').trim()).filter(Boolean))];}
const specialtyValues=c=>splitSpecialties(Array.isArray(c?.specialtyTags)?c.specialtyTags:c?.specialties);
const specialtyOptions=(extra=[])=>splitSpecialties([...categories().map(c=>c.name),...rows().flatMap(specialtyValues),...S.staff.filter(p=>p.project===shop()&&/教练/.test(p.role)).flatMap(specialtyValues),'力量基础','动作控制','体态训练','运动习惯',...splitSpecialties(extra)]);
// 只快照本次私教变更涉及的对象；存储失败时原地恢复，保留订单和已有对象引用。
function persistCoach(c,update){
 const id=c.serviceId||'PT-SVC-'+c.id,lists=[state.entries,A.services,S.v13MerchantServices,S.staff],collections=lists.map(list=>[list,[...list]]),maps=[[S.v02.v03.merchantServices,id],[S.configs,'res-'+id]],slots=maps.map(([map,key])=>[map,key,Object.hasOwn(map,key),map[key]]),objects=[...new Set([c,M.service(id),S.v13MerchantServices.find(x=>x.id===id),S.staff.find(x=>x.id===c.id),...slots.map(x=>x[3])].filter(Boolean))].map(object=>[object,{...object}]);
 try{const result=update();if(A.save()===false)throw Error('本地保存失败，存储空间可能不足；草稿已保留，请减少图片后重试');return result;}catch(error){
  for(const [list,previous]of collections)list.splice(0,list.length,...previous);
  for(const [object,previous]of objects){for(const key of Object.keys(object))delete object[key];Object.assign(object,previous);}
  for(const [map,key,existed,previous]of slots){if(existed)map[key]=previous;else delete map[key];}throw error;
 }
}
function imageValue(v){const s=String(v||'').trim();if(!/^(assets\/[\w./-]+|https:\/\/[^\s]+|data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+)$/.test(s))throw Error('请上传图片或填写有效图片地址');return s;}
function ensureService(c,{syncSchedule=false,persist=true,previousBaseServices,syncRole=false}={}){
 if(!c||c.project!==shop())throw Error('请选择本店私教');
 if(!Number.isSafeInteger(c.price))throw Error('课程价格待配置，请联系会所');
 if(persist)return persistCoach(c,()=>ensureService(c,{syncSchedule,persist:false,previousBaseServices,syncRole}));
 const base=M.service(c.baseService),courseName=(base?.name?.replace(/房$/,'')||'专属')+'私教 · '+c.name;const id=c.serviceId||'PT-SVC-'+c.id;let s=M.service(id);
 if(!s){s={id,project:c.project,name:courseName,kind:'私教服务',category:'运动健康',rights:['商家配置','商家配置','商家配置','商家配置'],raw:'商家维护私教课程',note:'私教课程请按预约日期和时段到场。',source:'商家私教管理',v13MerchantService:true,v21CoachId:c.id};A.services.push(s);S.v13MerchantServices.push(s);}
 Object.assign(s,{name:courseName,status:c.status==='已上线'?'已上架':'已下架',v21CoachId:c.id});
 const saved=S.v13MerchantServices.find(x=>x.id===id);if(saved&&saved!==s)Object.assign(saved,s);
 const cfg=S.v02.v03.merchantServices[id]??={};if(syncSchedule||!Array.isArray(cfg.dateList))cfg.dateList=legacyDates(c);if(syncSchedule||!Array.isArray(cfg.slotList))cfg.slotList=[...(c.slots||[])];
 cfg.v13Duration??=c.duration;cfg.bookingMode??='exclusive';cfg.capacity??=S.configs['res-'+id]?.capacity??1;cfg.attendeeMode??='hidden';cfg.usageRules??=c.trainingNotes||'私教课程请提前预约，按约定日期和时间到场。穿着合适的运动服与运动鞋，训练前如实告知身体状况。';
 Object.assign(cfg,{v13BasePrice:c.price,cover:c.photo,introduction:c.introduction,status:s.status});
 const resource=S.configs['res-'+id]??={};resource.capacity??=cfg.capacity;c.serviceId=id;
 let staff=S.staff.find(x=>x.id===c.id);if(!staff){staff={id:c.id,project:c.project,role:/泳/.test(base?.name||'')?'游泳教练':/健身/.test(base?.name||'')?'健身教练':(base?.name||'私教')+'教练',status:'启用',services:[]};S.staff.push(staff);}
 const managed=staff.v21CoachServices||previousBaseServices||linkedServices(c),unrelated=(staff.services||[]).filter(service=>service!==id&&!managed.includes(service)),nextManaged=[...new Set([...linkedServices(c),id])];
 if(syncRole)staff.role=/泳/.test(base?.name||'')?'游泳教练':/健身/.test(base?.name||'')?'健身教练':(base?.name||'私教')+'教练';
 Object.assign(staff,{name:c.name,photo:c.photo,introduction:c.introduction,specialties:c.specialties,specialtyTags:specialtyValues(c),coursePlan:c.coursePlan,audience:c.audience,trainingNotes:c.trainingNotes,hours:slotsFor(c).join('、'),services:[...new Set([...unrelated,...nextManaged])],v21CoachServices:nextManaged});
 return s;
}
function save(f){
 const current=f.id?read(f.id):null;if(f.id&&!current)throw Error('请选择本店私教');
 const name=String(f.name||'').trim(),category=categories().find(c=>c.id===f.categoryId),requested=f.baseServices!==undefined?f.baseServices:f.baseService!==undefined?[f.baseService]:linkedServices(current||{}),ids=[...new Set((Array.isArray(requested)?requested:[requested]).filter(Boolean))],text=String(f.price||'').trim(),price=Math.round(Number(text)*100),duration=Number(f.duration),R=A.v44RichText;
 if(!name||name.length>30)throw Error('请填写30字以内的私教名称');if(!category)throw Error('请选择本店私教分类');if(!ids.length||ids.some(id=>!baseServices().some(s=>s.id===id)))throw Error('请选择本店关联课程');
 const specialtyTags=f.specialtyTags!==undefined?splitSpecialties(f.specialtyTags):Object.hasOwn(f,'specialties')?splitSpecialties(f.specialties):specialtyValues(current);
 if(f.specialtyTags!==undefined&&specialtyTags.some(tag=>!specialtyOptions().includes(tag)))throw Error('请选择本店已有的擅长方向');
 if(!/^\d+(?:\.\d{1,2})?$/.test(text)||!Number.isSafeInteger(price)||price<0)throw Error('课程价格须为非负金额，最多两位小数');
 if(!Number.isInteger(duration)||duration<15||duration>240)throw Error('课程时长须为15—240分钟');
 const rich=Object.hasOwn(f,'introductionHtml');if(rich&&!R)throw Error('内容编辑器尚未就绪，请刷新后重试');
 const introductionHtml=rich?R.sanitize(f.introductionHtml):R?R.legacyIntroduction({...current,...f}):'',intro=rich?R.plain(introductionHtml):String(f.introduction||'').trim();
 if(!intro&&!/<img\b/.test(introductionHtml))throw Error('请填写课程介绍');
 if(!['已上线','已下线','草稿'].includes(f.status))throw Error('请选择私教上线状态');const photo=imageValue(f.image);
 const legacySchedule=['dateStart','dateEnd','slots'].some(k=>Object.hasOwn(f,k));let dateStart=current?.dateStart||'',dateEnd=current?.dateEnd||'',slots=[...(current?.slots||[])];
 if(legacySchedule){
  const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&iso(new Date(d+'T12:00:00'))===d;
  if(!validDate(f.dateStart)||!validDate(f.dateEnd)||f.dateStart>f.dateEnd||f.dateEnd<iso()||(new Date(f.dateEnd)-new Date(f.dateStart))/86400000>90)throw Error('请设置有效预约日期，结束日期不早于今天，跨度不超过90天');
  slots=[...new Set(String(f.slots||'').split(/[\s,，、]+/).filter(Boolean))].sort();dateStart=f.dateStart;dateEnd=f.dateEnd;
  if(!slots.length||slots.length>24||slots.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)||Number(t.slice(0,2))*60+Number(t.slice(3))+duration>1440))throw Error('请填写有效可预约时段，例如09:00，每行一个，课程不可跨日');
 }
 if(!legacySchedule&&f.status==='已上线'&&current?.status!=='已上线'&&(!current||!dates(current).some(d=>d>=iso())||!slotsFor(current).length))throw Error('请先前往商品配置有效预约日期与时段，再上线私教');
 if(current&&slotsFor(current).some(t=>Number(t.slice(0,2))*60+Number(t.slice(3))+Number(serviceConfig(current).v13Duration??duration)>1440))throw Error('商品预约时长超过时段的当日范围，请先调整商品时段');
 const next={...current,id:current?.id||A.C.uid('COACH'),project:shop(),name,categoryId:category.id,baseService:ids[0],baseServices:ids,price,duration,photo,introduction:intro,specialtyTags,specialties:specialtyTags.join(' · '),dateStart,dateEnd,slots,status:f.status,coursePlan:f.coursePlan??current?.coursePlan??'课程沟通|热身准备|私教训练|放松整理',audience:f.audience??current?.audience??'具体适用人群请在预约前与教练沟通。',trainingNotes:String(f.trainingNotes??current?.trainingNotes??'私教课程请提前预约，按约定日期和时间到场。穿着合适的运动服与运动鞋，训练前如实告知身体状况。').trim()};
 if(R){next.introductionHtml=introductionHtml;next.scheduleHtml=Object.hasOwn(f,'scheduleHtml')?R.sanitize(f.scheduleHtml):current?.scheduleHtml??R.legacySchedule(next);}
 const previousBaseServices=current?linkedServices(current):[];
 return persistCoach(current||next,()=>{if(current)Object.assign(current,next);else state.entries.push(next);const c=current||next;ensureService(c,{syncSchedule:legacySchedule&&!rich,persist:false,previousBaseServices,syncRole:true});return c;});
}
function categoriesDialog(){A.modal('私教分类管理','<div class="v21-category-list">'+table(['分类名称','私教数量','操作'],categories().map(c=>[E(c.name),rows().filter(x=>x.categoryId===c.id).length,btn('编辑','v21-category-edit',{id:c.id},'link')+' '+btn('删除','v21-category-delete',{id:c.id},'link')]))+'</div>'+form('v21-category-save',input('name','新增分类名称','','text','required maxlength="20"'),'添加分类'));}
function admin(){const f=A.filters.v21Coaches||{},list=rows().filter(c=>(!f.query||(c.name+c.specialties).includes(f.query))&&(!f.categoryId||c.categoryId===f.categoryId)&&(!f.status||c.status===f.status));return '<div class="v21-coach-admin"><div class="v07-pc-toolbar"><div><h3>私教课程资料</h3><p class="muted">维护本店私教、关联课程与详情内容；具体预约在商品中配置。</p></div><div class="row gap8">'+link('类别管理','M31',{tab:'coaches'},'btn light')+link('新增私教','M27',{},'btn')+'</div></div>'+form('v21-coach-filter','<div class="v21-inline-fields">'+input('query','私教名称／特长',f.query||'','search')+select('categoryId','私教分类',[['','全部分类'],...categories().map(c=>[c.id,c.name])],f.categoryId||'')+select('status','上线状态',[['','全部状态'],...['已上线','已下线','草稿'].map(s=>[s,s])],f.status||'')+'</div>','查询')+table(['私教信息','分类','课程价格','可预约时段','状态','操作'],list.map(c=>['<div class="v21-coach-cell"><img src="'+E(c.photo)+'" alt="'+E(c.name)+'"><div><b>'+E(c.name)+'</b><small>'+E(c.specialties)+'</small></div></div>',E(categories().find(x=>x.id===c.categoryId)?.name||'未分类'),c.price===null?'待配置':A.money(c.price)+' / '+c.duration+'分钟','<div class="v21-schedule-cell">'+E(dates(c).length?dates(c).join(' · '):'暂无开放日期')+'<small>'+E(slotsFor(c).join(' · ')||'暂无开放时段')+'</small></div>',A.tag(c.status,c.status==='已上线'?'green':''),link('编辑','M27',{id:c.id},'link')+' '+btn(c.status==='已上线'?'下线':'上线','v21-coach-toggle',{id:c.id},'link')]))+'</div>';}
function editor(){const id=A.params.get('id'),c=id?read(id):null;if(id&&!c)return empty('请选择本店私教');return '<div class="v07-pc-form v21-coach-editor"><div class="v07-pc-toolbar"><h3>'+E(c?'编辑私教':'新增私教')+'</h3>'+link('返回私教管理','M26',{},'btn light')+'</div>'+form('v21-coach-save','<input type="hidden" name="id" value="'+E(c?.id||'')+'"><div class="v21-coach-edit-grid"><section><h4>基本信息</h4>'+input('name','私教名称',c?.name||'','text','required maxlength="30"')+select('categoryId','私教分类',categories().map(x=>[x.id,x.name]),c?.categoryId||categories()[0]?.id)+select('baseService','关联课程',baseServices().map(s=>[s.id,A.v05.serviceName(s)]),c?.baseService||baseServices()[0]?.id)+input('price','课程价格（元／次）',c?.price!==null&&c?.price!==undefined?c.price/100:'','number','min="0" step="0.01" required')+input('duration','单次课程时长（分钟）',c?.duration||60,'number','min="15" max="240" required')+input('specialties','训练特长',c?.specialties||'','text','maxlength="80"')+select('status','上线状态',['已上线','草稿','已下线'].map(x=>[x,x]),c?.status||'草稿')+'</section><section><h4>图片与介绍</h4><img class="v21-coach-image-preview" src="'+E(c?.photo||'assets/home-coach.jpg')+'" alt="私教图片预览">'+input('image','图片地址',c?.photo||'assets/home-coach.jpg','text','required')+'<label class="field"><span>上传私教图片（PNG／JPG／WebP，2MB以内）</span><input type="file" data-v21-coach-upload accept="image/png,image/jpeg,image/webp"></label><label class="field"><span>详情介绍</span><textarea name="introduction" rows="5" required>'+E(c?.introduction||'')+'</textarea></label>'+input('audience','适合人群',c?.audience||'')+'<label class="field"><span>课程流程（每行一步）</span><textarea name="coursePlan" rows="3">'+E((c?.coursePlan||'').replace(/\|/g,'\n'))+'</textarea></label></section></div><section class="v21-coach-schedule"><h4>可预约日期与时段</h4><p class="muted">日期范围内每天开放相同时段；时段按课程时长计算，已预约的教练不可重复占用。</p><div class="v21-inline-fields">'+input('dateStart','开始日期',c?.dateStart||iso(),'date','required')+input('dateEnd','结束日期',c?.dateEnd||dateAt(6),'date','required')+'</div><label class="field"><span>可预约开始时间（每行一个）</span><textarea name="slots" rows="3" required placeholder="09:00&#10;11:00&#10;14:00">'+E((c?.slots||['09:00','11:00','14:00','16:00','18:00']).join('\n'))+'</textarea></label></section>','保存私教与排期')+'</div>';}
function card(c,options={}){return '<a class="v11-coach-card v21-coach-card" href="'+A.href('U26',{id:c.id})+'"><img class="v11-coach-photo" src="'+E(c.photo)+'" alt="'+E(c.name)+'"><div class="v11-coach-copy"><small>'+E(categories().find(x=>x.id===c.categoryId)?.name||'私教课程')+'</small><h3>'+E(c.name)+'</h3><p>'+E(c.specialties)+'</p>'+(options.showPrice===false?'':'<strong>'+E(c.price===null?'价格待配置':A.money(c.price))+'<small> / 次</small></strong>')+'<span>了解课程详情 ›</span></div></a>';}
const oldDetail=A.views.U26,oldList=A.views.U25;
function detail(){const c=read(A.params.get('id'));if(!c)return oldDetail();if(!rows({online:true}).includes(c))return U.head('私教课程','U25')+U.pad(empty('当前私教已下线，请选择其他课程')+link('查看其他私教','U25',{},'btn light full'));const R=A.v44RichText,body=R?R.sanitize(c.introductionHtml??R.legacyIntroduction(c)):'<p>'+E(c.introduction)+'</p>',schedule=R?R.sanitize(c.scheduleHtml??R.legacySchedule(c)):'<p>'+E(dates(c).join(' · '))+'</p>';return U.head('私教课程介绍','U25')+'<div class="v05-coach-cover v21-coach-cover"><img src="'+E(c.photo)+'" alt="'+E(c.name)+'"><div><small>PERSONAL TRAINING</small><h1>'+E(c.name)+'</h1><p>'+E(c.specialties)+'</p></div></div>'+U.pad('<section class="v21-coach-detail-price"><strong>'+E(c.price===null?'价格待配置':A.money(c.price))+'</strong><span> / '+c.duration+'分钟</span></section><section class="v05-detail-section"><h3>课程介绍</h3><div class="v44-richtext-content">'+body+'</div></section><section class="v05-detail-section"><h3>预约排期</h3><div class="v44-richtext-content">'+schedule+'</div></section>'+(available(c)?btn('立即预约','v21-coach-book',{id:c.id},'btn gold-btn full'):empty('当前暂无开放的预约日期')));}

A.register({M26:admin,M27:editor,U26:detail,U25:()=>U.head('健身私教推荐')+U.pad('<div class="v05-coach-intro"><small>TRAIN WITH PURPOSE</small><h2>让每一次训练，都有方向</h2><p>找到适合自己的训练与指导。</p></div><div class="v11-coach-list layout-row">'+rows({online:true}).map(card).join('')+(rows({online:true}).length?'':empty('暂无已上线私教'))+'</div>')});
for(const[id,title,hidden]of [['M26','私教管理',false],['M27','私教资料编辑',true]])if(!A.pages.some(p=>p.id===id))A.pages.push({id,title,role:'M',desc:title,hidden});
for(const g of A.navigationGroups||[])if(g.ids.includes('M06')){if(!g.ids.includes('M26'))g.ids.splice(g.ids.indexOf('M06')+1,0,'M26');if(!g.ids.includes('M27'))g.ids.push('M27');}
const personnelView=A.views.M06;A.register({M06:()=>'<div class="v19-admin-link">'+link('私教课程管理','M26',{},'btn light')+'</div>'+personnelView()});
A.forms['v21-category-save']=f=>{categorySave(f);categoriesDialog();};
A.actions['v21-categories']=categoriesDialog;
A.actions['v21-category-edit']=d=>{const c=categories().find(x=>x.id===d.id);if(!c)throw Error('请选择本店分类');A.modal('编辑私教分类',form('v21-category-edit-save','<input type="hidden" name="id" value="'+E(c.id)+'">'+input('name','分类名称',c.name,'text','required maxlength="20"'),'保存分类'));};
A.forms['v21-category-edit-save']=f=>{categorySave(f);categoriesDialog();};
A.actions['v21-category-delete']=d=>{categoryDelete(d);categoriesDialog();};
A.forms['v21-coach-save']=f=>{save({...f,...(Object.hasOwn(f,'coursePlan')?{coursePlan:String(f.coursePlan||'').split(/\n/).filter(Boolean).join('|')}: {})});A.go('M26');A.toast('私教资料已保存');};
A.forms['v21-coach-filter']=f=>{A.filters.v21Coaches={...f};A.render();};
A.actions['v21-coach-toggle']=d=>{const c=read(d.id);if(!c)throw Error('请选择本店私教');if(c.price===null)throw Error('请先编辑并配置课程价格');if(c.status!=='已上线'&&(!dates(c).some(d=>d>=iso())||!slotsFor(c).length))throw Error('请先前往商品配置有效预约日期与时段');c.status=c.status==='已上线'?'已下线':'已上线';if(c.serviceId)ensureService(c);A.save();A.render();};
A.actions['v21-coach-book']=d=>{const c=rows({online:true}).find(c=>c.id===d.id);if(!c||!available(c))throw Error('当前私教暂无可预约时间');const s=ensureService(c);if(S.guest){M.B.v16LoginReturn={route:'U07',args:{id:s.id}};A.save();A.go('U39');return;}A.go('U07',{id:s.id});};
const quote=M.quote;M.quote=d=>{if(d.kind!=='booking')return quote(d);const lines=(d.lines||[]).map(l=>{const s=M.service(l.item);if(!s?.v21CoachId)return l;const c=read(s.v21CoachId);if(!c||!rows({online:true}).includes(c))throw Error('当前私教已下线');if(!dates(c).includes(l.date))throw Error('所选日期未开放预约');if(!slotsFor(c).includes(l.time))throw Error('请选择私教可预约时段');return {...l,personnel:c.id};});return quote({...d,lines});};
// 兼容原人员资料入口，避免同一教练出现两份不同介绍。
const staffSave=A.forms['staff-save'];A.forms['staff-save']=f=>{const c=read(f.id),previous=S.staff.find(x=>x.id===f.id),managed=previous?.v21CoachServices||c&&linkedServices(c)||[],unrelated=c?(previous?.services||[]).filter(id=>id!==c.serviceId&&!managed.includes(id)):[];if(f.id&&!S.staff.some(x=>x.id===f.id&&x.project===shop()))throw Error('请选择本店人员');staffSave(f);if(!c)return;const person=S.staff.find(x=>x.id===c.id);person.services=[...new Set([...unrelated,...(person.services||[])])];for(const key of ['name','photo','introduction','specialties','coursePlan','audience','trainingNotes'])if(person[key]!==undefined)c[key]=person[key];if(Object.hasOwn(f,'specialties')||f.specialtyTags!==undefined){c.specialtyTags=f.specialtyTags!==undefined?splitSpecialties(f.specialtyTags):splitSpecialties(person.specialties);c.specialties=c.specialtyTags.join(' · ');}if(A.v44RichText&&['introduction','coursePlan','audience','trainingNotes'].some(k=>Object.hasOwn(f,k)))c.introductionHtml=A.v44RichText.legacyIntroduction(c);if(c.serviceId)ensureService(c);A.save();A.render();};
// 所有预约入口均按教练本人检查占用，即使更换场地也不会重复出售。
const occupied=A.C.occupied;A.C.occupied=(data,req,exclude)=>{const s=M.service(req.service||req.item);return occupied(data,s?.v21CoachId?{...req,personnel:s.v21CoachId}:req,exclude);};
function coachCalendar(s,d){const c=read(s.v21CoachId),allowed=c?dates(c).filter(x=>x>=iso()):[],months=[...new Set(allowed.map(x=>x.slice(0,7)))];let month=M.B.v21CoachMonth?.service===s.id?M.B.v21CoachMonth.month:d.date?.slice(0,7);if(!months.includes(month))month=months[0]||iso().slice(0,7);const [year,num]=month.split('-').map(Number),offset=(new Date(year,num-1,1).getDay()+6)%7,count=new Date(year,num,0).getDate(),pos=months.indexOf(month);return '<section data-v08-dates class="v19-calendar v21-pt-calendar"><input type="hidden" name="date" value="'+E(d.date)+'"><header><b>预约时间</b><div class="v21-pt-monthbar">'+btn('‹','v21-coach-month',{id:s.id,step:-1},'v21-pt-month-prev'+(pos<=0?' is-disabled':''))+'<strong>'+year+'年'+num+'月</strong>'+btn('›','v21-coach-month',{id:s.id,step:1},'v21-pt-month-next'+(pos>=months.length-1?' is-disabled':''))+'</div></header><div class="v19-calendar-week">'+['一','二','三','四','五','六','日'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="v19-calendar-days">'+Array.from({length:offset+count},(_,i)=>{if(i<offset)return '<span></span>';const date=month+'-'+String(i-offset+1).padStart(2,'0');return '<button type="button" data-action="v08-owner-date" data-value="'+date+'" '+(!allowed.includes(date)?'disabled':'')+' class="'+(date===d.date?'on':'')+'" aria-pressed="'+(date===d.date)+'">'+(date===iso()?'今':i-offset+1)+'</button>';}).join('')+'</div></section>';}
const bookingView=A.views.U07;A.register({U07:()=>{const html=bookingView(),s=M.service(A.params.get('id'));return s?.v21CoachId&&M.B.ownerDraft?.service===s.id?html.replace(/<section data-v08-dates[^>]*>[\s\S]*?<\/section>/,()=>coachCalendar(s,M.B.ownerDraft)):html;}});
A.actions['v21-coach-month']=d=>{const s=M.service(d.id),c=s?.v21CoachId&&read(s.v21CoachId);if(!c)return;const months=[...new Set(dates(c).filter(x=>x>=iso()).map(x=>x.slice(0,7)))],current=M.B.v21CoachMonth?.service===s.id?M.B.v21CoachMonth.month:M.B.ownerDraft?.date?.slice(0,7),pos=Math.max(0,months.indexOf(current)),next=Math.max(0,Math.min(months.length-1,pos+(Number(d.step)<0?-1:1)));if(!months[next])return;const f=document.querySelector('[data-form="book-draft"]');if(f)A.v08.capture(f);M.B.v21CoachMonth={service:s.id,month:months[next]};A.save();A.render();};
const ownerDate=A.actions['v08-owner-date'];A.actions['v08-owner-date']=d=>{const s=M.service(M.B.ownerDraft?.service);if(s?.v21CoachId)M.B.v21CoachMonth={service:s.id,month:d.value.slice(0,7)};return ownerDate(d);};
// 商品编辑统一维护真实日期与时段，私教资料仅维护展示内容。
document.addEventListener('change',event=>{const el=event.target;if(!el.hasAttribute?.('data-v21-coach-upload'))return;const file=el.files?.[0];if(!file)return;if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>2*1024*1024){A.toast('请选择2MB以内的PNG、JPG或WebP图片');el.value='';return;}const r=new FileReader();r.onload=()=>{const f=el.closest('form');if(!f)return;f.elements.image.value=r.result;f.querySelector('.v21-coach-image-preview').src=r.result;};r.readAsDataURL(file);});
A.v21Coaches={categories,rows,read,categorySave,categoryDelete,save,ensureService,dates,slotsFor,available,card,baseServices,linkedServices,splitSpecialties,specialtyValues,specialtyOptions};
})();
