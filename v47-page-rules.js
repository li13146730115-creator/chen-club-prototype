/* 页面规则是独立的只读审阅层，不保存业务数据，也不替换页面或表单。 */
(()=>{'use strict';
const A=Club;if(A.v47PageRules)return;const E=A.E;
let opened=false,active='logic',pageId='',returnFocus=null,appWasInert=false;
const page=id=>A.pages.find(p=>p.id===id),resolve=id=>A.v47RuleContent?.[id]||null;
const references=id=>(A.v47RuleReference?.rules||[]).filter(r=>r.pages.includes(id));
const roleName=id=>({U:'业主端',S:'商家移动端',T:'商家移动端兼容入口',A:'运营后台端',M:'商家后台端'})[id[0]]||'原型';
function button(context='desktop'){return '<button type="button" class="v47-rule-trigger v47-rule-trigger-'+E(context)+'" data-action="v47-rules-open" aria-haspopup="dialog"><span aria-hidden="true">≡</span> 查看规则</button>';}
function mobileBar(id){const p=page(id);return '<aside class="v47-reviewbar" aria-label="原型审阅工具"><span><b>'+E(id)+'</b> '+E(p?.title||'页面说明')+'</span>'+button('mobile')+'</aside>';}
function sections(items){return items.map(s=>'<section class="v47-rule-section"><h3>'+E(s.title)+'</h3><ol>'+s.items.map(text=>'<li>'+E(text)+'</li>').join('')+'</ol></section>').join('');}
function contentHTML(id,tab='logic'){
 const r=resolve(id);if(!r)return '<p class="v47-rule-empty">此入口没有独立页面规则。</p>';
 if(tab==='reference'){
  const refs=references(id);return '<div class="v47-rule-note"><b>标注要求</b><p>按您提供的 Axure 标注整理，包含批次范围和展示约定。这些是需求说明，不代表当前演示已逐条实现；本次添加说明未改变原有业务行为。</p></div>'+(!refs.length?'<p class="v47-rule-empty">参考原型未对本页单独标注。请查看“页面逻辑”了解当前演示的条件与结果。</p>':refs.map((s,i)=>'<details class="v47-reference-section"'+(i===0?' open':'')+'><summary><span>'+E(s.title)+'</span><small>'+s.items.length+'条</small></summary><ol>'+s.items.map(text=>'<li>'+E(text)+'</li>').join('')+'</ol><a class="v47-source-link" href="'+E(s.url)+'" target="_blank" rel="noopener noreferrer">查看此页原标注 ↗</a></details>').join(''));
 }
 return '<div class="v47-rule-note v47-rule-current"><b>页面逻辑</b><p>'+E(r.summary)+'</p></div>'+sections(r.sections)+(r.related?.length?'<section class="v47-related"><h3>关联页面</h3><p>'+r.related.map(id=>'<span>'+E(id)+' '+E(page(id)?.title||'')+'</span>').join('')+'</p></section>':'')+'<p class="v47-rule-footnote">说明依据当前版本的页面与校验整理；演示数据、支付、手机号授权及扫码接口沿用当前原型范围。</p>';
}
function host(){let root=document.querySelector('#v47-rules-root');if(!root&&document.createElement){root=document.createElement('div');root.id='v47-rules-root';root.hidden=true;document.body.appendChild(root);}return root;}
function draw(){const root=host();if(!root)return;const p=page(pageId),refs=references(pageId);root.hidden=false;root.innerHTML='<div class="v47-rule-backdrop"><button class="v47-rule-shade" type="button" data-action="v47-rules-close" aria-label="收起页面规则" tabindex="-1"></button><section class="v47-rule-dialog" role="dialog" aria-modal="true" aria-labelledby="v47-rule-title"><header><div><span class="v47-rule-kicker">'+E(roleName(pageId))+' · '+E(pageId)+'</span><h2 id="v47-rule-title">'+E(p?.title||pageId)+'<span>规则说明</span></h2></div><button type="button" class="v47-rule-close" data-action="v47-rules-close" aria-label="关闭规则">×</button></header><div class="v47-rule-tabs" role="tablist" aria-label="规则内容"><button id="v47-tab-logic" type="button" role="tab" aria-selected="'+(active==='logic')+'" aria-controls="v47-rule-panel" tabindex="'+(active==='logic'?'0':'-1')+'" data-action="v47-rules-tab" data-tab="logic">页面逻辑</button><button id="v47-tab-reference" type="button" role="tab" aria-selected="'+(active==='reference')+'" aria-controls="v47-rule-panel" tabindex="'+(active==='reference'?'0':'-1')+'" data-action="v47-rules-tab" data-tab="reference">标注要求'+(refs.length?' <span>'+refs.length+'</span>':'')+'</button></div><div class="v47-rule-content" id="v47-rule-panel" role="tabpanel" aria-labelledby="v47-tab-'+active+'" tabindex="0">'+contentHTML(pageId,active)+'</div><footer><span>4.52.0 · 仅供原型审阅</span><button type="button" data-action="v47-rules-close">收起说明</button></footer></section></div>';}
function open(){if(!resolve(A.route))return;const root=host();if(!root)return;if(!opened){returnFocus=document.activeElement;const app=document.querySelector('#app');appWasInert=!!app?.inert;if(app)app.inert=true;}pageId=A.route;active='logic';opened=true;draw();root.querySelector('.v47-rule-close')?.focus();}
function close({restore=true}={}){if(!opened)return;opened=false;const root=document.querySelector('#v47-rules-root');if(root){root.hidden=true;root.innerHTML='';}const app=document.querySelector('#app');if(app)app.inert=appWasInert;if(restore&&returnFocus?.isConnected)returnFocus.focus();returnFocus=null;}
function change(tab){if(!opened||!['logic','reference'].includes(tab))return;active=tab;draw();host()?.querySelector('#v47-tab-'+tab)?.focus();}
function keyboard(e){if(!opened)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}const root=host();if(e.key==='Tab'){
 const list=Array.from(root?.querySelectorAll('.v47-rule-dialog button:not([disabled]),.v47-rule-dialog a[href],.v47-rule-dialog summary,.v47-rule-dialog [tabindex="0"]')||[]).filter(el=>el.tabIndex!==-1),first=list[0],last=list.at(-1);
 if(!list.length)return;if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}e.stopImmediatePropagation();
 }else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)&&document.activeElement?.getAttribute?.('role')==='tab'){e.preventDefault();e.stopImmediatePropagation();change(e.key==='Home'?'logic':e.key==='End'?'reference':active==='logic'?'reference':'logic');}}
A.actions['v47-rules-open']=open;A.actions['v47-rules-close']=()=>close();A.actions['v47-rules-tab']=d=>change(d.tab);
document.addEventListener('keydown',keyboard,true);document.addEventListener('club:before-render',()=>close({restore:false}));
A.v47PageRules={resolve,references,button,mobileBar,contentHTML,open,close,keyboard,get isOpen(){return opened}};
})();
