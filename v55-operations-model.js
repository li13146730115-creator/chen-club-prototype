/* 预约提醒与云打印本地模型。纯读取；只在显式变更时保存，模拟动作不调用外部服务。 */
(()=>{'use strict';
const A=Club;if(A.v55Operations)return;
const TYPES=['场地使用','课程服务','私教服务','康养服务','私宴服务','独立活动','活动类商品'];
const KINDS=['booking','retail','activity','pass'],VENDORS=['飞鹅','易联云'];
const TEMPLATE_FIELDS=['shop','items','appointment','contact','remark','payment','qr'];
const REMINDER_PENDING=['待发送','未订阅','失败'];
const copy=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const rows=x=>Array.isArray(x)?x:[],text=x=>String(x??'').trim();
const yes=x=>x===true||x==='true'||x==='yes'||x==='on'||x===1||x==='1';
const blankState=()=>({version:1,sequence:0,configs:{},printers:[],reminders:[],printJobs:[],instances:[],subscriptions:[]});
const state=()=>A.S.v55Operations||blankState();
const defaultRule=mode=>({mode,value:60,unit:'minutes',minutes:mode==='custom'?60:null});
const defaultPrint=()=>({enabled:false,printerId:'',copies:1,kinds:[...KINDS],changes:{reschedule:false,cancel:false},fields:TEMPLATE_FIELDS.filter(f=>f!=='qr')});
const defaultConfig=project=>({project,version:0,shopRule:defaultRule('off'),categoryRules:{},typeRules:{},productRules:{},print:defaultPrint()});
function projectOf(value=A.S.project,write=false){const project=typeof value==='object'?value?.project??A.S.project:value??A.S.project;if(!Object.hasOwn(A.projects,project))throw Error('请选择有效项目');if(write&&project!==A.S.project)throw Error('会所已切换，请重新打开当前项目页面');return project;}
function configOf(s,project){return {...defaultConfig(project),...s.configs?.[project]};}
function getConfig(project){return copy(configOf(state(),projectOf(project)));}
function nowOf(value){const n=value===undefined?Date.now():typeof value==='number'?value:new Date(value).getTime();if(!Number.isFinite(n)||value===null)throw Error('当前时间无效');return n;}
function mutate(project,fn){
 project=projectOf(project,true);const previous=A.S.v55Operations,draft=copy(state()),before=JSON.stringify(draft),result=fn(draft,project);
 if(JSON.stringify(draft)===before)return copy(result);
 A.S.v55Operations=draft;
 try{if(A.save()===false)throw Error('提醒与打印资料保存失败，请重试');}
 catch(error){if(previous===undefined)delete A.S.v55Operations;else A.S.v55Operations=previous;throw error;}
 return copy(result);
}
function uid(s,prefix){s.sequence=(Number(s.sequence)||0)+1;return 'V55-DEMO-'+prefix+'-'+s.sequence;}
function typeOf(service){
 const configured=A.S.v02?.v03?.merchantServices?.[service.id]?.type;
 if(TYPES.includes(configured))return configured;if(TYPES.includes(service.kind))return service.kind;
 const kind=text(configured||service.kind);if(/私教/.test(kind))return '私教服务';if(/课程|课/.test(kind))return '课程服务';if(/康养|SPA|理疗|护理/.test(kind))return '康养服务';if(/宴席|私宴/.test(kind))return '私宴服务';return '场地使用';
}
function products(project,s=state()){
 const saved=configOf(s,project).productRules||{};
 const meta=(category,eligible,ineligibleReason='')=>({actualCategoryId:category,actualCategoryName:category,categoryId:category,categoryName:category,eligible,ineligibleReason});
 const services=rows(A.services).filter(s=>s.project===project).map(s=>{
  const cfg=A.S.v02?.v03?.merchantServices?.[s.id]||{},arrival=typeof A.offer==='function'&&A.offer(s,'na')?.arrival===true,category=text(cfg.category||s.category)||'未分类服务';
  return {id:s.id,project,title:s.name,name:s.name,type:saved[s.id]?.type||typeOf(s),kind:'booking',status:rows(A.S.hiddenServices).includes(s.id)?'已下架':'已上架',...meta(category,!arrival,arrival?'无需预约，到场核验服务不适用预约提醒':'')};
 });
 const articles=rows(A.S.v02?.articles).filter(a=>a.project===project&&(/商家商品|商城商品/.test(a.display||'')||(a.bookingMode==='independent'||a.activityMode==='independent'||!a.serviceId&&(a.contentKind==='activity'||a.eventDate||/活动日历/.test(a.display||''))))).map(a=>{
  const retail=/商家商品|商城商品/.test(a.display||'')||!!a.skus||!!a.passService,kind=retail?(a.passService?'pass':'retail'):'activity',category=text(a.category||a.displayCategory)||(retail?'未分类商品':'未分类活动');
  return {id:a.id,project,title:a.name||a.title,name:a.name||a.title,type:saved[a.id]?.type||(retail?'实体商品':'独立活动'),kind,status:a.status||'草稿',...meta(category,!retail,retail?(kind==='pass'?'次卡购买不适用预约提醒':'实体商品购买不适用预约提醒'):'')};
 });
 const goods=rows(A.S.v02?.v03?.merchantProducts?.[project]).filter(p=>!p.project||p.project===project).map(p=>({id:p.id,project,title:p.name,name:p.name,type:p.product_type==='activity'?'活动类商品':'实体商品',kind:p.product_type==='activity'?'activity':p.passService?'pass':'retail',status:p.status||'草稿',...meta(text(p.category||p.menuCategory||p.displayCategory)||'未分类商品',p.product_type==='activity',p.product_type==='activity'?'':p.passService?'次卡购买不适用预约提醒':'实体商品购买不适用预约提醒')}));
 const all=[...services,...articles,...goods].filter((p,i,all)=>all.findIndex(x=>x.id===p.id)===i),categories=new Set(all.filter(p=>['booking','activity'].includes(p.kind)).map(p=>p.actualCategoryId));
 return all.map(p=>{const categoryId=saved[p.id]?.categoryId;if(['booking','activity'].includes(p.kind)&&categories.has(categoryId))return {...p,categoryId,categoryName:categoryId};return p;});
}
function productOf(id,project,s=state()){const product=products(project,s).find(p=>p.id===id);if(!product)throw Error('请选择本会所实际商品、服务或活动');return product;}
function listProducts(project){return copy(products(projectOf(project)));}
function categoryOf(id,project){id=text(id);if(!products(project).some(p=>['booking','activity'].includes(p.kind)&&p.actualCategoryId===id))throw Error('请选择本会所实际商品分类');return id;}
function listCategories(project){
 project=projectOf(project);const s=state(),config=configOf(s,project),all=products(project,s).filter(p=>['booking','activity'].includes(p.kind)),ids=[...new Set(all.map(p=>p.actualCategoryId))];
 return copy(ids.map(id=>{
  const members=all.filter(p=>p.categoryId===id),eligible=members.filter(p=>p.eligible),independent=eligible.filter(p=>config.productRules?.[p.id]&&config.productRules[p.id].mode!=='inherit'),enabledCount=eligible.filter(p=>resolveWith(s,p.id,project).enabled).length;
  return {id,name:id,project,productCount:members.length,eligibleCount:eligible.length,ineligibleCount:members.length-eligible.length,inheritedCount:eligible.length-independent.length,customCount:independent.length,enabledCount,disabledCount:eligible.length-enabledCount};
 }));
}
function ruleOf(values,shop=false){
 const mode=values.mode??(shop?'off':'inherit');if(!(shop?['off','custom']:['off','custom','inherit']).includes(mode))throw Error('请选择有效提醒模式');
 if(mode!=='custom')return {...defaultRule(mode)};
 const value=Number(values.value??values.minutes),unit=values.unit||'minutes',factor={minutes:1,hours:60,days:1440}[unit];
 if(!factor)throw Error('提醒时间单位无效');if(!Number.isSafeInteger(value)||value<1)throw Error('提醒时间必须为正整数');
 const minutes=value*factor;if(!Number.isSafeInteger(minutes)||minutes<1||minutes>10080)throw Error('提醒提前量须为1—10080分钟');
 return {mode,value,unit,minutes};
}
function editConfig(values,edit){return mutate(values.project,(s,project)=>{const cfg=copy(configOf(s,project)),before=JSON.stringify(cfg);edit(cfg,project);if(JSON.stringify(cfg)!==before){cfg.version++;s.configs[project]=cfg;}return cfg;});}
function saveShopRule(values){const rule=ruleOf(values,true);return editConfig(values,cfg=>{cfg.shopRule=rule;});}
function saveTypeRule(values){if(!TYPES.includes(values.type))throw Error('请选择稳定业务类型');const rule=ruleOf(values);return editConfig(values,cfg=>{cfg.typeRules[values.type]=rule;});}
function saveCategoryRule(values){const rule=ruleOf(values);return editConfig(values,(cfg,project)=>{const id=categoryOf(values.categoryId,project);cfg.categoryRules[id]=rule;});}
function setProductRule(cfg,project,values,rule){
 const product=productOf(values.productId,project),old=cfg.productRules[product.id],type=values.type||old?.type||product.type;
 if(!product.eligible)throw Error(product.ineligibleReason);if(!TYPES.includes(type))throw Error('请选择有效业务类型');if(product.kind==='activity'&&!['独立活动','活动类商品'].includes(type))throw Error('独立活动须使用独立活动类型');
 const categoryId=values.categoryId===undefined?old?.categoryId:values.categoryId===''?undefined:categoryOf(values.categoryId,project);
 cfg.productRules[product.id]={...rule,type,...(categoryId===undefined?{}:{categoryId})};
}
function saveProductRule(values){const rule=ruleOf(values);return editConfig(values,(cfg,project)=>setProductRule(cfg,project,values,rule));}
function previewProductRule(values){
 const project=projectOf(values.project,true),rule=ruleOf(values),draft=copy(state()),cfg=copy(configOf(draft,project));
 setProductRule(cfg,project,values,rule);draft.configs[project]=cfg;return copy(resolveWith(draft,values.productId,project));
}
function saveProductRules(values){
 if(!Array.isArray(values.productIds)||!values.productIds.length||values.productIds.some(id=>typeof id!=='string'||!id.trim()))throw Error('请选择需要批量设置的商品');
 const ids=[...new Set(values.productIds)],rule=ruleOf(values);return editConfig(values,(cfg,project)=>{for(const productId of ids)setProductRule(cfg,project,{...values,productId},rule);});
}
function resolveWith(s,productId,project){
 const product=productOf(productId,project,s),config=configOf(s,project),override=config.productRules?.[productId],type=override?.type||product.type,category=config.categoryRules?.[product.categoryId];
 let rule=config.shopRule||defaultRule('off'),source='shop';
 if(category){if(category.mode!=='inherit'){rule=category;source='category';}}
 else if(config.typeRules?.[type]&&config.typeRules[type].mode!=='inherit'){rule=config.typeRules[type];source='type';}
 if(override&&override.mode!=='inherit'){rule=override;source='product';}
 const enabled=product.eligible&&rule.mode==='custom';
 return {project,productId,type,categoryId:product.categoryId,categoryName:product.categoryName,eligible:product.eligible,ineligibleReason:product.ineligibleReason,mode:product.eligible?rule.mode:'off',enabled,minutes:enabled?rule.minutes:null,value:rule.value,unit:rule.unit,source,version:config.version};
}
function resolve(productId,project){project=projectOf(project);return copy(resolveWith(state(),productId,project));}
function copiesOf(value){const n=Number(value??1);if(!Number.isInteger(n)||n<1||n>3)throw Error('打印份数须为1—3份');return n;}
function savePrinter(values){return mutate(values.project,(s,project)=>{
 const existing=values.id?s.printers.find(p=>p.id===values.id&&p.project===project):null;if(values.id&&!existing)throw Error('打印机不存在或不属于当前会所');
 const v={...existing,...values},name=text(v.name),vendor=text(v.vendor),sn=text(v.sn),location=text(v.location),paper=Number(v.paper??80),status=v.status||'在线';
 if(!name||!sn)throw Error('请填写打印机名称与设备编号');if(!VENDORS.includes(vendor))throw Error('打印机厂商仅支持飞鹅或易联云');if(paper!==80)throw Error('本期打印机纸宽为80毫米');if(!['在线','离线','缺纸'].includes(status))throw Error('打印机设备状态无效');
 if(s.printers.some(p=>p.project===project&&p.id!==existing?.id&&p.vendor===vendor&&p.sn===sn))throw Error('该打印机设备编号已存在');
 const printer={id:existing?.id||uid(s,'PRINTER'),project,name,vendor,sn,location,paper,status,enabled:v.enabled===undefined?true:yes(v.enabled),demo:true};
 if(existing)s.printers[s.printers.indexOf(existing)]=printer;else s.printers.push(printer);return printer;
 });}
function savePrintConfig(values){return editConfig(values,(cfg,project)=>{
 const before=cfg.print||defaultPrint(),enabled=values.enabled===undefined?before.enabled:yes(values.enabled),printerId=values.printerId??before.printerId,copies=copiesOf(values.copies??before.copies),kinds=values.kinds??before.kinds;
 if(!Array.isArray(kinds)||kinds.some(k=>!KINDS.includes(k)))throw Error('请选择有效打印业务类型');
 const printer=state().printers.find(p=>p.id===printerId&&p.project===project);if(printerId&&!printer||enabled&&(!printer||!printer.enabled))throw Error('请选择当前会所启用的打印机');
 const rawChanges=values.changes??before.changes,changes=typeof rawChanges==='boolean'?{reschedule:rawChanges,cancel:rawChanges}:{reschedule:yes(rawChanges?.reschedule),cancel:yes(rawChanges?.cancel)};
 let fields=values.fields??values.template?.fields??before.fields;if(!Array.isArray(fields)||fields.some(f=>!TEMPLATE_FIELDS.includes(f)))throw Error('打印模板字段无效');fields=[...new Set(fields)];
 cfg.print={enabled,printerId:printerId||'',copies,kinds:[...new Set(kinds)],changes,fields};
 });}
function list(key,project){project=projectOf(project);return copy(rows(state()[key]).filter(r=>r.project===project));}
function find(key,id,project){return list(key,project).find(r=>r.id===id)||null;}
function identity(values){const memberId=text(values.memberId),owner=text(values.owner);return {memberId,owner,key:memberId?'member:'+memberId:owner?'owner:'+owner:''};}
function subscriptionOf(s,values,project){const account=identity(values),found=rows(s.subscriptions).find(x=>x.project===project&&x.key===account.key);return found||{project,...account,status:'unknown'};}
function getSubscription(values={},project){if(typeof values==='string')values={memberId:values,project};project=projectOf(values.project);return copy(subscriptionOf(state(),values,project));}
function setSubscription(values){
 const account=identity(values);if(!account.key)throw Error('请选择明确会员账号');if(!['unknown','accepted','rejected'].includes(values.status))throw Error('请选择有效订阅授权结果');
 return mutate(values.project,(s,project)=>{
  if(account.memberId&&!rows(A.S.v02?.members).some(m=>m.id===account.memberId&&(A.v26MembershipScope?.belongs?A.v26MembershipScope.belongs(m,project):m.project===project||rows(m.projects).includes(project))))throw Error('请选择当前会所已注册会员账号');
  if(!account.memberId&&!s.instances.some(i=>i.project===project&&i.kind==='activity'&&i.owner===account.owner)&&!rows(A.S.v49Activities?.reservations).some(i=>i.project===project&&i.owner===account.owner))throw Error('请选择当前会所实际活动报名账号');
  const existing=s.subscriptions.find(x=>x.project===project&&x.key===account.key),subscription={project,...account,status:values.status};if(existing)s.subscriptions[s.subscriptions.indexOf(existing)]=subscription;else s.subscriptions.push(subscription);
  for(const reminder of s.reminders.filter(r=>r.project===project&&r.accountKey===account.key&&REMINDER_PENDING.includes(r.status))){if(values.status==='accepted'){if(reminder.status==='未订阅')reminder.status='待发送';reminder.reason=reminder.status==='失败'?reminder.reason:'';}else{reminder.status='未订阅';reminder.reason=values.status==='rejected'?'用户拒绝订阅':'尚未授权订阅';}}
  return subscription;
 });
}
function startOf(input,required){
 if(input.startsAt!==undefined&&input.startsAt!==null&&input.startsAt!==''){const n=typeof input.startsAt==='number'?input.startsAt:Date.parse(input.startsAt);if(!Number.isFinite(n))throw Error('预约开始时间无效');return n;}
 if(!required&&!input.date&&!input.time)return null;
 const day=text(input.date),time=text(input.time),d=day.match(/^(\d{4})-(\d{2})-(\d{2})$/),t=time.match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
 if(!d||!t)throw Error('预约日期或时间无效');const date=new Date(Date.UTC(+d[1],+d[2]-1,+d[3]));
 if(date.getUTCFullYear()!==+d[1]||date.getUTCMonth()!==+d[2]-1||date.getUTCDate()!==+d[3]||+t[1]>23||+t[2]>59||+(t[3]||0)>59)throw Error('预约日期或时间无效');
 return Date.parse(day+'T'+time+'+08:00');
}
function lineItems(input){
 const amount=value=>value!==null&&value!==undefined&&value!==''&&typeof value!=='boolean'&&Number.isFinite(Number(value))&&Number(value)>=0?Number(value):null;
 return rows(input).map(line=>{
  const item=text(line.productId??line.item),qty=Number(line.qty??1),quantity=Number.isSafeInteger(qty)&&qty>0?qty:null,unitPrice=amount(line.unitPrice??line.price);
  return {productId:item,item,name:text(line.name),skuLabel:text(line.skuLabel),qty:quantity,unitPrice,price:unitPrice,amount:amount(line.amount)??(unitPrice!==null&&quantity!==null?unitPrice*quantity:null),passService:text(line.passService)};
 });
}
function normalized(input,project){
 const id=text(input.id),kind=input.kind;if(!id)throw Error('业务实例编号不能为空');if(!KINDS.includes(kind))throw Error('业务实例类型无效');
 const product=productOf(input.productId,project),required=['booking','activity'].includes(kind),startsAt=startOf(input,required);
 if(kind==='activity'&&product.kind!=='activity'||kind==='booking'&&product.kind!=='booking'||['retail','pass'].includes(kind)&&!['retail','pass'].includes(product.kind))throw Error('业务实例与商品类型不匹配');
 const cancelled=yes(input.cancelled)||['已取消','已关闭','已退款','全额退款'].includes(input.status),completed=yes(input.completed)||['已完成','已参加'].includes(input.status);
 return {id,project,kind,productId:product.id,title:text(input.title)||product.title,date:text(input.date),time:text(input.time),end:text(input.end),startsAt,memberId:text(input.memberId),owner:text(input.owner),name:text(input.name),phone:text(input.phone),people:input.people??1,amount:input.amount??null,confirmed:yes(input.confirmed)&&!['待支付','待审核','待报价'].includes(input.status),status:text(input.status),cancelled,completed,revision:input.revision??null,remark:text(input.remark),resource:text(input.resource),table:text(input.table),tableName:text(input.tableName),lines:lineItems(input.lines),demo:yes(input.demo),reminderEligible:product.eligible&&input.reminderEligible!==false};
}
const fingerprint=instance=>String(instance.startsAt);
function invalidate(s,instance,reason){for(const reminder of s.reminders.filter(r=>r.project===instance.project&&r.instanceId===instance.id&&REMINDER_PENDING.includes(r.status))){reminder.status='已取消';reminder.reason=reason;}}
function reminderFor(s,instance,now){
 if(!['booking','activity'].includes(instance.kind)||!instance.reminderEligible||!productOf(instance.productId,instance.project,s).eligible)return null;
 const rule=instance.ruleSnapshot,subscription=subscriptionOf(s,instance,instance.project),remindAt=rule.enabled?instance.startsAt-rule.minutes*60000:null;
 const late=remindAt!==null&&remindAt<=now;
 const status=!rule.enabled||late?'未创建':subscription.status==='accepted'?'待发送':'未订阅';
 const reason=!rule.enabled?'提醒已关闭':late?'已过提醒时间':subscription.status==='accepted'?'':subscription.status==='rejected'?'用户拒绝订阅':'尚未授权订阅';
 const reminder={id:uid(s,'REMINDER'),project:instance.project,instanceId:instance.id,kind:instance.kind,productId:instance.productId,title:instance.title,memberId:instance.memberId,owner:instance.owner,accountKey:identity(instance).key,name:instance.name,phone:instance.phone,startsAt:instance.startsAt,remindAt,scheduledAt:remindAt,status,reason,fingerprint:fingerprint(instance),eventVersion:instance.eventVersion,ruleSnapshot:copy(rule),createdAt:now,attempts:0,simulated:false};
 s.reminders.push(reminder);return reminder;
}
function printJob(s,instance,event,now,options={}){
 const config=options.config||configOf(s,instance?.project||options.project).print,project=instance?.project||options.project,printerId=options.printerId||config.printerId,printer=s.printers.find(p=>p.id===printerId&&p.project===project);
 if(!printer||!printer.enabled)return null;
 const key=options.manual?null:[project,instance.id,event,instance.eventVersion,printerId].join('|');
 const old=key&&s.printJobs.find(j=>j.idempotencyKey===key);if(old)return old;
 const printed=copy(instance||null);if(printed)printed.phone=text(printed.phone).replace(/^(\d{3})\d{4}(\d{4})$/,'$1****$2');
 const job={id:uid(s,'PRINT'),project,instanceId:instance?.id||null,productId:instance?.productId||null,title:event==='test'?'云打印机测试纸':instance?.title||'确认单',kind:instance?.kind||null,event,label:event==='reprint'?'补打':event==='test'?'测试纸':event==='reschedule'?'改期单':event==='cancel'?'取消单':'确认单',printerId,printerName:printer.name,status:'待提交',reason:options.reason||'',copies:copiesOf(options.copies??config.copies),createdAt:now,attempts:0,simulated:false,idempotencyKey:key,originalId:options.originalId||null,who:options.who||'',configSnapshot:copy(config),instanceSnapshot:printed};
 s.printJobs.push(job);return job;
}
function automaticPrint(s,instance,event,now){const config=configOf(s,instance.project).print;if(!config.enabled||!config.kinds.includes(instance.kind)||event!=='confirmed'&&!config.changes?.[event])return null;return printJob(s,instance,event,now);}
function resultFor(s,instance){return {instance,reminder:[...s.reminders].reverse().find(r=>r.project===instance.project&&r.instanceId===instance.id)||null,printJobs:s.printJobs.filter(j=>j.project===instance.project&&j.instanceId===instance.id)};}
function reconcile(input,options={}){
 const project=projectOf(input.project,true),next=normalized(input,project),now=nowOf(options.now),existing=state().instances.find(i=>i.id===next.id&&i.project===project);
 if(!existing&&(!next.confirmed||next.cancelled||next.completed))return {instance:null,reminder:null,printJobs:[]};
 return mutate(project,s=>{
  const old=s.instances.find(i=>i.id===next.id&&i.project===project);
  if(!old){const instance={...next,ruleSnapshot:resolveWith(s,next.productId,project),confirmedAt:now,eventVersion:0,baseline:!!options.baseline,terminated:false};s.instances.push(instance);if(!options.baseline){reminderFor(s,instance,now);automaticPrint(s,instance,'confirmed',now);}return resultFor(s,instance);}
  if(old.kind!==next.kind||old.productId!==next.productId)throw Error('同一业务实例不得更换商品或业务类型');if(old.memberId!==next.memberId||old.owner!==next.owner)throw Error('同一业务实例不得更换账号');
  if(old.terminated)return resultFor(s,old);
  if(options.baseline)return resultFor(s,old);
  const moved=fingerprint(old)!==fingerprint(next),cancelled=next.cancelled||!next.confirmed,completed=next.completed;
  if(cancelled||completed){Object.assign(old,next,{confirmed:old.confirmed,terminated:true,eventVersion:old.eventVersion+1});invalidate(s,old,cancelled?'业务已取消':'业务已完成');if(cancelled)automaticPrint(s,old,'cancel',now);return resultFor(s,old);}
  Object.assign(old,next);if(moved){old.eventVersion++;invalidate(s,old,'预约已改期');reminderFor(s,old,now);automaticPrint(s,old,'reschedule',now);}return resultFor(s,old);
 });
}
function simulateReminder(values){return mutate(values.project,(s,project)=>{
 const reminder=s.reminders.find(r=>r.id===values.id&&r.project===project);if(!reminder)throw Error('提醒任务不存在');
 if(!REMINDER_PENDING.includes(reminder.status))throw Error('当前提醒状态不可发送，已取消或已经处理');
 const instance=s.instances.find(i=>i.id===reminder.instanceId&&i.project===project);if(!instance||instance.terminated||!instance.confirmed||fingerprint(instance)!==reminder.fingerprint)throw Error('提醒对应实例已经失效或取消');
 if(subscriptionOf(s,instance,project).status!=='accepted')throw Error('账号未订阅，不能模拟发送');const now=nowOf(values.now);
 if(now<reminder.remindAt)throw Error('尚未到期提醒时间');if(now>=instance.startsAt)throw Error('预约已经开始，不能补发提醒');if(!['success','failure'].includes(values.result))throw Error('请选择明确模拟发送结果');
 reminder.attempts++;reminder.simulated=true;reminder.lastAttemptAt=now;reminder.status=values.result==='success'?'已模拟发送':'失败';reminder.reason=values.result==='success'?'仅本地模拟，未发送真实消息':'模拟发送失败';return reminder;
 });}
function simulatePrint(values){return mutate(values.project,(s,project)=>{
 const job=s.printJobs.find(j=>j.id===values.id&&j.project===project);if(!job)throw Error('打印任务不存在');if(!['待提交','已提交','失败'].includes(job.status))throw Error(job.status==='待人工确认'?'超时任务须人工确认，不能自动重试':'当前打印状态不可重复提交');
 if(!['success','failure','timeout','submitted'].includes(values.result))throw Error('请选择明确打印模拟结果');const printer=s.printers.find(p=>p.id===job.printerId&&p.project===project);job.attempts++;job.simulated=true;job.lastAttemptAt=nowOf(values.now);
 if(!printer||!printer.enabled||printer.status!=='在线'){job.status='失败';job.reason=!printer?'打印机已不存在':!printer.enabled?'打印机已停用':'打印机'+printer.status;}
 else{job.status={success:'已模拟出纸',failure:'失败',timeout:'待人工确认',submitted:'已提交'}[values.result];job.reason={success:'仅本地模拟，未打印真实纸张',failure:'模拟打印失败',timeout:'提交结果未知，请到现场确认后再决定补打',submitted:'仅模拟服务端接单，尚未确认出纸'}[values.result];}
 return job;
 });}
function reprint(values){
 const reason=text(values.reason);if(!reason)throw Error('请填写补打原因');const who=text(values.who)||'当前操作员';
 return mutate(values.project,(s,project)=>{const original=s.printJobs.find(j=>j.id===values.id&&j.project===project),instance=original?.instanceSnapshot||s.instances.find(i=>i.id===(values.instanceId||values.id)&&i.project===project);if(!instance)throw Error('请选择当前会所的原打印任务或业务实例');const config=original?.configSnapshot||configOf(s,project).print,printerId=values.printerId||original?.printerId||config.printerId;if(!s.printers.some(p=>p.id===printerId&&p.project===project&&p.enabled))throw Error('请选择当前会所启用的打印机');return printJob(s,instance,'reprint',nowOf(values.now),{manual:true,config,printerId,reason,who,copies:values.copies,originalId:original?.id||null});});
}
function testPrint(values){return mutate(values.project,(s,project)=>{const printer=s.printers.find(p=>p.id===values.printerId&&p.project===project&&p.enabled);if(!printer)throw Error('请选择当前会所启用的打印机');return printJob(s,null,'test',nowOf(values.now),{manual:true,project,printerId:printer.id,copies:values.copies,config:configOf(s,project).print});});}
function exportState(project){project=projectOf(project);return {project,config:getConfig(project),printers:list('printers',project),instances:list('instances',project),reminders:list('reminders',project),printJobs:list('printJobs',project),subscriptions:list('subscriptions',project)};}
A.v55Operations={getConfig,saveShopRule,saveTypeRule,saveCategoryRule,saveProductRule,previewProductRule,saveProductRules,resolve,listProducts,listCategories,listTypes:()=>[...TYPES],savePrinter,savePrintConfig,listPrinters:project=>list('printers',project),getPrinter:(id,project)=>find('printers',id,project),listInstances:project=>list('instances',project),getInstance:(id,project)=>find('instances',id,project),listReminders:project=>list('reminders',project),getReminder:(id,project)=>find('reminders',id,project),listPrintJobs:project=>list('printJobs',project),getPrintJob:(id,project)=>find('printJobs',id,project),listSubscriptions:project=>list('subscriptions',project),getSubscription,setSubscription,reconcile,simulateReminder,simulatePrint,reprint,testPrint,exportState};
})();
