/* 活动管理共用模型：沿用 articles 和原活动预约，不建立第二套活动数据。 */
(()=>{'use strict';
const A=Club;if(!A.v14Experience||A.activityManager)return;
const display='首页／活动日历',M=A.v07;
const isActivity=a=>a?.display===display&&a.contentKind!=='article';
const records=()=>A.S.v02.articles;
const imagePattern=/^(?:assets\/[\w./% -]+\.(?:png|jpe?g|webp)|https:\/\/[^\s"<>\\]+|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/i;
function fail(message,field){const e=new Error(message);e.field=field;throw e;}
function dateOK(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return false;const d=new Date(value+'T12:00:00');return !Number.isNaN(d.getTime())&&M.iso(d)===value;}
const timeOK=v=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v||'');
function imageOK(value){return typeof value==='string'&&value.length<=2800000&&imagePattern.test(value)&&!value.split('/').includes('..');}
function own(id){const a=records().find(a=>a.id===id);if(!a)fail('活动不存在，请返回列表重新打开','id');if(a.project!==A.S.project||!isActivity(a))fail('仅可维护本会所活动','project');return a;}
function hasOrders(a){return A.S.orders.some(o=>o.project===a.project&&(o.activityId===a.id||o.children?.some(c=>c.activityId===a.id)));}
function endTime(serviceId,variant,time){
 const s=M.service(serviceId);if(!s||s.project!==A.S.project)fail('请选择本会所关联服务','serviceId');
 if(!timeOK(time))fail('请选择有效的开始时间','eventTime');
 const duration=Number(A.offer(s,A.S.identity,variant||'standard').duration||60),minutes=Number(time.slice(0,2))*60+Number(time.slice(3))+duration;
 if(!Number.isFinite(minutes)||minutes>=1440)fail('活动暂不支持跨日，请调整开始时间或服务套餐','eventTime');
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
}
function guardSlot(previous,next){
 if(previous&&A.activityBooking?.hasReservations(previous)&&(next.contentKind==='article'||['eventDate','eventTime','eventEnd','address'].some(k=>(previous[k]||'')!==(next[k]||''))))fail('活动已有报名，场次和用途不可修改','eventDate');
 if(previous&&hasOrders(previous)&&['serviceId','variant','resource','eventDate','eventTime','eventEnd'].some(k=>(previous[k]||'')!==(next[k]||'')))fail('活动已有预约，场次不可修改；请新建活动安排其他场次','eventDate');
}
function validate(f,existing){
 if(f.project!==A.S.project)fail('会所项目已切换，请重新打开活动编辑页','project');
 const a={...existing,...f};
 for(const key of ['name','image','summary','detail','eventDate','eventTime','eventEnd','serviceId','variant','resource','address','bookingStatus','status'])a[key]=String(a[key]??'').trim();
 a.status=a.status||'草稿';a.bookingStatus=a.bookingStatus||'暂未开放';a.variant=a.variant||'standard';
 a.contentKind='activity';a.display=display;a.project=A.S.project;a.projects=[A.S.project];a.validity=a.eventDate||'活动筹备中';
 if(!a.name||a.name.length>60)fail('请填写活动名称，不超过60字','name');
 if(a.summary.length>200)fail('活动简介不超过200字','summary');if(a.detail.length>20000)fail('活动详情不超过20000字','detail');
 if(!['草稿','已发布'].includes(a.status))fail('请选择有效发布状态','status');
 if(!['暂未开放','开放预约'].includes(a.bookingStatus))fail('请选择有效预约开放状态','bookingStatus');
 guardSlot(existing,a);
 if(a.status==='已发布'){
  if(!imageOK(a.image))fail('请上传 JPG、PNG 或 WebP 活动封面，大小不超过2MB','image');
  if(!a.detail)fail('请填写活动详情','detail');
  if(!dateOK(a.eventDate))fail('请填写有效的活动日期','eventDate');
  if(!timeOK(a.eventTime)||!timeOK(a.eventEnd)||a.eventEnd<=a.eventTime)fail('请选择有效活动时段，结束须晚于开始','eventTime');
  const s=M.service(a.serviceId);if(!s||s.project!==A.S.project)fail('请选择本会所关联服务','serviceId');
  const variants=M.variants(s);if(a.variant!=='standard'&&!variants.some(v=>v[0]===a.variant))fail('请选择有效的服务套餐','variant');
  if(![s.id+'-1',s.id+'-2'].includes(a.resource))fail('请选择关联服务的有效场地','resource');
  const end=endTime(a.serviceId,a.variant,a.eventTime);if(a.eventEnd!==end)fail('活动结束时间须为'+end+'（所选服务套餐时长'+Number(A.offer(s,A.S.identity,a.variant).duration||60)+'分钟），请按实际预约时长配置','eventEnd');
  if(!a.address||a.address.length>200)fail('请填写200字以内的活动地址','address');
 }else{
  if(a.image&&!imageOK(a.image))fail('请选择有效的活动封面','image');
  if(a.address.length>200)fail('活动地址不超过200字','address');
 }
 // 仅持久化活动字段，防止表单控制字段混入内容记录。
 const clean={};for(const key of ['id','project','projects','name','image','summary','detail','display','validity','eventDate','eventTime','eventEnd','serviceId','variant','resource','address','bookingStatus','status','contentKind'])clean[key]=a[key];
 return clean;
}
function save(f){
 if(f.project!==A.S.project)fail('会所项目已切换，请重新打开活动编辑页','project');
 const existing=f.id?own(f.id):null,next=validate(f,existing),before=existing?{...existing}:null;
 next.id=existing?.id||A.C.uid('ACT');const target=existing||{clicks:0};Object.assign(target,next);
 if(!existing)records().push(target);
 if(A.save()===false){
  if(existing){for(const key of Object.keys(target))delete target[key];Object.assign(target,before);}
  else records().splice(records().indexOf(target),1);
  fail('本地保存失败，请缩小封面图片后重试','image');
 }
 return target;
}
function setStatus(f){const a=own(f.id);return save({...a,project:f.project,status:f.status});}
function list(filters={}){
 const {q='',status='',from='',to=''}=filters;
 if((from&&!dateOK(from))||(to&&!dateOK(to))||(from&&to&&from>to))fail('请检查活动日期范围，开始日期不能晚于结束日期','from');
 return records().filter(a=>isActivity(a)&&a.project===A.S.project&&(!q||a.name.toLowerCase().includes(String(q).trim().toLowerCase()))&&(!status||a.status===status)&&(!from||a.eventDate>=from)&&(!to||a.eventDate&&a.eventDate<=to)).sort((a,b)=>((a.eventDate||'9999')+(a.eventTime||'')).localeCompare((b.eventDate||'9999')+(b.eventTime||'')));
}
A.activityManager={save,setStatus,list,own,validate,endTime,hasOrders,isActivity,imageOK,dateOK,guardSlot};
// 历史内容编辑入口也保护已有预约的场次，普通图文仍使用旧保存链。
const articleSave=A.forms['v03-article-save'];
A.forms['v03-article-save']=f=>{
 const previous=f.id?records().find(a=>a.id===f.id):null;
 if(isActivity(previous)&&f.contentKind==='article'){guardSlot(previous,{...previous,...f});return articleSave(f);}
 if(f.contentKind==='activity'||isActivity(previous)){
  const a=A.activityManager.save({...previous,...f,project:f.project||A.S.project});A.go('A16');return a;
 }
 return articleSave(f);
};
const articleToggle=A.actions['v03-article-toggle'];A.actions['v03-article-toggle']=d=>{
 const a=records().find(a=>a.id===d.id);if(!isActivity(a))return articleToggle(d);
 const saved=A.activityManager.setStatus({id:d.id,project:d.project||A.S.project,status:a.status==='已发布'?'草稿':'已发布'});A.render();return saved;
};
})();
