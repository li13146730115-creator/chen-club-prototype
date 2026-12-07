/* 真正进入装修组件库、画布、草稿预览和发布首页的活动日历。 */
(()=>{'use strict';const A=Club,M=A.activityManager,X=A.activityBooking,D=A.v11Decoration;if(!M||!D)return;
const {E,btn,input,select,link}=A,views=new Map(),viewKey=c=>A.S.project+':'+c.id;
const published=()=>A.v14Experience.eventRows().filter(a=>M.dateOK(a.eventDate)).sort((a,b)=>(a.eventDate+a.eventTime).localeCompare(b.eventDate+b.eventTime));
function rows(c){const list=published();return c.activityMode==='manual'?(c.activityIds||[]).map(id=>list.find(a=>a.id===id)).filter(Boolean):list;}
function check(a){return X?.independent(a)?X.status(a):A.v14Experience.bookable(a);}
function price(a){if(X?.independent(a))return a.priceCents?A.money(a.priceCents)+'／人':'免费';const s=A.v07.service(a.serviceId),q=s?A.offer(s):null;return q?.amount===0?'会员权益':q?.amount?A.money(q.amount):'查看活动';}
function card(a,cover=false){const state=check(a),label=state.ok?'立即报名':state.reason;return '<a class="v49-activity-card '+(cover?'v49-cover-card':'')+'" href="'+A.href('U28',{id:a.id})+'">'+(cover?'<img src="'+E(a.image)+'" alt="">':'<time><b>'+Number(a.eventDate.slice(-2))+'</b><small>'+Number(a.eventDate.slice(5,7))+'月</small></time>')+'<div class="v49-card-copy"><small>'+E(a.eventTime+'—'+a.eventEnd)+'</small><h4>'+E(a.name)+'</h4><p>'+E(a.summary||a.address||'会所活动')+'</p><div><b>'+E(price(a))+'</b><span class="'+(state.ok?'open':'')+'">'+E(label)+'</span></div></div></a>';}
function component(c,editor){
 if(!c.visible&&!editor||!c.v49Configured&&!editor)return '';
 const source=rows(c),ui=views.get(viewKey(c))||{},month=ui.month||(c.activityMode==='manual'&&source.length?source[0].eventDate.slice(0,7):A.v07.iso().slice(0,7)),info=A.v14Experience.monthInfo(month),events=c.activityMode==='manual'&&Number(c.style)===1?source:source.filter(a=>a.eventDate.startsWith(info.month));
 const picked=ui.day||'',listed=(picked?events.filter(a=>a.eventDate===picked):events).slice(0,Math.min(6,Math.max(1,Number(c.count)||3)));
 const head='<div class="section-head v05-section-head"><h3>'+E(c.title||'活动日历')+'</h3>'+(c.more?link('全部活动','U37',{month:info.month},'link'):'')+'</div><p class="v49-calendar-caption">'+(c.activityMode==='manual'?'精选 ': '本月 ')+events.length+' 场活动</p>';
 let grid='';if(Number(c.style)!==1){
  const cells=Array.from({length:Math.ceil((info.offset+info.days)/7)*7},(_,i)=>{const day=i-info.offset+1;if(day<1||day>info.days)return '<span aria-hidden="true"></span>';const date=info.month+'-'+String(day).padStart(2,'0'),count=events.filter(a=>a.eventDate===date).length;return '<button type="button" data-action="v49-calendar-day" data-id="'+E(c.id)+'" data-project="'+E(A.S.project)+'" data-day="'+date+'" class="'+(date===picked?'selected ':'')+(date===A.v07.iso()?'today':'')+'" aria-pressed="'+(date===picked)+'" aria-label="'+Number(info.number)+'月'+day+'日，'+count+'项活动"><span>'+day+'</span><i'+(!count?' class="blank"':'')+'></i></button>';}).join('');
  grid='<section class="v49-mini-calendar" aria-label="活动日历"><header>'+btn('‹','v49-calendar-month',{id:c.id,project:A.S.project,month:A.v14Experience.shiftMonth(info.month,-1)},'v49-month-arrow')+'<b>'+info.year+'年 '+info.number+'月</b>'+btn('›','v49-calendar-month',{id:c.id,project:A.S.project,month:A.v14Experience.shiftMonth(info.month,1)},'v49-month-arrow')+'</header><div class="v49-week">'+['一','二','三','四','五','六','日'].map(day=>'<span>'+day+'</span>').join('')+'</div><div class="v49-days">'+cells+'</div></section>';
 }
 const body='<div class="'+(Number(c.style)===1?'v49-activity-covers':'v49-activity-rows')+'">'+listed.map(a=>card(a,Number(c.style)===1)).join('')+(listed.length?'':'<div class="v49-calendar-empty">'+(picked?'当天暂无活动，点击已选日期查看整月':'本月活动筹备中，敬请期待')+'</div>')+'</div>';
 return '<section class="decor-component home-component component-calendar v07-component v49-calendar-component" data-v49-component="'+E(c.id)+'">'+head+grid+body+'</section>';
}
function fields(c){const manual=c.activityMode==='manual';return '<input type="hidden" name="activityProject" value="'+E(A.S.project)+'">'+input('title','展示名称',c.title||'活动日历','text','maxlength="24"')+input('count','展示数量',Math.min(6,c.count||3),'number','min="1" max="6"')+select('more','更多入口',[['yes','显示全部活动'],['no','隐藏']],c.more?'yes':'no')+select('activityMode','活动来源',[['month','按月份自动展示'],['manual','指定活动']],manual?'manual':'month').replace('<select ','<select data-v49-activity-mode ')+(manual?'<fieldset class="v49-activity-choices"><legend>选择本会所已发布活动</legend><input type="hidden" name="activitySelectionPresent" value="yes">'+published().map(a=>'<label><input type="checkbox" name="activity-'+E(a.id)+'" value="yes"'+(c.activityIds?.includes(a.id)?' checked':'')+'><span><b>'+E(a.name)+'</b><small>'+E(a.eventDate+' '+a.eventTime)+' · '+E(price(a))+'</small></span></label>').join('')+'</fieldset>':'')+'<div class="v11-config-help">活动封面、时间、名额和报名状态来自活动管理；下架后自动移出组件。'+link('维护活动','A38',{},'link')+'</div>';}
function update(f,c){
 if(f.activityProject&&f.activityProject!==A.S.project)throw Error('会所已切换，请重新打开装修页面');const mode=f.activityMode??c.activityMode??'month';if(!['month','manual'].includes(mode))throw Error('请选择有效活动来源');
 if(f.count!==undefined&&(!Number.isInteger(Number(f.count))||Number(f.count)<1||Number(f.count)>6))throw Error('活动展示数量须为1—6');
 let ids=c.activityIds||[];if(f.activitySelectionPresent==='yes'){ids=Object.keys(f).filter(k=>k.startsWith('activity-')&&f[k]==='yes').map(k=>k.slice(9));if(ids.some(id=>!published().some(a=>a.id===id)))throw Error('请选择本会所已发布活动');}
 return {v49Configured:true,activityMode:mode,activityIds:[...ids]};
}
for(const [name,field]of [['v49-calendar-month','month'],['v49-calendar-day','day']])A.actions[name]=d=>{
 if(d.project&&d.project!==A.S.project)throw Error('会所已切换，请重新打开日历');if(field==='month'&&!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(d.month)||field==='day'&&!M.dateOK(d.day))return;
 const key=A.S.project+':'+d.id,old=views.get(key)||{};views.set(key,field==='month'?{month:d.month,day:''}:{month:d.day.slice(0,7),day:old.day===d.day?'':d.day});A.render();
};
A.actions['v49-calendar-copy']=d=>{if(A.route!=='A10')throw Error('请从首页装修复制日历');A.actions['v07-decor-save']();const list=D.draft('home').components,c=list.find(c=>c.id===d.id&&c.type==='calendar');if(!c)throw Error('请选择活动日历组件');const copy=JSON.parse(JSON.stringify(c));copy.id=A.C.uid('COMP');list.splice(list.indexOf(c)+1,0,copy);A.save();A.actions['v07-decor-select']({id:copy.id});};
document.addEventListener('change',e=>{if(!e.target.hasAttribute?.('data-v49-activity-mode'))return;try{A.forms['v11-decor-content'](Object.fromEntries(new FormData(e.target.form)));}catch(error){A.toast(error.message);}});
const previousComponent=A.v07Decoration.component;A.v07Decoration.component=(c,editor,...args)=>c?.type==='calendar'&&!editor&&A.route==='U01'&&!A.S.decoration?.published[A.S.project+'-home']?'':previousComponent(c,editor,...args);
const home=A.views.U01;A.register({U01:()=>{
 const h=home(),entry=/<a\b[^>]*class="[^"]*\bv14-calendar-entry\b[^"]*"[^>]*>[\s\S]*?<\/a>/g;
 if(A.S.decoration?.published[A.S.project+'-home'])return h.replace(entry,'');
 const c={id:'v49-default-'+A.S.project,type:'calendar',title:'活动日历',visible:true,v49Configured:true,style:0,count:3,more:true,activityMode:'month'};
 return h.replace(entry,component(c,false));
}});
document.addEventListener('club:render',()=>{if(A.route!=='A10')return;const block=document.querySelector('.studio-block.selected'),calendar=block?.querySelector('.v49-calendar-component'),canvas=block?.closest('.studio-phone-body');if(calendar&&canvas)canvas.scrollTop=Math.max(0,block.getBoundingClientRect().top-canvas.getBoundingClientRect().top+canvas.scrollTop-8);});
A.activityCalendar={component,fields,update,rows,card,price,check};
})();
