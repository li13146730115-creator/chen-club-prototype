/* 双后台活动管理及业主日历组件。 */
(()=>{'use strict';
const A=Club,M=A.activityManager;if(!M||M.previewHTML)return;
const {E,btn,link,input,select}=A,service=id=>A.v07.service(id),listRoute=()=>A.route.startsWith('M')?'M22':'A38',editRoute=()=>A.route.startsWith('M')?'M23':'A39';
const formSelector='[data-v48-activity-form]',uploadReads=new WeakMap();
const params=()=>Object.fromEntries(['q','from','to','status'].map(k=>[k,A.params.get(k)||'']));
function guard(project){if(project!==A.S.project)throw Error('会所已切换，请重新打开活动页面');}
function options(rows,value){return rows.map(([id,name])=>'<option value="'+E(id)+'"'+(String(id)===String(value)?' selected':'')+'>'+E(name)+'</option>').join('');}
function listView(){
 A.v13Scan?.clear();const filter=params(),all=M.list();let rows,error='';try{rows=M.list(filter);}catch(e){rows=[];error=e.message;}
 const list=listRoute(),edit=editRoute(),counts=status=>all.filter(a=>!status||a.status===status).length;
 const toolbar='<header class="v48-toolbar"><div><h2>活动管理</h2><p>安排会所相聚，让业主在活动日历中发现新活动。</p></div><div>'+link('查看业主日历','U37',{},'btn light')+link('新增活动',edit,{kind:'activity'},'btn gold-btn')+'</div></header>';
 const search='<form class="v48-search" data-form="v48-activity-search"><input type="hidden" name="project" value="'+E(A.S.project)+'">'+input('q','活动名称',filter.q,'search','placeholder="搜索活动名称"')+input('from','活动开始日期',filter.from,'date')+input('to','活动结束日期',filter.to,'date')+select('status','发布状态',[['','全部状态'],['草稿','草稿'],['已发布','已发布']],filter.status)+'<div class="v48-search-actions"><button type="submit" class="btn gold-btn">查询</button>'+link('重置',list,{},'btn light')+'</div><div class="error'+(error?' show':'')+'" role="alert">'+E(error)+'</div></form>';
 const tabs='<nav class="v48-status-tabs" aria-label="活动发布状态">'+[['','全部'],['草稿','草稿'],['已发布','已发布']].map(([value,title])=>link(title+' '+counts(value),list,{...filter,status:value},filter.status===value?'on':'')).join('')+'</nav>';
 const body=rows.map(a=>'<tr><td><div class="v48-event-title">'+(M.imageOK(a.image)?'<img src="'+E(a.image)+'" alt="">':'<span class="v48-cover-empty" aria-hidden="true">'+A.icon('picture-outline')+'</span>')+'<div><b>'+E(a.name)+'</b><small>'+E(a.summary||'发布后在业主活动日历展示')+'</small></div></div></td><td><b>'+E(a.eventDate||'日期未设置')+'</b><small>'+E(a.eventTime&&a.eventEnd?a.eventTime+'—'+a.eventEnd:'时段未设置')+'</small></td><td>'+(A.activityBookingAdmin?A.activityBookingAdmin.summary(a):E(service(a.serviceId)?.name||'未关联服务')+'<small>'+E(a.resource?'场地'+(a.resource.endsWith('-2')?'2':'1'):'场地未设置')+'</small>')+'</td><td><span class="v48-badge '+(a.status==='已发布'?'published':'draft')+'">'+E(a.status)+'</span></td><td>'+E(a.bookingStatus||'暂未开放')+'</td><td><div class="v48-row-actions">'+link('编辑',edit,{id:a.id},'link')+btn('预览','v48-activity-preview',{id:a.id,project:A.S.project},'link')+(A.activityBooking?.independent(a)?btn('报名记录','v49-activity-records',{id:a.id,project:A.S.project},'link'):'')+btn(a.status==='已发布'?'下架':'发布','v48-activity-toggle',{id:a.id,project:A.S.project},'link')+'</div></td></tr>').join('');
 const table='<div class="v48-table-wrap"><table class="v48-activity-table"><thead><tr>'+['活动名称','日期与时段','名额／服务场地','发布状态','预约状态','操作'].map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
 const empty='<section class="v48-empty"><span aria-hidden="true">'+A.icon('date')+'</span><h3>暂无符合条件的活动</h3><p>清空筛选查看其他活动，或安排一次新的会所相聚。</p>'+link('清空筛选',list,{},'btn light')+link('新增活动',edit,{kind:'activity'},'btn gold-btn')+'</section>';
 return '<section class="v48-activities">'+toolbar+search+tabs+(rows.length?table:empty)+'</section>';
}
function row(name,label,control,hint=''){return '<div class="v48-field" data-v48-field="'+name+'"><label for="v48-'+name+'">'+label+'</label><div>'+control+(hint?'<p class="v48-hint">'+E(hint)+'</p>':'')+'<small id="v48-error-'+name+'" class="v48-field-error" data-v48-error="'+name+'" role="status"></small></div></div>';}
function textField(name,label,value,type='text',attrs='',hint=''){return row(name,label,'<input id="v48-'+name+'" name="'+name+'" type="'+type+'" value="'+E(value||'')+'" aria-describedby="v48-error-'+name+'" '+attrs+'>',hint);}
function picker(name,label,rows,value,locked=false){return row(name,label,'<select id="v48-'+name+'" name="'+name+'" aria-describedby="v48-error-'+name+'"'+(locked?' disabled':'')+'>'+options(rows,value)+'</select>'+(locked?'<input type="hidden" name="'+name+'" value="'+E(value||'')+'">':''));}
function editorView(){
 A.v13Scan?.clear();let a;try{a=A.params.get('id')?M.own(A.params.get('id')):null;}catch(e){return '<section class="v48-empty"><h2>'+E(e.message)+'</h2>'+link('返回活动管理',listRoute(),{},'btn light')+'</section>';}
 const d=a||{name:'',image:'',summary:'',detail:'',status:'草稿',bookingStatus:'暂未开放',variant:'standard'},locked=!!a&&M.hasOrders(a),s=service(d.serviceId),services=A.services.filter(s=>s.project===A.S.project),variants=s?(A.v07.variants(s).length?A.v07.variants(s):[['standard','标准服务']]):[['standard','请先选择服务']],resources=s?[[s.id+'-1',s.name+' · 场地1'],[s.id+'-2',s.name+' · 场地2']]:[['','请先选择服务']];
 const title=a?'编辑活动':'新增活动',legacy=A.route==='M23',handler=legacy?'v14-merchant-article-save':'v48-activity-save';
 const cover=row('image','活动封面','<input type="hidden" name="image" value="'+E(d.image||'')+'"><div class="v48-upload"><div class="v48-cover-preview"><img data-v19-content-preview src="'+E(M.imageOK(d.image)?d.image:'')+'" alt="活动封面预览"'+(!d.image?' hidden':'')+'><span aria-hidden="true">'+A.icon('picture-outline')+'</span></div><div><label class="btn light" for="v48-image">选择本地图片</label><input id="v48-image" type="file" name="v19-content-image" accept="image/jpeg,image/png,image/webp"><p class="v48-hint">JPG、PNG、WebP，单张不超过 2MB</p><small data-v19-content-upload-status role="status" aria-live="polite">保存后生效</small></div></div>');
 const fields='<section class="v48-form-section"><h3>基本信息</h3>'+textField('name','活动名称',d.name,'text','maxlength="60" placeholder="例如：邻里阅读 · 周末共读"')+cover+textField('summary','活动简介',d.summary,'text','maxlength="200" placeholder="一句话介绍活动亮点（选填）"')+row('detail','活动详情','<textarea id="v48-detail" name="detail" rows="6" maxlength="20000" placeholder="介绍活动内容、适合人群和到场须知" aria-describedby="v48-error-detail">'+E(d.detail||'')+'</textarea>')+'</section>'+
 '<section class="v48-form-section"><h3>活动排期</h3>'+(locked?'<div class="v48-slot-lock" role="status">'+A.icon('lock')+' 活动已有预约，场次已锁定。需要调整时间或服务时，请新建活动。</div>':'')+textField('eventDate','活动日期',d.eventDate,'date',locked?'readonly':'')+textField('eventTime','开始时间',d.eventTime,'time',locked?'readonly':'')+textField('eventEnd','结束时间',d.eventEnd,'time','readonly','按所选服务套餐时长自动计算，暂不支持跨日。')+textField('address','活动地址',d.address,'text','maxlength="200" placeholder="填写会所内具体场所及导航地址"')+'</section>'+
 '<section class="v48-form-section"><h3>预约设置</h3>'+picker('serviceId','关联预约服务',[['','请选择本会所服务'],...services.map(s=>[s.id,A.v05.serviceName(s)])],d.serviceId,locked)+picker('variant','服务套餐',variants,d.variant||'standard',locked)+picker('resource','活动场地',resources,d.resource,locked)+picker('bookingStatus','预约开放状态',[['暂未开放','暂未开放'],['开放预约','开放预约']],d.bookingStatus)+'<p class="v48-setting-note">活动预约沿用所选服务的价格、会员权益和容量。发布活动后，业主仍需满足服务的可预约条件。</p></section>';
 const action='<footer class="v48-editor-actions">'+link('取消',listRoute(),{},'btn light')+(d.status==='已发布'?'':'<button type="submit" class="btn light" data-v48-intent="草稿">保存草稿</button>')+btn('预览','v48-activity-preview',{},'btn light')+'<button type="submit" class="btn gold-btn" data-v48-intent="已发布">'+(d.status==='已发布'?'保存修改':'发布活动')+'</button></footer>';
 const context='<aside class="v48-editor-context"><span class="v48-context-mark">'+A.icon('date')+'</span><h3>发布至业主活动日历</h3><dl><dt>归属会所</dt><dd>'+E(A.projects[A.S.project])+'</dd><dt>展示位置</dt><dd>首页／活动日历</dd><dt>当前状态</dt><dd>'+E(d.status)+'</dd></dl><p>草稿仅后台可见。发布后，活动会同步到当前会所的活动日历和活动详情。</p>'+link('查看业主日历','U37',{},'link')+'</aside>';
 return '<section class="v48-activities v48-editor"><header class="v48-toolbar"><div><h2>'+title+'</h2><p>为业主安排一场值得期待的相聚。</p></div>'+link('返回活动管理',listRoute(),{},'btn light')+'</header><div class="v48-editor-grid"><form data-form="'+handler+'" data-v48-activity-form data-v48-project="'+E(A.S.project)+'" novalidate><input type="hidden" name="v48" value="1"><input type="hidden" name="id" value="'+E(d.id||'')+'"><input type="hidden" name="project" value="'+E(A.S.project)+'"><input type="hidden" name="contentKind" value="activity"><input type="hidden" name="status" value="'+E(d.status)+'"><div class="error" role="alert" tabindex="-1"></div>'+fields+action+'</form>'+context+'</div></section>';
}
function previewHTML(f){
 const when=[f.eventDate,[f.eventTime,f.eventEnd].filter(Boolean).join('—')].filter(Boolean).join(' · ');
 return '<article class="v48-preview"><div class="v48-preview-label">业主展示预览 · 未发布本次修改</div>'+(M.imageOK(f.image)?'<img class="v48-preview-image" src="'+E(f.image)+'" alt="活动封面">':'<div class="v48-preview-placeholder">活动封面</div>')+'<div class="v48-preview-content"><small>'+E(when||'活动时间待设置')+'</small><h2>'+E(f.name||'活动名称')+'</h2>'+(f.summary?'<p class="v48-preview-summary">'+E(f.summary)+'</p>':'')+'<div class="v48-preview-detail">'+E(f.detail||'活动详情待填写').replace(/\n/g,'<br>')+'</div><dl><dt>活动地址</dt><dd>'+E(f.address||'待设置')+'</dd><dt>预约服务</dt><dd>'+E(service(f.serviceId)?.name||'待关联')+'</dd><dt>预约状态</dt><dd>'+E(f.bookingStatus||'暂未开放')+'</dd></dl><p class="v48-hint">这是当前内容的预览，实际展示以保存并发布的内容为准。</p></div></article>';
}
function homeHTML(count=Infinity){const rows=A.v14Experience.eventRows().filter(a=>M.dateOK(a.eventDate)).sort((a,b)=>(a.eventDate+a.eventTime).localeCompare(b.eventDate+b.eventTime)).slice(0,count);return '<div class="v05-calendar">'+rows.map(a=>'<a href="'+A.href('U28',{id:a.id})+'" class="v05-calendar-banner"><img src="'+E(a.image)+'" alt=""><span class="v05-calendar-month">'+Number(a.eventDate.slice(5,7))+'<small>月</small></span><div><small>'+E(a.eventDate+' '+a.eventTime+'—'+a.eventEnd)+'</small><h4>'+E(a.name)+'</h4><p>'+E(a.summary||a.detail.slice(0,38))+'</p></div></a>').join('')+(rows.length?'':'<div class="v48-home-empty"><b>新的相聚，正在筹备</b><p>本月活动将由会所发布，敬请期待。</p></div>')+'</div>';}
function capture(form=document.querySelector(formSelector)){if(!form)throw Error('请重新打开活动编辑页');guard(form.dataset.v48Project);if(form.dataset.v48Reading==='true')throw Error('封面正在读取，请稍候');return Object.fromEntries(new FormData(form));}
function busy(form,value){form?.querySelectorAll('button').forEach(b=>b.disabled=value);}
function showError(form,e){
 form?.querySelectorAll('[data-v48-error]').forEach(el=>el.textContent='');form?.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
 const box=form?.querySelector('.error');if(box){box.textContent=e.message;box.classList.add('show');}
 const message=form?.querySelector('[data-v48-error="'+e.field+'"]'),field=form?.querySelector('[name="'+e.field+'"]');
 if(message)message.textContent=e.message;if(field){field.setAttribute('aria-invalid','true');if(field.type!=='hidden')field.focus();else box?.focus();}else box?.focus();
}
function saveForm(f,form){
 try{if(form?.dataset.v48Reading==='true')throw Error('封面正在读取，请稍候再保存');busy(form,true);const a=M.save(f);A.toast(f.status==='已发布'?'活动已发布并同步业主日历':'活动草稿已保存');A.go(listRoute());return a;}
 catch(e){showError(form,e);throw e;}finally{busy(form,false);}
}
function upload(field){
 const f=field.form;if(!f)return;const stamp={},project=A.S.project,route=A.route;uploadReads.set(field,stamp);
 const status=f.querySelector('[data-v19-content-upload-status]');
 const current=()=>uploadReads.get(field)===stamp&&f.isConnected&&project===A.S.project&&f.dataset.v48Project===project&&A.route===route;
 const finish=message=>{f.dataset.v48Reading='false';busy(f,false);if(status)status.textContent=message;field.value='';};
 f.dataset.v48Reading='false';busy(f,false);const files=Array.from(field.files||[]);if(!files.length)return;
 if(files.length!==1)return finish('请选择一张活动封面');const file=files[0];
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))return finish('请选择 JPG、PNG 或 WebP 图片');
 if(!file.size||file.size>2097152)return finish('图片需大于0且不超过2MB');
 f.dataset.v48Reading='true';busy(f,true);if(status)status.textContent='正在读取图片…';const reader=new FileReader();
 reader.onload=()=>{if(!current())return;const value=String(reader.result||'');if(!M.imageOK(value))return finish('图片读取失败，请重试');f.elements.image.value=value;const image=f.querySelector('[data-v19-content-preview]');if(image){image.src=value;image.hidden=false;}finish('已上传 '+file.name+'，保存后生效');};
 reader.onerror=reader.onabort=()=>{if(current())finish('图片读取失败，已保留原图');};try{reader.readAsDataURL(file);}catch(e){if(current())finish('图片读取失败，已保留原图');}
}
function syncTiming(f,changed){
 if(f.elements.bookingMode?.value==='independent')return;
 if(changed==='serviceId'){
  const s=service(f.elements.serviceId.value),vs=s?A.v07.variants(s):[],rs=s?[[s.id+'-1',s.name+' · 场地1'],[s.id+'-2',s.name+' · 场地2']]:[['','请先选择服务']];
  f.elements.variant.innerHTML=options(vs.length?vs:[['standard','标准服务']],vs[0]?.[0]||'standard');f.elements.resource.innerHTML=options(rs,rs[0][0]);
 }
 if(!f.elements.serviceId.value||!f.elements.eventTime.value){f.elements.eventEnd.value='';return;}
 try{f.elements.eventEnd.value=M.endTime(f.elements.serviceId.value,f.elements.variant.value,f.elements.eventTime.value);const el=f.querySelector('[data-v48-error="eventEnd"]');if(el)el.textContent='';}
 catch(e){f.elements.eventEnd.value='';showError(f,e);}
}
for(const [id,title,hidden]of [['A38','活动管理',false],['A39','活动编辑',true],['M22','活动管理',false],['M23','活动编辑',true]]){const p=A.pages.find(p=>p.id===id);if(p)Object.assign(p,{title,hidden});else A.pages.push({id,title,role:id[0],hidden,desc:'管理会所活动与业主活动日历'});}
const contentGroup=A.navigationGroups.find(g=>g.ids.includes('A10'));if(contentGroup)Object.assign(contentGroup,{roleScoped:true,ids:[...new Set([...contentGroup.ids,'A38','A39'])]});
const merchantGroup=A.navigationGroups.find(g=>g.ids.includes('M04'));if(merchantGroup)merchantGroup.roleScoped=true;
A.register({A38:listView,A39:editorView,M22:listView,M23:editorView});
A.forms['v48-activity-save']=saveForm;
const legacySave=A.forms['v14-merchant-article-save'];A.forms['v14-merchant-article-save']=(f,form)=>f.v48==='1'?saveForm(f,form):legacySave(f,form);
A.forms['v48-activity-search']=f=>{guard(f.project);M.list(f);A.go(listRoute(),Object.fromEntries(['q','from','to','status'].filter(k=>f[k]).map(k=>[k,f[k]])));};
A.actions['v48-activity-preview']=d=>{let f;if(d.id){guard(d.project);f=M.own(d.id);}else f=capture();A.modal('活动预览',M.previewHTML(f));};
A.actions['v48-activity-toggle']=d=>{guard(d.project);const a=M.own(d.id);if(a.status!=='已发布'){M.setStatus({...d,status:'已发布'});A.render();A.toast('活动已发布并同步业主日历');return;}A.modal('下架活动','<p>下架后，“'+E(a.name)+'”将从业主首页与活动日历中移除。已有预约和凭证仍会保留。</p><form data-form="v48-activity-status"><input type="hidden" name="id" value="'+E(a.id)+'"><input type="hidden" name="project" value="'+E(A.S.project)+'"><input type="hidden" name="status" value="草稿"><div class="error" role="alert"></div><div class="v48-confirm-actions">'+btn('取消','close',{},'btn light')+'<button type="submit" class="btn gold-btn">确认下架</button></div></form>');};
A.forms['v48-activity-status']=f=>{const a=M.setStatus(f);A.close();A.render();A.toast('活动已下架，已有预约继续保留');return a;};
// 捕获阶段处理新表单上传，避免历史图文上传监听重复读取同一文件。
document.addEventListener('change',e=>{const f=e.target.closest?.(formSelector);if(!f)return;if(e.target.name==='v19-content-image'){e.stopImmediatePropagation();upload(e.target);}else if(['serviceId','variant','eventTime'].includes(e.target.name))syncTiming(f,e.target.name);},true);
document.addEventListener('click',e=>{const button=e.target.closest?.('[data-v48-intent]');if(button?.form)button.form.elements.status.value=button.dataset.v48Intent;},true);
function submitIntent(form,submitter){if(form?.elements?.status&&submitter?.dataset?.v48Intent)form.elements.status.value=submitter.dataset.v48Intent;}
document.addEventListener('submit',e=>{const f=e.target.closest?.(formSelector);if(f)submitIntent(f,e.submitter);},true);
const component=A.v05.component;A.v05.component=(c,...args)=>c?.type==='calendar'?homeHTML(Math.min(10,Math.max(1,Number(c.count)||2))):component(c,...args);
const ownerHome=A.views.U01;A.register({U01:()=>{
 const rows=A.v14Experience.eventRows().filter(a=>a.eventDate?.startsWith(A.v07.iso().slice(0,7))),text=rows.length?'本月 '+rows.length+' 场活动 · 选择喜欢的相聚':'本月活动筹备中，敬请期待';
 return ownerHome().replace(/(<a\b[^>]*class="[^"]*\bv14-calendar-entry\b[^"]*"[^>]*>[\s\S]*?<small>)[\s\S]*?(<\/small>)/,'$1'+E(text)+'$2');
}});
Object.assign(M,{previewHTML,homeHTML,upload,syncTiming,submitIntent});
})();
