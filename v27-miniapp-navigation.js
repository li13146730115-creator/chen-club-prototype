/* 微信小程序导航：固定菜单属于运行环境，业务入口放在导航安全区域。 */
(()=>{'use strict';
const A=Club,E=A.E;
// 按同名标签配对，兼容现有嵌套工具栏；不依赖 DOM，装修与页面共用。
function element(html,pattern){
 const match=pattern.exec(html);if(!match)return null;
 const start=match.index,tag=match[1],open=match[0],tokens=new RegExp('<\\/?'+tag+'\\b[^>]*>','gi');tokens.lastIndex=start+open.length;let depth=1,end;
 while((end=tokens.exec(html))){depth+=end[0].startsWith('</')?-1:1;if(!depth)return {start,end:tokens.lastIndex,open,body:html.slice(start+open.length,end.index),html:html.slice(start,tokens.lastIndex)};}
 return null;
}
function remove(html,node){return node?html.slice(0,node.start)+html.slice(node.end):html;}
function capsule(){return '<div class="v27-capsule" role="img" aria-label="微信小程序固定菜单：更多与关闭"><span class="v27-capsule-more" aria-hidden="true"><i></i><i></i><i></i></span><span class="v27-capsule-divider" aria-hidden="true"></span><span class="v27-capsule-close" aria-hidden="true"><i></i></span></div>';}
function status(){return '<b>9:41</b><span class="v27-system-status" role="img" aria-label="系统信号与电量"><svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1 9h2v3H1zM5 6h2v6H5zM9 3h2v9H9zM13 0h2v12h-2z" fill="currentColor"/></svg><svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 3.5a11 11 0 0 1 14 0M3.5 6a7.2 7.2 0 0 1 9 0M6 8.5a3.3 3.3 0 0 1 4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="11" r="1" fill="currentColor"/></svg><span class="v27-battery" aria-hidden="true"><i></i></span></span>';}
function navigation({title,back='',brand='',tone='light',originalClass=''}={}){
 return '<header class="v27-miniapp-nav '+originalClass+'" data-tone="'+tone+'" aria-label="小程序导航">'+(brand||back||'<span class="v27-back-space"></span>')+(brand?'':'<h2 class="v27-nav-title" title="'+E(title||'宸CLUB')+'">'+E(title||'宸CLUB')+'</h2>')+capsule()+'</header>';
}
function projectPicker(){return A.ownerUI.projectPicker();}
function homeContext(picker=projectPicker()){
 // 装修画布仅预览当前店铺；切店统一使用 PC 顶部入口，避免触发业主身份切换。
 const context=/^[AM]/.test(A.route)?'<span class="location-button" aria-label="当前会所">'+E(A.projects[A.S.project])+'</span>':picker;
 return '<div class="v27-home-context">'+context+'</div>';
}
function prepare(html,route=A.route){
 if(!/^[UST]/.test(route))return {content:html,navigation:'',tone:'light'};
 let content=html,brand='',back='',title='',tools='',originalClass='',tone='light';
 if(route==='U01'){
  const home=element(content,/<(header)\b[^>]*class="home-head"[^>]*>/);
  const mark=home&&element(home.body,/<(a)\b[^>]*class="wordmark"[^>]*>/);
  brand=mark?.html||'<a class="wordmark" href="#/U01">'+A.v20Brand.wordmark()+'</a>';
  const picker=home&&element(home.body,/<(details)\b[^>]*class="[^"]*home-project-picker[^"]*"[^>]*>/);
  content=remove(content,home).replace(/(<div class="home-refresh[^>]*>)/,'$1'+homeContext(picker?.html));
 }else{
  let head=element(content,/<(header|div)\b[^>]*class="[^"]*\bmp-head\b[^"]*"[^>]*>/);
  if(route==='U12')head=element(content,/<(div)\b[^>]*class="v09-profile-toolbar"[^>]*>/);
  if(route==='U11'&&content.includes('class="scan-page"')){head=element(content,/<(header)\b[^>]*>/);tone='scan';}
  if(head){
   const heading=element(head.body,/<(h2)\b[^>]*>/);title=heading?.body.replace(/<[^>]*>/g,'')||'';
   const body=remove(head.body,heading),backNode=element(body,/<(a)\b[^>]*(?:class="[^"]*\bowner-back\b[^"]*"|aria-label="关闭扫描")[^>]*>/)||element(body,/<(a)\b(?=[^>]*class="link")[^>]*>(?=返回<\/a>)/);
   back=backNode?.html||'';tools=remove(body,backNode).replace(/<span\b[^>]*>\s*<\/span>/g,'');
   // 移除仅为旧版布局准备的空容器；保留操作节点和其事件/路由。
   let previous;do{previous=tools;tools=tools.replace(/<div\b[^>]*>\s*<\/div>/g,'');}while(previous!==tools);
   if(!/(?:<a\b|<button\b|<details\b|<input\b|<select\b|<form\b)/.test(tools))tools='';
   if(tone==='scan')tools='';
   originalClass=(head.open.match(/class="([^"]*)"/)?.[1]||'').split(/\s+/).filter(x=>['v05-centered-head','v16-order-head'].includes(x)).join(' ');
   content=remove(content,head);
   if(route==='U12'){
    const personalEntry=label=>{
     const link=tools.match(new RegExp('<a\\b(?=[^>]*aria-label="'+label+'")[^>]*>[\\s\\S]*?<\\/a>'))?.[0];
     if(!link)return '';
     return link.replace(/class="owner-icon-button"/,'class="v27-personal-entry"').replace('</a>','<span>'+E(label)+'</span>'+A.icon('arrow-right')+'</a>');
    };
    const entries=['消息','设置'].map(personalEntry).join('');
    const otherLinks=element(content,/<(div)\b[^>]*class="[^"]*\bowner-personal-links\b[^"]*"[^>]*>/);
    if(otherLinks&&entries){
     const replacement=otherLinks.open+otherLinks.body+entries+'</div>';
     content=content.slice(0,otherLinks.start)+replacement+content.slice(otherLinks.end);
     tools='';
    }
   }
   if(tools)content=content.slice(0,head.start)+'<div class="v27-page-tools" aria-label="页面操作">'+tools+'</div>'+content.slice(head.start);
  }
  if(!title)title=A.pages.find(p=>p.id===route)?.title||'宸CLUB';
  if(!back&&route==='U07'){const stepBack=content.match(/<a\b[^>]*href="([^"]+)"[^>]*>/);back='<a class="owner-back" href="'+(stepBack?.[1]||'#/U05')+'" aria-label="返回">'+A.icon('arrow-left')+'</a>';}
 }
 return {content,navigation:navigation({title,back,brand,tone,originalClass}),tone};
}
function homeNavigation(){return navigation({brand:'<a class="wordmark" href="#/U01">'+A.v20Brand.wordmark()+'</a>'});}
function studioNavigation(page){return page==='home'?homeNavigation():navigation({title:'会所服务',back:'<a class="owner-back" href="#/U01" aria-label="返回">'+A.icon('arrow-left')+'</a>'});}
function preview(html,page){
 const prepared=prepare(html,page==='home'?'U01':'U05');
 return '<div class="v27-draft-phone"><div class="studio-phone-status">'+status()+'</div>'+prepared.navigation+'<div class="v27-draft-body">'+prepared.content+'</div></div>';
}
A.v27Miniapp={prepare,status,navigation,homeContext,studioNavigation,preview};
})();
