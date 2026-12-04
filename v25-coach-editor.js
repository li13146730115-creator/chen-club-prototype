/* 商城式教练编辑；主图本地单图上传，只在提交时写入业务资料。 */
(()=>{'use strict';
const A=Club,X=A.v21Coaches,M=A.v07,{E,input,select,link,btn}=A;
const tabs=[['info','基本信息'],['detail','课程介绍'],['schedule','预约排期']];
const defaultNotes='私教课程请提前预约，按约定日期和时间到场。穿着合适的运动服与运动鞋，训练前如实告知身体状况。';
let context='',draft=null,active='info',error='';
const reads=new WeakMap();
const formNode=()=>document.querySelector('[data-form="v21-coach-save"]');
function capture(values){if(draft&&values)Object.assign(draft,values);}
function formValues(f){A.v44RichText?.capture();const data=new FormData(f),values=Object.fromEntries(data);if(data.getAll)for(const name of ['baseServices','specialtyTags'])values[name]=data.getAll(name);return values;}
function captureForm(){const f=formNode();if(f)capture(formValues(f));}
function requireReady(f){if(A.v44RichText?.isPending()||f&&reads.get(f)?.pending)throw Error('图片正在读取，请稍候再操作');}
const area=(name,label,value,rows=4,attrs='')=>'<label class="field"><span>'+E(label)+'</span><textarea name="'+name+'" rows="'+rows+'" '+attrs+'>'+E(value||'')+'</textarea></label>';
function picture(name,value,label='教练主图',required=true){return '<div class="v25-image-row"><div class="v25-field-label">'+E(label)+(required?'<span class="v25-required">*</span>':'')+'</div><div data-v25-upload data-field="'+name+'"><div class="v25-upload-controls"><label class="v25-image-tile" aria-label="本地上传一张'+E(label)+'"><input type="file" name="v25-coach-image" data-field="'+name+'" accept="image/jpeg,image/png,image/webp"><img data-v25-image-preview src="'+E(value||'')+'" alt="'+E(label)+'预览"'+(value?'':' hidden')+'><i class="el-icon-plus" aria-hidden="true"></i><span data-v25-upload-label>'+(value?'更换图片':'上传图片')+'</span></label>'+btn('移除','v25-coach-image-remove',{field:name},'v25-image-remove')+'</div><input type="hidden" name="'+name+'" value="'+E(value||'')+'"><p class="v25-tip">只上传一张'+(required?'主图':'照片（选填）')+'，建议 800 × 800 px；支持 JPG、PNG、WebP，不超过 2 MB。</p><p class="v25-upload-status" data-v25-upload-status role="status" aria-live="polite"></p></div></div>';}
function initial(c){const R=A.v44RichText;return {id:c?.id||'',name:c?.name||'',categoryId:c?.categoryId||X.categories()[0]?.id||'',baseServices:c?X.linkedServices(c):[],price:c?.price!=null?c.price/100:'',duration:c?.duration||60,image:c?.photo||'',specialtyTags:X.specialtyValues(c),status:c?.status||'草稿',introductionHtml:R?R.sanitize(c?.introductionHtml??(c?R.legacyIntroduction(c):'')):'',scheduleHtml:R?R.sanitize(c?.scheduleHtml??(c?R.legacySchedule(c):'')):''};}
function courses(d){return '<div class="v25-course-field"><span id="v25-course-label">关联课程：</span><div class="v25-course-options" role="group" aria-labelledby="v25-course-label">'+X.baseServices().map(service=>'<label><input type="checkbox" name="baseServices" value="'+E(service.id)+'"'+(d.baseServices.includes(service.id)?' checked':'')+'><span>'+E(A.v05.serviceName(service))+'</span></label>').join('')+'<p class="v25-tip">可勾选多个关联课程。</p></div></div>';}

function specialties(d){return '<div class="v25-course-field v25-specialty-field"><span id="v25-specialty-label">擅长方向：</span><div class="v25-course-options" role="group" aria-labelledby="v25-specialty-label">'+X.specialtyOptions(d.specialtyTags).map(tag=>'<label><input type="checkbox" name="specialtyTags" value="'+E(tag)+'"'+(d.specialtyTags.includes(tag)?' checked':'')+'><span>'+E(tag)+'</span></label>').join('')+'<p class="v25-tip">可勾选多个擅长方向。</p></div></div>';}

function info(d){return '<div class="v25-form-column">'+input('name','教练名称',d.name,'text','required maxlength="30" placeholder="请输入教练名称"')+select('categoryId','私教分类',[['','请选择分类'],...X.categories().map(x=>[x.id,x.name])],d.categoryId)+courses(d)+picture('image',d.image)+input('price','课程价格（元／次）',d.price,'number','min="0" step="0.01" required placeholder="请输入单次课程价格"')+input('duration','课程时长（分钟）',d.duration,'number','min="15" max="240" step="1" required')+specialties(d)+select('status','上线状态',[['草稿','草稿'],['已上线','已上线'],['已下线','已下线']],d.status)+'</div>';}
function detail(d){return A.v44RichText.field('introductionHtml','课程介绍',d.introductionHtml);}
function schedule(d){const c=d.id?X.read(d.id):null;return A.v44RichText.field('scheduleHtml','预约排期',d.scheduleHtml)+'<div class="v44-product-config-link"><span>此处内容展示于教练详情页，具体预约配置请前往商品中操作。</span>'+(c?.serviceId?link('前往商品配置','M09',{id:c.serviceId},'v25-course-link'):'<span>保存教练后可前往商品配置</span>')+'</div>';}

function view(){const id=A.params.get('id')||'',c=id?X.read(id):null,key=M.shop()+'|'+id;if(id&&!c){context='';draft=null;return A.empty('请选择本店私教');}if(key!==context||!draft){context=key;draft=initial(c);active='info';error='';}const d=draft,index=tabs.findIndex(t=>t[0]===active),contents=[info(d),detail(d),schedule(d)];return '<div class="v25-coach-editor"><header class="v25-editor-header"><div>'+link('‹ 返回','M26',{},'v25-back')+'<h2>'+(id?'编辑教练':'新增教练')+'</h2></div><span>'+E(A.projects[M.shop()])+' · 私教资料</span></header><div class="v25-editor-card"><nav class="v25-coach-tabs" role="tablist" aria-label="教练资料编辑分组">'+tabs.map(([id,title])=>'<button type="button" role="tab" id="v25-tab-'+id+'" aria-controls="v25-panel-'+id+'" aria-selected="'+(active===id)+'" data-action="v25-coach-tab" data-tab="'+id+'">'+title+'</button>').join('')+'</nav><form data-form="v21-coach-save" data-v25-project="'+E(M.shop())+'" novalidate><input type="hidden" name="id" value="'+E(d.id)+'"><div class="error'+(error?' show':'')+'" role="alert">'+E(error)+'</div>'+tabs.map(([id],i)=>'<section class="v25-coach-panel" id="v25-panel-'+id+'" role="tabpanel" aria-labelledby="v25-tab-'+id+'"'+(id!==active?' hidden':'')+'>'+contents[i]+'</section>').join('')+'<footer class="v25-coach-footer">'+link('取消','M26',{},'btn light')+'<div>'+(index?btn('上一步','v25-coach-tab',{tab:tabs[index-1][0]},'btn light'):'')+(index<tabs.length-1?btn('下一步','v25-coach-tab',{tab:tabs[index+1][0]},'btn light'):'')+'<button type="submit" class="btn">保存教练</button></div></footer></form></div></div>';}
A.register({M27:view});
// 页签重绘保留草稿；离开编辑页就丢弃未保存内容，重进时读取最新资料。
document.addEventListener('club:before-render',()=>{if(location.hash.split('?')[0]!=='#/M27'){context='';draft=null;active='info';error='';}});
A.actions['v25-coach-tab']=d=>{if(!tabs.some(t=>t[0]===d.tab))return;requireReady(formNode());captureForm();active=d.tab;error='';A.render();};
const save=A.forms['v21-coach-save'];A.forms['v21-coach-save']=(f,node)=>{requireReady(node||formNode());const actual=node||formNode();if(actual?.tagName==='FORM')f={...f,...formValues(actual)};capture(f);try{if(!String(f.image||'').trim())throw Error('请上传一张教练主图');const result=save(f);draft=null;context='';error='';return result;}catch(e){error=e.message;if(!/本地保存失败/.test(error))active=/日期|时段/.test(error)?'schedule':/介绍|人群|流程|须知/.test(error)?'detail':'info';if(A.route==='M27')A.render();throw e;}};
function uploadImage(field){const f=field.form||field.closest('form'),key=field.dataset.field;if(!f||!['image','photo'].includes(key))return;const hidden=f.elements[key],tile=field.closest('[data-v25-upload]'),preview=tile?.querySelector('[data-v25-image-preview]'),status=f.querySelector('[data-v25-upload-status]'),submit=f.querySelector('button[type="submit"]');if(!hidden||!preview)return;const files=Array.from(field.files||[]);if(!files.length)return;const token={pending:false};reads.set(f,token);const message=text=>{if(status)status.textContent=text;};const reject=text=>{message(text);if(submit)submit.disabled=false;field.value='';};if(files.length!==1)return reject('请只上传一张教练主图');const file=files[0];if(!['image/png','image/jpeg','image/webp'].includes(file.type))return reject('请选择 JPG、PNG 或 WebP 图片');if(file.size>2*1024*1024)return reject('主图大小不能超过 2 MB');
 const project=M.shop(),current=()=>reads.get(f)===token&&f.isConnected!==false&&M.shop()===project&&(!f.dataset.v25Project||f.dataset.v25Project===project);token.pending=true;if(submit)submit.disabled=true;message('正在读取图片…');const reader=new FileReader();const finish=()=>{token.pending=false;if(submit)submit.disabled=false;field.value='';};reader.onload=()=>{if(!current())return;const value=String(reader.result||'');if(!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(value)){finish();message('图片读取失败，请重新选择');return;}hidden.value=value;preview.src=value;preview.hidden=false;const label=tile.querySelector('[data-v25-upload-label]');if(label)label.textContent='更换主图';finish();message('已选择：'+file.name+'，保存后生效');};reader.onerror=reader.onabort=()=>{if(!current())return;finish();message('图片读取失败，已保留原主图，请重试');};try{reader.readAsDataURL(file);}catch(e){reader.onerror();}}
A.actions['v25-coach-image-remove']=d=>{const f=d.field==='photo'?document.querySelector('[data-form="staff-save"]'):formNode();if(!f)return;requireReady(f);const hidden=f.elements[d.field],preview=f.querySelector('[data-v25-image-preview]');if(!hidden||!preview)return;hidden.value='';preview.hidden=true;preview.removeAttribute?.('src');const label=f.querySelector('[data-v25-upload-label]');if(label)label.textContent='上传主图';const status=f.querySelector('[data-v25-upload-status]');if(status)status.textContent='已移除主图，请重新上传后保存';};
// 旧人员入口继续管理岗位及资质，课程内容与新编辑器共用同一条私教记录。
const staffEdit=A.actions['staff-edit'];
A.actions['staff-edit']=d=>{
 const person=A.S.staff.find(x=>x.id===d.id&&x.project===M.shop())||{},c=X.read(d.id);
 if(d.id&&!person.id)throw Error('请选择本店人员');
 const modal=A.modal,isCoach=!!c||/教练/.test(person.role||'教练');
 A.modal=(title,html,...rest)=>{
  let body=html.replace(/<label class="field"><span>前台人物图片<\/span><input name="photo"[^>]*><\/label>/,()=>picture('photo',person.photo||c?.photo||'',isCoach?'教练主图':'人员照片',isCoach));
  if(c)body=body.replace(/<label class="field"><span>[^<]*<\/span><textarea name="(?:introduction|coursePlan|audience)"[^>]*>[\s\S]*?<\/textarea><\/label>/g,'');
  // 历史岗位（如会员顾问、前台）保留原选项，避免编辑后默认变为教练。
  if(person.role&&!body.includes('<option value="'+E(person.role)+'"'))body=body.replace('<select name="role">',()=>'<select name="role"><option value="'+E(person.role)+'" selected>'+E(person.role)+'</option>');
  body=body.replace('<form data-form="staff-save"','<form data-v25-project="'+E(M.shop())+'" data-form="staff-save"')
   .replace(/(<button[^>]*type="submit"[^>]*>)/,(_,submit)=>(c?'':area('trainingNotes','训练须知',person.trainingNotes||defaultNotes,3))+'<div class="v25-staff-footer">'+(c?link('课程介绍与预约排期（含价格、分类）','M27',{id:c.id},'v25-course-link'):'')+submit)
   .replace('</button></form>','</button></div></form>');
  return modal(title,'<div class="v25-staff-editor">'+body+'</div>',...rest);
 };
 try{return staffEdit(d);}finally{A.modal=modal;}
};
const staffSave=A.forms['staff-save'];
A.forms['staff-save']=(f,node)=>{
 requireReady(node||document.querySelector('[data-form="staff-save"]'));
 if((X.read(f.id)||/教练/.test(f.role))&&Object.hasOwn(f,'photo')&&!String(f.photo||'').trim())throw Error('请上传一张教练主图');
 return staffSave(f,node);
};
document.addEventListener('change',event=>{if(event.target.name==='v25-coach-image')uploadImage(event.target);});
A.v25CoachEditor={capture,tab:()=>active,draft:()=>draft,uploadImage};
})();
