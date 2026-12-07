/* 店铺联系资料：后台草稿、单图上传与业主端共用配置。 */
(function(){
'use strict';
const A=window.Club,E=A.E,defaults={eyebrow:'专属会所服务',intro:'预约咨询 · 会籍办理 · 服务协助',startTime:'09:00',endTime:'21:00',qrTitle:'添加工作人员企业微信',qrHint:'长按识别二维码，沟通会所服务'};
const staff={bj:['陈管家','13800008001'],zx:['林管家','13800008002'],zj:['周管家','13800008003']};
const imagePattern=/^(?:assets\/[\w./% -]+\.(?:png|jpe?g|webp)|https:\/\/[^\s"<>]+|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/i;
let draftProject='',draftData=null,uploadVersion=0,reading=false;
function read(project=A.S.project){
 const stored=A.S.configs['club-contact-'+project],person=staff[project];
 const data=stored|| (person?{name:person[0],phone:person[1],qrImage:'assets/contact-wecom-'+project+'-preview.png',preview:true}:{});
 return Object.assign({},defaults,data);
}
function draft(){
 if(draftProject!==A.S.project||!draftData){draftProject=A.S.project;draftData=read();reading=false;uploadVersion++;}
 return draftData;
}
function capture(){
 const form=document.querySelector('[data-form="v43-contact-save"]');if(!form)return;
 const values=Object.fromEntries(new FormData(form));
 if(values.project!==A.S.project||draftProject!==A.S.project)return;
 Object.assign(draft(),values);
}
function cancelRead(){if(reading){uploadVersion++;reading=false;}}
function field(name,label,value,attrs='',type='text',hint=''){
 return '<div class="v43-setting-row"><label for="v43-'+name+'">'+E(label)+'</label><div class="v43-setting-control"><input id="v43-'+name+'" name="'+name+'" type="'+type+'" value="'+E(value||'')+'" '+attrs+'>'+(hint?'<p class="v43-setting-hint">'+E(hint)+'</p>':'')+'</div></div>';
}
function categoryView(){
 const X=A.v21Coaches,cats=X.categories(),id=A.params.get('category')||'',c=id?cats.find(c=>c.id===id):null;
 if(id&&!c)return A.empty('请选择本店私教类别')+A.link('返回类别设置',A.route,{tab:'coaches'},'btn light');
 const table=A.table(['私教类别','私教数量','操作'],cats.map(c=>[E(c.name),String(X.rows().filter(x=>x.categoryId===c.id).length),A.link('编辑',A.route,{tab:'coaches',category:c.id},'link')+' '+A.btn('删除','v51-category-delete-open',{id:c.id,project:A.S.project},'link')]));
 return '<div class="v51-coach-categories"><div class="v51-settings-intro"><h2>私教类别</h2><p>添加本店私教类别，新增或编辑私教时可直接选择。</p></div>'+table+(cats.length?'':A.empty('暂无私教类别，请先添加'))+A.form('v51-coach-category-save','<input type="hidden" name="project" value="'+E(A.S.project)+'"><input type="hidden" name="id" value="'+E(c?.id||'')+'"><div class="v51-category-entry">'+A.input('name',c?'类别名称':'新增类别名称',c?.name||'','text','required maxlength="20" placeholder="例如：游泳私教、普拉提"')+'<p class="v43-setting-hint">同一店铺类别不能重名；已被私教或装修组件使用的类别不可删除。</p></div>',c?'保存类别':'添加类别')+(c?A.link('取消编辑',A.route,{tab:'coaches'},'link'):'')+'</div>';
}
function view(){
 cancelRead();
 const d=draft(),merchant=A.route==='M31',available=[['base','基础信息'],['coaches','私教类别'],...(merchant?[['contact','联系会所']]:[])],tab=available.some(([id])=>id===A.params.get('tab'))?A.params.get('tab'):'base';
 const tabs='<div class="v43-settings-tabs" role="tablist" aria-label="店铺信息配置">'+available.map(([id,label])=>'<button type="button" role="tab" id="v43-tab-'+id+'" aria-selected="'+(tab===id)+'" aria-controls="v43-panel" data-action="v43-settings-tab" data-tab="'+id+'"'+(reading?' disabled':'')+'>'+label+'</button>').join('')+'</div>';
 const base='<div class="v43-base-info">'+field('shop','店铺名称',A.projects[A.S.project],'readonly')+field('shop-id','店铺编号',A.S.project.toUpperCase(),'readonly')+'<div class="v43-setting-row"><span></span><p class="v43-setting-hint">'+(merchant?'联系人员及联系方式请在“联系会所”中配置。':'联系资料由商家端的设置维护。')+'</p></div></div>';
 const form='<form data-form="v43-contact-save" data-v43-project="'+E(A.S.project)+'" novalidate><input type="hidden" name="project" value="'+E(A.S.project)+'"><div class="error" role="alert"></div>'+
 '<div class="v43-form-section"><h2>工作人员信息</h2><p>用于小程序“联系会所”页面的服务名片。</p></div>'+
 field('name','工作人员姓名',d.name,'required maxlength="20" placeholder="请输入工作人员姓名"')+
 '<div class="v43-setting-row"><label for="v43-startTime">工作时间</label><div class="v43-setting-control v43-time-range"><input id="v43-startTime" name="startTime" type="time" value="'+E(d.startTime)+'" required aria-label="工作开始时间"><span>至</span><input id="v43-endTime" name="endTime" type="time" value="'+E(d.endTime)+'" required aria-label="工作结束时间"></div></div>'+
 field('phone','工作人员手机号',d.phone,'required inputmode="tel" maxlength="20" placeholder="请输入11位手机号"','tel')+
 '<div class="v43-setting-row v43-upload-row"><label for="v43-contact-image">工作人员企微码</label><div class="v43-setting-control"><input type="hidden" name="qrImage" value="'+E(d.qrImage||'')+'"><div class="v43-upload-area"><div class="v43-qr-thumb"><img data-v43-qr-preview src="'+E(imagePattern.test(d.qrImage||'')?d.qrImage:'')+'" alt="当前工作人员企业微信二维码"'+(!imagePattern.test(d.qrImage||'')?' hidden':'')+'></div><div><label class="v43-upload-button" for="v43-contact-image">上传二维码</label><input type="file" name="v43-contact-image" id="v43-contact-image" accept="image/png,image/jpeg,image/webp"><p class="v43-setting-hint">上传一张 JPG、PNG 或 WebP 图片，大小不超过 2 MB。<br>请保留二维码四周留白，确保清晰可识别。</p><p class="v43-upload-status" data-v43-upload-status role="status" aria-live="polite"></p></div></div></div></div>'+
 field('qrTitle','添加企微提示',d.qrTitle,'required maxlength="30"')+
 '<div class="v43-setting-row v43-submit-row"><span></span><div class="v43-setting-control"><button type="submit" class="v43-primary"'+(reading?' disabled':'')+'>保存配置</button><a href="#/U14" class="v43-preview-link">查看联系会所页面 '+A.icon('arrow-right')+'</a><p class="v43-setting-hint">保存后同步当前店铺的“联系会所”页面。</p></div></div></form>';
 return '<section class="v43-shop-settings">'+tabs+'<div id="v43-panel" role="tabpanel" aria-labelledby="v43-tab-'+tab+'">'+(tab==='base'?base:tab==='coaches'?categoryView():form)+'</div></section>';
}
function validate(f){
 const previous=read(),data={eyebrow:previous.eyebrow,intro:previous.intro,qrHint:previous.qrHint};
 for(const [key,label,max] of [['name','工作人员姓名',20],['qrTitle','添加企微提示',30]]){
  data[key]=String(f[key]||'').trim();if(!data[key]||data[key].length>max)throw Error('请填写'+label+'，不超过'+max+'字');
 }
 data.phone=String(f.phone||'').replace(/[\s()-]/g,'');if(!/^1[3-9]\d{9}$/.test(data.phone))throw Error('请输入有效的11位手机号');
 for(const key of ['startTime','endTime']){data[key]=String(f[key]||'');if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(data[key]))throw Error('请选择有效的工作时间');}
 if(data.endTime<=data.startTime)throw Error('结束时间应晚于开始时间');
 data.qrImage=String(f.qrImage||'').trim();if(!imagePattern.test(data.qrImage)||data.qrImage.length>2800000)throw Error('请上传有效的工作人员企微码');
 data.preview=previous.preview===true&&data.phone===String(previous.phone||'').replace(/[\s()-]/g,'')&&data.qrImage===previous.qrImage;return data;
}
function upload(field){
 if(A.route!=='M31')return;
 draft();const version=++uploadVersion,project=A.S.project,form=field.form;if(!form||form.dataset.v43Project!==project)return;
 const status=form.querySelector('[data-v43-upload-status]'),submit=form.querySelector('button[type="submit"]');
 const tabs=document.querySelectorAll('.v43-settings-tabs button');
 function busy(value){reading=value;submit.disabled=value;tabs.forEach(button=>button.disabled=value);}
 function error(message){busy(false);status.textContent=message;field.value='';}
 const files=Array.from(field.files||[]);busy(false);if(!files.length)return;
 if(files.length!==1)return error('请只上传一张企微码图片');
 const file=files[0];if(!/^image\/(?:png|jpeg|webp)$/.test(file.type))return error('请上传 JPG、PNG 或 WebP 图片');
 if(!file.size||file.size>2097152)return error('图片大小需大于 0 且不超过 2 MB');
 busy(true);status.textContent='正在读取二维码…';const reader=new FileReader();
 const current=()=>version===uploadVersion&&project===A.S.project&&form.isConnected&&draftProject===project;
 reader.onerror=reader.onabort=()=>{if(current())error('图片读取失败，请重新上传');};
 reader.onload=()=>{
  if(!current())return;
  const result=String(reader.result||'');if(!imagePattern.test(result))return error('图片读取失败，请重新上传');
  draftData.qrImage=result;form.elements.qrImage.value=result;const image=form.querySelector('[data-v43-qr-preview]');image.src=result;image.hidden=false;
  busy(false);status.textContent='已上传 '+file.name+'，保存配置后生效';field.value='';
 };
 try{reader.readAsDataURL(file);}catch(e){error('图片读取失败，请重新上传');}
}
for(const id of ['A37','M31']){A.pages.push({id,title:'店铺设置',desc:id==='M31'?'管理本店私教类别及联系会所':'管理店铺基础资料与私教类别',role:id[0]});A.views[id]=view;}
const group=A.navigationGroups.find(g=>g.ids.includes('A17'));
if(group)Object.assign(group,{title:'设置',ids:['A37','M31',...group.ids],roleScoped:true});
A.actions['v43-settings-tab']=function(data,node,event){if(event)event.preventDefault();if(reading){A.toast('二维码正在读取，请稍候');return;}capture();A.go(A.route,{tab:data.tab==='coaches'?'coaches':data.tab==='contact'&&A.route==='M31'?'contact':'base'});};
A.forms['v43-contact-save']=function(values){
 if(A.route!=='M31')throw Error('请从商家端设置维护联系会所');
 draft();if(values.project!==A.S.project)throw Error('店铺已切换，请重新打开配置页面');if(reading)throw Error('二维码正在读取，请稍候再保存');
 const next=validate(values),key='club-contact-'+A.S.project,previous=A.S.configs[key];A.S.configs[key]=next;
 if(A.save()===false){if(previous===undefined)delete A.S.configs[key];else A.S.configs[key]=previous;throw Error('本地保存失败，请缩小二维码图片后重试');}
 draftData=Object.assign({},next);A.render();A.toast('联系会所配置已保存');
};
function categoryContext(f){if(!['A37','M31'].includes(A.route))throw Error('请从店铺设置维护私教类别');if(f.project!==A.S.project)throw Error('店铺已切换，请重新打开私教类别设置');}
A.forms['v51-coach-category-save']=f=>{categoryContext(f);A.v21Coaches.categorySave(f);A.go(A.route,{tab:'coaches'});A.toast('私教类别已保存');};
A.actions['v51-category-delete-open']=d=>{categoryContext(d);const c=A.v21Coaches.categories().find(c=>c.id===d.id);if(!c)throw Error('请选择本店私教类别');A.modal('删除私教类别','<p>确认删除“'+E(c.name)+'”？已被私教或装修使用的类别将无法删除。</p><div class="row gap8">'+A.btn('取消','close',{},'btn light')+A.btn('确认删除','v51-category-delete',d,'btn')+'</div>');};
A.actions['v51-category-delete']=d=>{categoryContext(d);A.v21Coaches.categoryDelete(d);A.close();A.go(A.route,{tab:'coaches'});A.toast('私教类别已删除');};
document.addEventListener('change',event=>{if(event.target.name==='v43-contact-image')upload(event.target);});
document.addEventListener('club:before-render',()=>{capture();cancelRead();});
A.clubContact={read,draft,upload};
})();
