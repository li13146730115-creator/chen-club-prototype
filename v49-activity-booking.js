/* 独立活动报名：容量、报名窗口、每人费用、待支付保留和本人凭证。 */
(()=>{'use strict';const A=Club,M=A.activityManager;if(!M||A.activityBooking)return;
const independent=a=>a?.bookingMode==='independent',clock=()=>Date.now(),clone=o=>JSON.parse(JSON.stringify(o));
const state=()=>A.S.v49Activities||{reservations:[],draft:null};
function write(change){const previous=A.S.v49Activities,copy=clone(state());A.S.v49Activities=copy;const result=change(copy);if(A.save()===false){if(previous)A.S.v49Activities=previous;else delete A.S.v49Activities;throw Error('本地保存失败，请重试');}return result;}
function fail(message,field){const e=new Error(message);e.field=field;throw e;}
function datetime(value){if(!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value||'')||!M.dateOK(value.slice(0,10)))return NaN;return new Date(value).getTime();}
const timeOK=v=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v||'');
function account(){if(A.S.guest)fail('请先登录后报名活动');return A.S.project+':'+(A.v09.me()?.id||A.S.profile.phone||A.S.profile.nickname);}
function project(value){if(value!==A.S.project)fail('会所已切换，请重新打开活动','project');}
function event(id){const a=M.own(id);if(!independent(a))fail('请选择独立预约活动');return a;}
const records=id=>state().reservations.filter(r=>r.project===A.S.project&&(!id||r.activityId===id));
const occupied=(r,at)=>r.status==='待参加'||r.status==='已参加'||r.status==='待支付'&&r.expiresAt>at;
function remaining(a,at=clock(),exclude=''){return Math.max(0,Number(a.capacity)-records(a.id).filter(r=>r.id!==exclude&&occupied(r,at)).reduce((n,r)=>n+r.people,0));}
function hasReservations(a){return state().reservations.some(r=>r.project===a.project&&r.activityId===a.id);}
function status(a,at=clock(),exclude=''){
 if(!a||a.project!==A.S.project||a.status!=='已发布')return {ok:false,reason:'活动已下架或未发布'};
 if(a.bookingStatus!=='开放预约')return {ok:false,reason:'活动报名暂未开放'};
 if(at>=datetime(a.eventDate+'T'+a.eventTime))return {ok:false,reason:'活动已开始，报名已结束'};
 if(at<datetime(a.bookingStart))return {ok:false,reason:'报名尚未开始'};
 if(at>datetime(a.bookingEnd))return {ok:false,reason:'活动报名已截止'};
 const available=remaining(a,at,exclude);return available>0?{ok:true,available,reason:'可报名'}:{ok:false,available:0,reason:'活动名额已满'};
}
function validate(f,old){
 project(f.project);const a={...old,...f,contentKind:'activity',bookingMode:'independent',display:'首页／活动日历',project:A.S.project,projects:[A.S.project],serviceId:'',variant:'',resource:''};
 for(const key of ['name','image','summary','detail','address','eventDate','eventTime','eventEnd','bookingStart','bookingEnd','bookingStatus','status'])a[key]=String(a[key]??'').trim();
 a.status=a.status||'草稿';a.bookingStatus=a.bookingStatus||'暂未开放';
 if(!a.name||a.name.length>60)fail('活动名称须为1—60字','name');
 if(!['草稿','已发布'].includes(a.status))fail('请选择有效发布状态','status');
 if(!['开放预约','暂未开放'].includes(a.bookingStatus))fail('请选择有效预约状态','bookingStatus');
 if(a.summary.length>200||a.detail.length>20000)fail('活动简介不超过200字，详情不超过20000字','detail');
 const price=f.price!==undefined?String(f.price).trim():old?.priceCents!==undefined?String(old.priceCents/100):'0';
 if(!/^\d+(?:\.\d{1,2})?$/.test(price)||Number(price)>999999)fail('费用须为0—999999元，最多两位小数','price');
 a.priceCents=Math.round(Number(price)*100);a.price=(a.priceCents/100).toFixed(2);
 a.capacity=Number(a.capacity===undefined||a.capacity===''?20:a.capacity);a.maxPerBooking=Number(a.maxPerBooking===undefined||a.maxPerBooking===''?1:a.maxPerBooking);
 if(!Number.isInteger(a.capacity)||a.capacity<1||a.capacity>9999)fail('报名名额须为1—9999人','capacity');
 if(!Number.isInteger(a.maxPerBooking)||a.maxPerBooking<1||a.maxPerBooking>Math.min(99,a.capacity))fail('每单人数上限不能超过报名名额，且为1—99人','maxPerBooking');
 if(a.status==='已发布'){
  if(!M.imageOK(a.image))fail('请上传有效活动封面','image');if(!a.detail)fail('请填写活动详情','detail');
  if(!M.dateOK(a.eventDate))fail('请选择有效活动日期','eventDate');
  if(!timeOK(a.eventTime)||!timeOK(a.eventEnd)||a.eventEnd<=a.eventTime)fail('结束时间须晚于开始，暂不支持跨日活动','eventEnd');
  if(!a.address||a.address.length>200)fail('请填写200字以内的活动地址','address');
  const end=datetime(a.bookingEnd),start=a.bookingStart?datetime(a.bookingStart):0,eventStart=datetime(a.eventDate+'T'+a.eventTime);
  if(!Number.isFinite(end)||end>eventStart)fail('报名截止时间须有效且不晚于活动开始','bookingEnd');
  if(!Number.isFinite(start)||start>=end)fail('报名开始时间须早于截止时间','bookingStart');
 }
 if(old&&hasReservations(old)){
  if(['eventDate','eventTime','eventEnd','address','priceCents'].some(k=>old[k]!==a[k]))fail('活动已有报名，场次、地址与费用不可修改','eventDate');
  const used=Number(old.capacity)-remaining(old);if(a.capacity<used)fail('报名名额不能低于已占名额 '+used+' 人','capacity');
 }
 a.validity=a.eventDate||'活动筹备中';return a;
}
const oldSave=M.save,oldStatus=M.setStatus,oldHas=M.hasOrders;
M.save=f=>{
 const old=f.id?M.own(f.id):null;
 if(old&&M.hasOrders(old)&&f.bookingMode&&f.bookingMode!==(old.bookingMode||'service'))fail('活动已有报名或预约，不能修改预约模式','bookingMode');
 if(f.bookingMode==='service'||!independent(f)&&!independent(old)){
  if(independent(old)){const before={...old};old.bookingMode='service';try{return oldSave(f);}catch(e){for(const key of Object.keys(old))delete old[key];Object.assign(old,before);throw e;}}
  return oldSave(f);
 }
 const next=validate(f,old),before=old?{...old}:null,id=old?.id||A.C.uid('ACT'),a=old||{clicks:0};Object.assign(a,next,{id});if(!old)A.S.v02.articles.push(a);
 if(A.save()===false){if(old){for(const key of Object.keys(a))delete a[key];Object.assign(a,before);}else A.S.v02.articles.splice(A.S.v02.articles.indexOf(a),1);fail('本地保存失败，请重试','image');}return a;
};
M.setStatus=f=>{const a=M.own(f.id);return independent(a)?M.save({...a,...f}):oldStatus(f);};
M.hasOrders=a=>oldHas(a)||hasReservations(a);
function quote(a,people){const n=Number(people);if(!Number.isInteger(n)||n<1||n>a.maxPerBooking)fail('报名人数须为1—'+a.maxPerBooking+'人','people');return {people:n,unitPrice:a.priceCents,total:a.priceCents*n};}
function fingerprint(a){return JSON.stringify([a.id,a.eventDate,a.eventTime,a.eventEnd,a.address,a.priceCents]);}
function prepare(f){
 project(f.project);const owner=account(),a=event(f.id),check=status(a);if(!check.ok)fail(check.reason);
 const q=quote(a,f.people),name=String(f.name||'').trim(),phone=String(f.phone||'').trim(),remark=String(f.remark||'').trim();
 if(!name||name.length>30)fail('请填写30字以内的报名联系人','name');if(!/^1[3-9]\d{9}$/.test(phone))fail('请填写有效的11位手机号','phone');if(remark.length>500)fail('备注不超过500字','remark');
 if(q.people>check.available)fail('当前仅剩 '+check.available+' 个名额，请减少人数','people');
 const prior=records(a.id).find(r=>r.owner===owner&&occupied(r,clock()));if(prior)fail('您已报名本活动，请在我的活动中查看或取消');
 const d={token:A.C.uid('REG'),project:A.S.project,owner,activityId:a.id,name,phone,remark,...q,fingerprint:fingerprint(a)};
 write(s=>s.draft=d);return d;
}
function submit(f){
 project(f.project);const owner=account(),prior=records().find(r=>r.token===f.token&&r.owner===owner);if(prior)return prior;
 const d=state().draft;if(!d||d.token!==f.token||d.owner!==owner||d.project!==A.S.project)fail('报名信息已失效，请重新填写');if(f.agreed!=='yes')fail('请先阅读并同意活动报名须知');
 const a=event(d.activityId),check=status(a);if(!check.ok)fail(check.reason);if(fingerprint(a)!==d.fingerprint)fail('活动信息已变化，请返回重新确认');
 quote(a,d.people);if(d.people>remaining(a))fail('活动剩余名额不足，请重新选择人数');
 if(records(a.id).some(r=>r.owner===owner&&occupied(r,clock())))fail('您已报名本活动，请查看我的活动');
 const r={...d,id:A.C.uid('AR'),title:a.name,image:a.image,date:a.eventDate,time:a.eventTime,end:a.eventEnd,address:a.address,createdAt:clock(),expiresAt:clock()+15*60*1000,status:d.total?'待支付':'待参加',paid:!d.total,code:A.C.uid('PASS'),refund:0};
 write(s=>{s.reservations.push(r);s.draft=null;});return r;
}
function mine(id){const owner=account(),r=records().find(r=>r.id===id&&r.owner===owner);if(!r)fail('报名记录不存在或不属于本人');return r;}
function ownRecords(){const owner=account();return records().filter(r=>r.owner===owner).sort((a,b)=>b.createdAt-a.createdAt);}
function mutate(r,change){const before={...r};change(r);if(A.save()===false){for(const key of Object.keys(r))delete r[key];Object.assign(r,before);fail('本地保存失败，请重试');}return r;}
function pay(f,at=clock()){
 project(f.project);const r=mine(f.id);if(r.status==='待参加'&&r.paid)return r;if(r.status!=='待支付')fail('当前报名不可支付');if(r.expiresAt<=at)fail('支付已超时，名额已释放，请重新报名');
 const a=event(r.activityId),check=status(a,at,r.id);if(!check.ok)fail(check.reason);if(remaining(a,at,r.id)<r.people)fail('活动名额不足，无法完成支付');
 return mutate(r,r=>Object.assign(r,{status:'待参加',paid:true,paidAt:at,channel:'微信支付（原型演示）'}));
}
function cancel(f){project(f.project);const r=mine(f.id);if(!['待支付','待参加'].includes(r.status))fail('报名已取消、退款或完成');if(clock()>=datetime(r.date+'T'+r.time))fail('活动已开始，请联系会所处理');return mutate(r,r=>Object.assign(r,{status:r.paid&&r.total?'已退款':'已取消',refund:r.paid?r.total:0,cancelledAt:clock()}));}
function checkin(f){project(f.project);if(!/^[AM]/.test(A.route))fail('请从本会所后台核验');const r=records(f.activityId).find(r=>r.id===f.id);if(!r||r.status!=='待参加')fail('当前报名不可核验');return mutate(r,r=>Object.assign(r,{status:'已参加',checkedAt:clock()}));}
A.activityBooking={independent,state,datetime,records,hasReservations,remaining,status,quote,prepare,submit,mine,ownRecords,pay,cancel,checkin,account};
if(!state().seeded){
 const selected=A.S.project;
 for(const p of Object.keys(A.projects))for(let i=0;i<2;i++){
  const id='V49-ACT-'+p+'-'+i;if(A.S.v02.articles.some(a=>a.id===id))continue;const d=new Date();d.setDate(d.getDate()+i+1);const date=A.v07.iso(d);A.S.project=p;
  const a=validate({project:p,name:i?'花香与手作 · 周末花艺':'邻里共读 · 分享一本好书',image:i?'assets/home-dining.jpg':'assets/home-tea.jpg',summary:i?'把季节的花香，带回日常生活。':'带上喜欢的书，认识住在身边的朋友。',detail:i?'跟随花艺老师学习基础花束搭配，完成一份属于自己的作品。\n报名费用包含花材与工具使用，请提前10分钟到场。':'分享一本近期喜欢的书，留一段轻松的邻里交流时光。\n活动免费，按报名人数预留座位。请自备书籍并按时到场。',eventDate:date,eventTime:'14:00',eventEnd:'16:00',address:A.projects[p]+'会所 · 活动室（演示）',capacity:i?12:20,maxPerBooking:3,bookingStart:A.v07.iso()+'T00:00',bookingEnd:date+'T12:00',price:i?'58.00':'0.00',bookingStatus:'开放预约',status:'已发布'},null);
  A.S.v02.articles.push({...a,id,clicks:0,customerDemo:true});
 }
 A.S.project=selected;write(s=>s.seeded=true);
}
})();
