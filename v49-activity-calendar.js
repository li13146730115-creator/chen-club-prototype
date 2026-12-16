/* 真正进入装修组件库、画布、草稿预览和发布首页的活动日历。 */
(()=>{'use strict';const A=Club,M=A.activityManager,X=A.activityBooking,D=A.v11Decoration;if(!M||!D)return;
const {E,btn,input,select,link}=A,views=new Map(),viewKey=c=>A.S.project+':'+c.id;
const published=()=>A.v14Experience.eventRows().filter(a=>M.dateOK(a.eventDate)).sort((a,b)=>(a.eventDate+a.eventTime).localeCompare(b.eventDate+b.eventTime));
function rows(c){const list=published();return c.activityMode==='manual'?(c.activityIds||[]).flatMap(id=>list.filter(a=>a.id===id)):list;}
function check(a){if(a.v57Product)return A.v57Products.activityStatus(a);return X?.independent(a)?X.status(a):A.v14Experience.bookable(a);}
function price(a){if(a.v57Product)return A.money(A.v09.sku(a).amount)+'／人';if(X?.independent(a))return A.activityPricing.label(a);const s=A.v07.service(a.serviceId),q=s?A.offer(s):null;return q?.amount===0?'会员权益':q?.amount?A.money(q.amount):'查看活动';}
function card(a,cover=false){if(a.v57Product&&A.v58OwnerActivities)return A.v58OwnerActivities.card(a,cover);const state=check(a),label=state.ok?'立即报名':state.reason;return '<a class="v49-activity-card '+(cover?'v49-cover-card':'')+'" href="'+A.href('U28',{id:a.id})+'">'+(cover?'<img src="'+E(a.image)+'" alt="">':'<time><b>'+Number(a.eventDate.slice(-2))+'</b><small>'+Number(a.eventDate.slice(5,7))+'月</small></time>')+'<div class="v49-card-copy"><small>'+E(a.eventTime+'—'+a.eventEnd)+'</small><h4>'+E(a.name)+'</h4><p>'+E(a.summary||a.address||'会所活动')+'</p><div><b>'+E(price(a))+'</b><span class="'+(state.ok?'open':'')+'">'+E(label)+'</span></div></div></a>';}
function weekInfo(date=A.v07.iso()){
 const valid=M.dateOK(date)?date:A.v07.iso(),d=new Date(valid+'T12:00:00');d.setDate(d.getDate()-(d.getDay()+6)%7);
 const days=Array.from({length:7},(_,i)=>{const day=new Date(d);day.setDate(day.getDate()+i);return A.v07.iso(day);});return {start:days[0],end:days[6],days};
}
function shiftWeek(date,step){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+7*step);return A.v07.iso(d);}
function weekLabel(w,full=false){const date=(s,year)=>((year?Number(s.slice(0,4))+'年':'')+Number(s.slice(5,7))+'月'+Number(s.slice(8))+'日');return date(w.start,full)+'—'+date(w.end,full&&w.start.slice(0,4)!==w.end.slice(0,4));}
function compactCard(a){if(a.v57Product&&A.v58OwnerActivities)return A.v58OwnerActivities.card(a,false,true);const state=check(a);return '<a class="v49-activity-card v51-compact-activity" href="'+A.href('U28',{id:a.id})+'"><time><b>'+Number(a.eventDate.slice(-2))+'</b><small>'+Number(a.eventDate.slice(5,7))+'月</small></time><div class="v51-event-copy"><h4>'+E(a.name)+'</h4><p><span>'+E(a.eventTime+'—'+a.eventEnd)+'</span><b>'+E(price(a))+'</b></p></div><span class="v51-event-status '+(state.ok?'open':'')+'">'+E(state.ok?'立即报名':state.reason)+'</span></a>';}
function component(c,editor){
 if(!c.visible&&!editor||!c.v49Configured&&!editor)return '';
 const source=rows(c),ui=views.get(viewKey(c))||{},manual=c.activityMode==='manual',cover=Number(c.style)===1,summary=Number(c.style)===2,upcoming=c.focusUpcoming&&source.find(a=>a.v57Product&&check(a).ok),initial=upcoming?upcoming.eventDate:manual&&source.length?(source.find(a=>a.eventDate>=A.v07.iso())||source[0]).eventDate:A.v07.iso(),anchor=ui.week||initial,w=weekInfo(anchor),picked=w.days.includes(ui.day)?ui.day:'',month=(summary?(ui.month||A.v07.iso()):(picked||ui.month||anchor)).slice(0,7),events=summary?source.filter(a=>a.eventDate.startsWith(month)):cover?(manual?source:source.filter(a=>a.eventDate.startsWith(month))):source.filter(a=>a.eventDate>=w.start&&a.eventDate<=w.end),listed=(picked&&!cover&&!summary?events.filter(a=>a.eventDate===picked):events).slice().sort((a,b)=>manual?0:Number(!!b.v57Product)-Number(!!a.v57Product)).slice(0,Math.min(6,Math.max(1,Number(c.count)||2)));
 const head='<div class="section-head v05-section-head"><h3>'+E(c.title||'活动日历')+'</h3>'+(c.more?link('全部活动','U37',{month:summary?month:picked?picked.slice(0,7):ui.month||(events[0]?.eventDate||anchor).slice(0,7)},'link'):'')+'</div>';
 let grid=summary?'<div class="v53-month-heading"><time datetime="'+month+'">'+Number(month.slice(0,4))+'年'+Number(month.slice(5,7))+'月</time><span>本月活动 · '+events.length+'场</span></div>':'';if(!cover&&!summary){
  const cells=w.days.map((date,i)=>{const count=events.filter(a=>a.eventDate===date).length;return '<button type="button" data-action="v49-calendar-day" data-id="'+E(c.id)+'" data-project="'+E(A.S.project)+'" data-day="'+date+'" class="'+(date===picked?'selected ':'')+(date===A.v07.iso()?'today':'')+'" aria-pressed="'+(date===picked)+'" aria-label="'+Number(date.slice(5,7))+'月'+Number(date.slice(8))+'日，'+count+'项活动"><small>'+['一','二','三','四','五','六','日'][i]+'</small><b>'+Number(date.slice(8))+'</b><i'+(!count?' class="blank"':'')+'></i></button>';}).join('');
  const arrow=(label,week,glyph)=>'<button type="button" class="v51-week-arrow" aria-label="'+label+'" data-action="v51-calendar-week" data-id="'+E(c.id)+'" data-project="'+E(A.S.project)+'" data-week="'+week+'">'+glyph+'</button>';
  grid='<section class="v51-week-calendar" aria-label="活动日历"><div class="v51-week-toolbar">'+arrow('上一周',shiftWeek(w.start,-1),'‹')+'<span aria-label="'+weekLabel(w,true)+'">'+weekLabel(w)+'</span>'+arrow('下一周',shiftWeek(w.start,1),'›')+'</div><div class="v51-week-days">'+cells+'</div></section>';
 }
 const emptyText=picked?'当天暂无活动，再次点击日期查看本周':'本周暂无活动，切换日期或查看全部活动';
 const body='<div class="'+(cover?'v49-activity-covers':'v51-activity-rows')+'">'+listed.map(a=>cover?card(a,true):compactCard(a)).join('')+(listed.length?'':'<div class="v49-calendar-empty">'+(cover?'活动筹备中，敬请期待':summary?'本月暂无活动，敬请期待':emptyText)+'</div>')+'</div>';
 return '<section class="decor-component home-component component-calendar v07-component v49-calendar-component '+(summary?'v53-month-summary':!cover?'v51-calendar-component':'')+'" data-v49-component="'+E(c.id)+'">'+head+grid+body+'</section>';
}
function fields(c){const manual=c.activityMode==='manual';return '<input type="hidden" name="activityProject" value="'+E(A.S.project)+'">'+input('title','展示名称',c.title||'活动日历','text','maxlength="24"')+input('count','展示数量',Math.min(6,c.count||2),'number','min="1" max="6"')+select('more','更多入口',[['yes','显示全部活动'],['no','隐藏']],c.more?'yes':'no')+select('activityMode','活动来源',[['month',Number(c.style)===0?'按周自动展示':'按月份自动展示'],['manual','指定活动']],manual?'manual':'month').replace('<select ','<select data-v49-activity-mode ')+(manual?'<fieldset class="v49-activity-choices"><legend>选择本会所已发布活动</legend><input type="hidden" name="activitySelectionPresent" value="yes">'+published().filter((a,i,all)=>all.findIndex(x=>x.id===a.id)===i).map(a=>'<label><input type="checkbox" name="activity-'+E(a.id)+'" value="yes"'+(c.activityIds?.includes(a.id)?' checked':'')+'><span><b>'+E(a.name)+'</b><small>'+E(a.eventDate+' '+a.eventTime)+' · '+E(price(a))+'</small></span></label>').join('')+'</fieldset>':'')+'<div class="v11-config-help">活动封面、时间、名额和报名状态来自活动管理；下架后自动移出组件。'+link('维护活动','A38',{},'link')+'</div>';}
function update(f,c){
 if(f.activityProject&&f.activityProject!==A.S.project)throw Error('会所已切换，请重新打开装修页面');const mode=f.activityMode??c.activityMode??'month';if(!['month','manual'].includes(mode))throw Error('请选择有效活动来源');
 if(f.count!==undefined&&(!Number.isInteger(Number(f.count))||Number(f.count)<1||Number(f.count)>6))throw Error('活动展示数量须为1—6');
 let ids=c.activityIds||[];if(f.activitySelectionPresent==='yes'){ids=Object.keys(f).filter(k=>k.startsWith('activity-')&&f[k]==='yes').map(k=>k.slice(9));if(ids.some(id=>!published().some(a=>a.id===id)))throw Error('请选择本会所已发布活动');}
 return {v49Configured:true,activityMode:mode,activityIds:[...ids]};
}
function navigate(d,week,day=''){if(d.project&&d.project!==A.S.project)throw Error('会所已切换，请重新打开日历');if(!M.dateOK(week))return;views.set(A.S.project+':'+d.id,{week:weekInfo(week).start,day,month:d.month||''});A.render();}
A.actions['v51-calendar-week']=d=>navigate(d,d.week);
A.actions['v49-calendar-month']=d=>{if(/^\d{4}-(?:0[1-9]|1[0-2])$/.test(d.month||''))navigate(d,d.month+'-01');};
A.actions['v49-calendar-day']=d=>{const old=views.get(A.S.project+':'+d.id)||{};navigate(d,d.day,old.day===d.day?'':d.day);};
A.actions['v49-calendar-copy']=d=>{if(A.route!=='A10')throw Error('请从首页装修复制日历');A.actions['v07-decor-save']();const list=D.draft('home').components,c=list.find(c=>c.id===d.id&&c.type==='calendar');if(!c)throw Error('请选择活动日历组件');const copy=JSON.parse(JSON.stringify(c));copy.id=A.C.uid('COMP');list.splice(list.indexOf(c)+1,0,copy);A.save();A.actions['v07-decor-select']({id:copy.id});};
document.addEventListener('change',e=>{if(!e.target.hasAttribute?.('data-v49-activity-mode'))return;try{A.forms['v11-decor-content'](Object.fromEntries(new FormData(e.target.form)));}catch(error){A.toast(error.message);}});
const previousComponent=A.v07Decoration.component;A.v07Decoration.component=(c,editor,...args)=>c?.type==='calendar'&&!editor&&A.route==='U01'&&!A.S.decoration?.published[A.S.project+'-home']?'':previousComponent(c,editor,...args);
const home=A.views.U01;A.register({U01:()=>{
 const h=home(),entry=/<a\b[^>]*class="[^"]*\bv14-calendar-entry\b[^"]*"[^>]*>[\s\S]*?<\/a>/g;
 if(A.S.decoration?.published[A.S.project+'-home'])return h.replace(entry,'');
 const c={id:'v49-default-'+A.S.project,type:'calendar',title:'活动日历',visible:true,v49Configured:true,style:2,count:2,more:true,activityMode:'month'};
 return h.replace(entry,component(c,false));
}});
document.addEventListener('club:render',()=>{if(A.route!=='A10')return;const block=document.querySelector('.studio-block.selected'),calendar=block?.querySelector('.v49-calendar-component'),canvas=block?.closest('.studio-phone-body');if(calendar&&canvas)canvas.scrollTop=Math.max(0,block.getBoundingClientRect().top-canvas.getBoundingClientRect().top+canvas.scrollTop-8);});
A.activityCalendar={component,fields,update,rows,card,price,check,weekInfo,shiftWeek,compactCard};
})();
