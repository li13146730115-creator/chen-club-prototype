/* 本地富文本编辑与展示共用白名单；TinyMCE 资源保留于 assets/tinymce。 */
(()=>{'use strict';
const A=Club;if(A.v44RichText)return;const {E}=A;
const tags=new Set('p br h2 h3 h4 strong b em i u s ul ol li blockquote a img span div hr'.split(' ')),voids=new Set(['br','img','hr']);
function decode(value){return String(value||'').replace(/&#(x[0-9a-f]+|\d+);?/gi,(_,n)=>{const code=parseInt(n[0].toLowerCase()==='x'?n.slice(1):n,n[0].toLowerCase()==='x'?16:10);return code>0&&code<=0x10ffff?String.fromCodePoint(code):'';}).replace(/&(amp|lt|gt|quot|apos|nbsp|colon|tab|newline);/gi,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',colon:':',tab:'\t',newline:'\n'}[n.toLowerCase()]));}
function safeImage(value){const s=decode(value).trim();return /^https:\/\/[^\s<>"'\\]+$/i.test(s)||/^assets\/[\w./-]+$/i.test(s)&&!s.split('/').includes('..')||/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z\d+/]+={0,2}$/i.test(s);}
function safeStyle(value){return decode(value).split(';').map(pair=>{const i=pair.indexOf(':'),key=pair.slice(0,i).trim().toLowerCase(),v=pair.slice(i+1).trim();if(key==='text-align'&&/^(left|right|center|justify)$/.test(v)||['color','background-color'].includes(key)&&/^(#[a-f\d]{3,8}|[a-z]{1,20}|rgba?\([\d.,%\s]+\))$/i.test(v)||key==='font-size'&&/^(?:[8-9]|[1-4]\d)(?:px|pt)$/.test(v))return key+':'+v;return '';}).filter(Boolean).join(';');}
function sanitize(value){
 let html=String(value||'').replace(/<!--[\s\S]*?(?:-->|$)/g,'').replace(/<(script|style|iframe|object|embed|svg|math|template|textarea|noscript)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'');
 const stack=[];let out='';
 for(const token of html.match(/<[^>]*(?:>|$)|[^<]+|</g)||[]){
  if(token[0]!=='<'){out+=E(decode(token));continue;}
  const match=token.match(/^<\s*(\/?)\s*([a-z][\w-]*)\b([\s\S]*?)>$/i);if(!match)continue;const closing=!!match[1],tag=match[2].toLowerCase();if(!tags.has(tag))continue;
  if(closing){const at=stack.lastIndexOf(tag);if(at>=0)while(stack.length>at)out+='</'+stack.pop()+'>';continue;}
  const attrs={};for(const m of match[3].matchAll(/([^\s=/'"<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s'"=<>`]+))/g)){const key=m[1].toLowerCase();if(!Object.hasOwn(attrs,key))attrs[key]=decode(m[2]??m[3]??m[4]);}
  let kept='';const attr=(key,v)=>{kept+=' '+key+'="'+E(v)+'"';};
  if(tag==='img'){if(!safeImage(attrs.src))continue;attr('src',attrs.src.trim());attr('alt',attrs.alt||'课程图片');for(const key of ['width','height'])if(/^\d{1,4}$/.test(attrs[key]||'')&&Number(attrs[key])>0)attr(key,attrs[key]);}
  if(tag==='a'&&/^https:\/\/[^\s<>"'\\]+$/i.test(attrs.href||'')){attr('href',attrs.href);attr('rel','noopener noreferrer');attr('target','_blank');}
  if(attrs.title)attr('title',attrs.title);const style=safeStyle(attrs.style);if(style)attr('style',style);
  out+='<'+tag+kept+'>';if(!voids.has(tag))stack.push(tag);
 }
 while(stack.length)out+='</'+stack.pop()+'>';return out;
}
const plain=html=>decode(sanitize(html).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')).trim();
const paragraph=text=>'<p>'+E(String(text||'')).replace(/\n/g,'<br>')+'</p>';
function legacyIntroduction(c={}){return sanitize('<h3>训练目标</h3>'+paragraph(c.introduction)+'<h3>课程流程</h3><ol>'+String(c.coursePlan||'课程沟通|热身准备|私教训练|放松整理').split(/[|\n]/).filter(Boolean).map(x=>'<li>'+E(x)+'</li>').join('')+'</ol><h3>适合人群</h3>'+paragraph(c.audience||'预约前请与教练沟通身体情况及训练目标。')+'<h3>训练须知</h3>'+paragraph(c.trainingNotes||'请提前预约并按时到场，训练前如实告知身体状态。'));}
function legacySchedule(c={}){return sanitize(paragraph(c.dateStart?c.dateStart+' 至 '+c.dateEnd:'课程预约时间请以商品开放排期为准。')+paragraph((c.slots||[]).join(' · ')));}
function field(name,label,value){return '<div class="v44-richtext-field"><label for="v44-'+E(name)+'">'+E(label)+'</label><textarea id="v44-'+E(name)+'" name="'+E(name)+'" data-v44-richtext rows="16">'+E(sanitize(value))+'</textarea><p class="v44-editor-tip">支持文字格式、列表及图片上传；图片支持 JPG、PNG、WebP、GIF，单张不超过 2 MB。</p></div>';}
const editors=()=>Array.from(window.tinymce?.editors||[]).filter(e=>e.getElement?.()?.hasAttribute?.('data-v44-richtext')!==false);
function capture(){for(const editor of editors()){const el=editor.getElement?.();if(el)el.value=sanitize(editor.getContent());}}
function destroy(){capture();for(const editor of editors())editor.remove();}
const pending=new Map();
function upload(file,done,fail=()=>{}){
 if(!file||!/^image\/(png|jpeg|webp|gif)$/.test(file.type))return fail('请选择 JPG、PNG、WebP 或 GIF 图片');
 if(file.size>2*1024*1024)return fail('图片大小不能超过 2 MB');const reader=new FileReader();pending.set(reader,true);
 const finish=()=>pending.delete(reader);reader.onload=()=>{finish();const value=String(reader.result||'');if(!safeImage(value))return fail('图片读取失败，请重新选择');done(value);};reader.onerror=reader.onabort=()=>{finish();fail('图片读取失败，请重新选择');};try{reader.readAsDataURL(file);}catch(e){reader.onerror();}
}
function mount(){if(!window.tinymce?.init)return;for(const target of document.querySelectorAll('[data-v44-richtext]')){if(target.closest?.('[hidden]')||window.tinymce.get?.(target.id))continue;target.value=sanitize(target.value);
 window.tinymce.init({target,base_url:'assets/tinymce',suffix:'.min',language:'zh_CN',language_url:'assets/tinymce/langs/zh_CN.js',theme:'modern',skin:'lightgray',menubar:false,branding:false,statusbar:true,resize:true,height:430,plugins:'lists link image paste textcolor',toolbar:'undo redo | formatselect | bold italic underline | forecolor | alignleft aligncenter alignright | bullist numlist | link image | removeformat',block_formats:'正文=p;二级标题=h2;三级标题=h3;四级标题=h4',relative_urls:false,convert_urls:false,allow_script_urls:false,allow_svg_data_urls:false,paste_data_images:false,automatic_uploads:true,file_picker_types:'image',image_dimensions:false,valid_elements:'@[id|data-mce-type|data-mce-bogus|data-mce-style|data-mce-src|data-mce-selected|data-mce-href],p[style],br,h2[style],h3[style],h4[style],strong,b,em,i,u,s,ul,ol,li,blockquote,a[href|title|target|rel],img[src|alt|title|width|height],span[style],div[style],hr',content_style:'body{font-family:"PingFang SC",-apple-system,BlinkMacSystemFont,"Microsoft YaHei",Arial,sans-serif;color:#303133;font-size:14px;line-height:1.6;margin:18px}h2{font-size:20px;line-height:28px}h3{font-size:16px;line-height:24px}h4{font-size:14px;line-height:22px}img{max-width:100%;height:auto}',
  file_picker_callback:(callback)=>{const picker=document.createElement('input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp,image/gif';picker.onchange=()=>{const project=A.v07.shop();upload(picker.files?.[0],value=>{if(target.isConnected!==false&&A.v07.shop()===project)callback(value,{alt:picker.files[0].name});},message=>A.toast(message));};picker.click();},
  images_upload_handler:(blob,success,failure)=>upload(blob.blob(),success,failure),
  // 图片及选区事务依赖 __mcenew / data-mce-* 标识，不在 BeforeSetContent 改写编辑器内部内容。
  paste_preprocess:(_,event)=>{event.content=sanitize(event.content);},
  setup:editor=>{editor.on('change input undo redo',()=>{target.value=sanitize(editor.getContent());});}
 });
}}
document.addEventListener('club:before-render',destroy);document.addEventListener('club:render',mount);
A.v44RichText={sanitize,plain,safeImage,legacyIntroduction,legacySchedule,field,mount,capture,destroy,upload,isPending:()=>pending.size>0};
})();
