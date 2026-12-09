/* 会员概览：只读底层档案、订单、券资产、核销、钱包和活动；不调用带同步副作用的业务读取器。 */
(()=>{'use strict';
const A=Club;if(A.v54OverviewModel)return;
const DAY=86400000,disabled=new Set(['冻结','停用','禁用','已失效','已过期','已注销','已停用']),defaults=['会籍业主','会籍儿童','无会籍成人','无会籍儿童','成人','儿童','配偶','子女'];
const rows=x=>Array.isArray(x)?x:[],unique=x=>[...new Set(x)],copy=x=>JSON.parse(JSON.stringify(x));
const split=x=>unique(rows(Array.isArray(x)?x:typeof x==='string'?x.split(/[,，、\n]/):[]).filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean));
const numeric=x=>x!==null&&x!==''&&x!==undefined&&Number.isFinite(Number(x))?Number(x):null;
const sum=(xs,key)=>xs.reduce((n,x)=>n+(numeric(typeof key==='function'?key(x):x[key])??0),0);
const completeSum=(xs,key)=>xs.some(x=>numeric(x[key])===null)?null:sum(xs,key);
const ids=xs=>unique(xs.map(x=>x.memberId).filter(Boolean));
function date(value){
 if(value===null||value===undefined||value==='')return null;
 if(typeof value==='number'||value instanceof Date){const d=new Date(value);if(!Number.isFinite(d.getTime()))return null;return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
 const m=String(value).trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[ T])/);if(!m)return null;
 const y=Number(m[1]),month=Number(m[2]),day=Number(m[3]),d=new Date(Date.UTC(y,month-1,day));
 return d.getUTCFullYear()===y&&d.getUTCMonth()===month-1&&d.getUTCDate()===day?m[1]+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0'):null;
}
// 有时分的券边界按原型本地时间精确比较；单独的到期日期仍包含整日。
function exactTime(value){
 if(value===null||value===undefined||value==='')return null;
 if(typeof value==='number'||value instanceof Date)return new Date(value).getTime();
 const text=String(value).trim(),match=text.match(/^\d{4}[-/]\d{1,2}[-/]\d{1,2}[ T](.+)$/);if(!match)return null;
 const day=date(text);return day?new Date(day+'T'+match[1]).getTime():NaN;
}
const dayNumber=d=>Date.parse(d+'T00:00:00Z')/DAY;
const shift=(d,n)=>new Date((dayNumber(d)+n)*DAY).toISOString().slice(0,10);
const between=(d,start,end)=>!!d&&d>=start&&d<=end;
function period(options){
 const today=date(options.today??A.v07?.iso()??new Date());if(!today)throw Error('今日日期无效');
 const end=date(options.end??today),start=date(options.start??(end&&shift(end,-29)));if(!start||!end)throw Error('查询日期无效');if(start>end)throw Error('开始日期不能晚于结束日期');
 const days=dayNumber(end)-dayNumber(start)+1;return {start,end,today,days,previousStart:shift(start,-days),previousEnd:shift(start,-1)};
}
const coverage=(known,total,basis)=>({known,total,missing:Math.max(0,total-known),ratio:total?known/total:null,complete:known===total,basis});
const automatic=m=>unique([({ma:'会籍业主',mc:'会籍儿童',na:'无会籍成人',nc:'无会籍儿童'}[m.identity]||m.grade),m.identity?.endsWith('c')?'儿童':'成人',m.relation].filter(Boolean));
function distribution(members,key){const names=unique(members.flatMap(m=>rows(m[key])));return names.map(name=>{const matched=members.filter(m=>m[key].includes(name));return {name,count:matched.length,memberIds:matched.map(m=>m.id)};}).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'zh-CN'));}
function snapshot(options={}){
 const project=options.project??A.S.project;if(!Object.hasOwn(A.projects,project))throw Error('请选择有效项目');
 const now=options.now===undefined?Date.now():options.now===null?NaN:new Date(options.now).getTime();if(!Number.isFinite(now))throw Error('当前时刻无效');
 const p=period({...options,today:options.today??date(now)}),{start,end,today}=p,B=A.S.v07||{},all=rows(A.S.v02?.members),belongs=m=>A.v26MembershipScope?A.v26MembershipScope.belongs(m,project):m?.project===project;
 const raw=all.filter(belongs).filter((m,i,x)=>m.id&&x.findIndex(n=>n.id===m.id)===i),memberMap=new Map(raw.map(m=>[m.id,m]));
 const plans=rows(B.plans).filter(x=>x.project===project),planMap=new Map(plans.map(x=>[x.id,x]));
 const inPeriod=value=>between(date(value),start,end),hasMember=id=>memberMap.has(id),memberName=id=>memberMap.get(id)?.name||null;
 // 现有原型每个档案共用 joinDate/expiry；没有逐卡有效期历史，保持原字段口径。
 function ownCardState(m,planId){
  const card=planMap.get(planId);if(disabled.has(m.status)||m.enabled===false)return 'disabled';if(!card||card.status!=='已发布')return 'unpublished';
  const from=date(m.joinDate),expiry=date(m.expiry);if(from&&from>today)return 'pending';if(expiry&&expiry<today)return 'expired';return expiry?'valid':'unknown';
 }
 function cardState(m,planId,seen=new Set()){
  const state=ownCardState(m,planId);if(state!=='valid')return state;
  const holderId=m.v53Family?.holderId;if(!holderId)return state;
  if(seen.has(m.id))return 'disabled';seen.add(m.id);
  const holder=memberMap.get(holderId);if(!holder||!rows(holder.family).includes(m.id)||!rows(holder.planIds).includes(planId))return 'disabled';
  return cardState(holder,planId,seen);
 }
 const cardRecords=raw.flatMap(m=>unique(rows(m.planIds)).filter(id=>planMap.has(id)).map(id=>({id:m.id+'|'+id,memberId:m.id,memberName:m.name,planId:id,name:planMap.get(id).name,expiry:date(m.expiry),start:date(m.joinDate),status:cardState(m,id),source:'member.planIds'})));
 const members=raw.map(m=>{
  const cards=cardRecords.filter(c=>c.memberId===m.id),states=cards.map(c=>c.status),status=disabled.has(m.status)||m.enabled===false?'disabled':states.includes('valid')?'valid':states.includes('pending')?'pending':states.includes('expired')?'expired':states.includes('disabled')?'disabled':'nonMember';
  const registeredAt=date(m.registeredAt),inherited=!!m.v53Family?.holderId;
  return {id:m.id,memberId:m.id,name:m.name||m.id,phone:m.phone||'',identity:m.identity||null,grade:m.grade||null,mallLevel:m.mallLevel||null,relation:m.relation||null,registrationChannel:m.registrationChannel||null,status,accountStatus:m.status||'启用',role:inherited?'inherited':'owner',holderId:inherited?m.v53Family.holderId:null,cardIds:cards.map(c=>c.planId),cardNames:cards.map(c=>c.name),validCardIds:cards.filter(c=>c.status==='valid').map(c=>c.planId),tags:split(m.tags),automaticTags:automatic(m),expiry:date(m.expiry),joinDate:date(m.joinDate),registeredAt,registrationInPeriod:inPeriod(registeredAt),inPeriod:inPeriod(registeredAt),familyIds:unique(rows(m.family)).filter(hasMember),source:'v02.members'};
 });
 const stock={total:members.length,valid:0,expired:0,disabled:0,pending:0,nonMember:0,owners:0,inherited:0,singleCard:0,multiCard:0};
 for(const m of members){stock[m.status]++;if(m.status==='valid'){stock[m.role==='inherited'?'inherited':'owners']++;if(m.validCardIds.length===1)stock.singleCard++;else if(m.validCardIds.length>1)stock.multiCard++;}}
 const ownerMembers=members.filter(m=>m.status==='valid'&&m.role==='owner'),families={owners:ownerMembers.length,inherited:members.filter(m=>m.status==='valid'&&m.role==='inherited').length,zero:0,one:0,two:0};
 for(const m of ownerMembers){const count=m.familyIds.filter(id=>members.some(c=>c.id===id&&c.holderId===m.id&&c.status==='valid')).length;families[count===0?'zero':count===1?'one':'two']++;}
 const cards=plans.map(plan=>{const holders=cardRecords.filter(c=>c.planId===plan.id);return {id:plan.id,name:plan.name,status:plan.status,holders:holders.length,validHolders:holders.filter(c=>c.status==='valid').length,memberIds:holders.map(c=>c.memberId)};});
 const manual=distribution(members,'tags'),auto=distribution(members,'automaticTags'),coveredMembers=members.filter(m=>m.tags.length),missingMembers=members.filter(m=>!m.tags.length),tags={manual,automatic:auto,catalog:unique([...defaults,...manual.map(t=>t.name),...auto.map(t=>t.name)]),covered:coveredMembers.length,missing:missingMembers.length,coveredMembers,missingMembers};
 const couponRecords=rows(A.S.assets).filter(a=>a.project===project&&hasMember(a.memberId)&&a.type!=='会籍'&&(a.templateId||a.couponType||a.passService||a.type==='次卡'||a.type==='赠券'||a.type==='权益记录')).map(a=>{
  const m=memberMap.get(a.memberId),r=members.find(m=>m.id===a.memberId),remaining=numeric(a.remaining),total=numeric(a.total),per=numeric(a.usePerCoupon),ticketBasis=per&&per>0?per:a.unit==='张'?1:null;
  const independentExpiry=!a.templateId||!!a.validityMode&&a.validityMode!=='membership',expiry=[date(a.expiry),date(a.validUntil)].filter(Boolean).sort()[0]||null,from=date(a.validFrom),fromTime=exactTime(a.validFrom),untilTime=exactTime(a.validUntil),follow=!independentExpiry&&!!a.templateId;
  let status='usable';if(remaining===null)status='unknown';else if(remaining<=0)status='usedUp';else if(expiry&&expiry<today||untilTime!==null&&untilTime<now||follow&&(date(m.expiry)&&date(m.expiry)<today))status='expired';else if(disabled.has(a.status)||a.status==='待确认'||follow&&(a.planId?cardState(m,a.planId)!=='valid':r.status!=='valid'))status='disabled';else if(from&&from>today||fromTime!==null&&fromTime>now)status='pending';
  return {...copy(a),memberName:m.name,name:a.name||a.alias||a.id,status,expiry,remaining,total,tickets:ticketBasis&&total!==null?Math.ceil(total/ticketBasis):null,remainingTickets:ticketBasis&&remaining!==null?Math.ceil(Math.max(0,remaining)/ticketBasis):null,independentExpiry,issuedAt:date(a.issuedAt),inPeriod:inPeriod(a.issuedAt),source:a.purchaseOrder?'自购':a.source||'券资产'};
 });
 const knownTickets=couponRecords.filter(a=>a.tickets!==null),usableCoupons=couponRecords.filter(a=>a.status==='usable'),couponCount=status=>completeSum(couponRecords.filter(a=>a.status===status),'remainingTickets');
 const coupons={tickets:completeSum(couponRecords,'tickets'),knownTickets:sum(knownTickets,'tickets'),assets:couponRecords.length,usable:couponCount('usable'),expired:couponCount('expired'),usedUp:completeSum(couponRecords.filter(a=>a.status==='usedUp'),'tickets'),pending:couponCount('pending'),disabled:couponCount('disabled'),remainingUses:sum(usableCoupons,'remaining'),holders:ids(couponRecords).length,issuedInPeriod:couponRecords.some(a=>a.issuedAt)?completeSum(couponRecords.filter(a=>a.inPeriod),'tickets'):couponRecords.length?null:0};
 const expiring=(d,n)=>between(d,today,shift(today,n));
 const reminders={membership7:members.filter(m=>m.status==='valid'&&expiring(m.expiry,7)),membership15:members.filter(m=>m.status==='valid'&&expiring(m.expiry,15)),membership30:members.filter(m=>m.status==='valid'&&expiring(m.expiry,30)),coupon7:couponRecords.filter(a=>a.independentExpiry&&a.status==='usable'&&expiring(a.expiry,7))};
 const orderRecords=rows(A.S.orders).filter(o=>o.project===project&&!o.v07Legacy&&hasMember(o.memberId)).filter((o,i,x)=>o.id&&x.findIndex(r=>r.id===o.id)===i).map(o=>({...copy(o),memberName:memberName(o.memberId),name:o.title||o.id,createdAt:date(o.createdAt??o.created),priceSource:typeof o.priceSource==='string'&&o.priceSource?o.priceSource:'unknown',inPeriod:inPeriod(o.createdAt??o.created),isConsumption:o.paid===true&&numeric(o.amount)>0,monetaryBasis:'orderCreated'}));
 const walletRecords=rows(A.S.v19StoredValue?.ledger).filter(r=>r.project===project&&hasMember(r.memberId)).map(r=>({...copy(r),memberName:memberName(r.memberId),inPeriod:inPeriod(r.time),date:date(r.time)}));
 const registered=members.filter(m=>m.registeredAt),registrationCount=(s,e)=>registered.length?registered.filter(m=>between(m.registeredAt,s,e)).length:members.length?null:0;
 const paid=o=>o.paid===true;
 function commerceFor(s,e){const allOrders=orderRecords.filter(o=>between(o.createdAt,s,e)),orders=allOrders.filter(o=>o.isConsumption),payments=allOrders.filter(paid),topUps=walletRecords.filter(r=>between(r.date,s,e)&&r.type==='线下储值');return {orders:orders.length,paidAmount:completeSum(payments,'amount'),refundAmount:sum(payments,'refunded'),consumers:ids(orders).length,rechargeAmount:sum(topUps,'amount'),rechargeOrders:topUps.length,rechargeMembers:ids(topUps).length,registrations:registrationCount(s,e),monetaryBasis:'orderCreated'};}
 const current=commerceFor(start,end),previous=commerceFor(p.previousStart,p.previousEnd),comparison={};
 for(const key of ['orders','paidAmount','consumers','rechargeAmount','rechargeOrders','rechargeMembers','registrations']){const a=current[key],b=previous[key];comparison[key]={current:a,previous:b,absolute:a===null||b===null?null:a-b,percent:a===null||b===null||b===0?null:(a-b)/b*100};}
 const weekly=[];for(let d=start;d<=end;d=shift(d,7)){const until=shift(d,6)<end?shift(d,6):end;weekly.push({label:d.slice(5)+'–'+until.slice(5),start:d,end:until,...commerceFor(d,until)});}
 const periodOrders=orderRecords.filter(o=>o.inPeriod&&o.isConsumption),priceSources=unique(periodOrders.map(o=>o.priceSource)).map(name=>({name,count:periodOrders.filter(o=>o.priceSource===name).length}));
 const memberPriceOrders=periodOrders.filter(o=>o.priceSource==='member'),priceSummary={memberOrders:memberPriceOrders.length,memberMembers:ids(memberPriceOrders).length,unknownOrders:periodOrders.filter(o=>o.priceSource==='unknown').length};
 const commerce={current,previous,comparison,weekly,spend:weekly,priceSources,priceSummary,monetaryBasis:'orderCreated'};
 const serviceMap=new Map(rows(A.services).filter(s=>s.project===project).map(s=>[s.id,s])),productMap=new Map(rows(A.S.v02?.v03?.merchantProducts?.[project]).map(g=>[g.id,g]));
 const category=r=>serviceMap.get(r.item)?.category||productMap.get(r.item)?.menuCategory||productMap.get(r.item)?.category||r.category||r.displayCategory||'未分类';
 const redemptionRecords=rows(B.redemptions).filter(r=>r.project===project).filter((r,i,x)=>!r.id||x.findIndex(n=>n.id===r.id)===i).map((r,i)=>({...copy(r),memberId:hasMember(r.memberId)?r.memberId:null,originalMemberId:r.memberId||null,memberName:memberName(r.memberId),category:category(r),date:date(r.time),inPeriod:inPeriod(r.time),eventKey:r.order?'order:'+r.order:'record:'+(r.id||i),source:'v07.redemptions'}));
 // 实际服务核验也会留下 verifiedAt；无扣券的免费场地不会生成券核销行。
 const verified=rows(A.S.orders).filter(o=>o.project===project&&!o.v07Legacy&&date(o.verifiedAt)&&serviceMap.has(o.service)).filter((o,i,x)=>x.findIndex(n=>n.id===o.id)===i);
 for(const o of verified)if(!redemptionRecords.some(r=>r.order===o.id))redemptionRecords.push({id:'VERIFY:'+o.id,project,memberId:hasMember(o.memberId)?o.memberId:null,originalMemberId:o.memberId||null,memberName:memberName(o.memberId),order:o.id,item:o.service,name:o.title||serviceMap.get(o.service).name,quantity:1,unit:'次',time:o.verifiedAt,date:date(o.verifiedAt),inPeriod:inPeriod(o.verifiedAt),category:category({item:o.service}),eventKey:'order:'+o.id,source:'orders.verifiedAt'});
 const usageEvents=unique(redemptionRecords.map(r=>r.eventKey)).map(key=>{const lines=redemptionRecords.filter(r=>r.eventKey===key),first=lines.find(r=>r.memberId)||lines[0],actual=verified.find(o=>'order:'+o.id===key),when=date(actual?.verifiedAt)||first.date;return {...first,date:when,time:actual?.verifiedAt||first.time,inPeriod:between(when,start,end),quantity:sum(lines,'quantity'),lineIds:lines.map(r=>r.id),category:actual?category({item:actual.service}):first.category};});
 const usageRecords=usageEvents.filter(r=>r.inPeriod),usage={events:usageRecords.length,members:ids(usageRecords).length,units:sum(usageRecords,'quantity'),records:usageRecords,lines:redemptionRecords.filter(r=>r.inPeriod)};
 const usageCategories=unique(usageRecords.map(r=>r.category)),usageChart=usageCategories.map(name=>({name,count:usageRecords.filter(r=>r.category===name).length}));
 const activityRecords=rows(A.S.v49Activities?.reservations).filter(r=>r.project===project).map(r=>{const key=typeof r.owner==='string'&&r.owner.startsWith(project+':')?r.owner.slice(project.length+1):'',memberId=hasMember(key)?key:null;return {...copy(r),memberId,memberName:memberName(memberId),name:r.title||r.activityId||r.id,createdAt:date(r.createdAt),checkedAt:date(r.checkedAt),inPeriod:inPeriod(r.createdAt),checkinInPeriod:inPeriod(r.checkedAt),source:'v49Activities.reservations'};});
 const liveActivity=r=>['待参加','已参加'].includes(r.status),periodActivities=activityRecords.filter(r=>r.inPeriod&&liveActivity(r)),checkins=activityRecords.filter(r=>r.checkinInPeriod);
 const activities={reservations:periodActivities.length,accounts:unique(periodActivities.map(r=>r.owner).filter(Boolean)).length,places:sum(periodActivities,'people'),checkins:checkins.length,checkinPlaces:sum(checkins,'people'),records:activityRecords};
 const accounts=rows(A.S.v19StoredValue?.accounts).filter(r=>r.project===project&&hasMember(r.memberId)),wallet={balance:sum(accounts,'balance'),accounts:accounts.length,rechargeAmount:current.rechargeAmount,rechargeOrders:current.rechargeOrders,rechargeMembers:current.rechargeMembers,records:walletRecords};
 const paidPeriodOrders=orderRecords.filter(o=>o.inPeriod&&o.paid===true),sourceCoverage=coverage(periodOrders.filter(o=>o.priceSource!=='unknown').length,periodOrders.length,'订单保存的 priceSource'),cov={registration:coverage(registered.length,members.length,'registeredAt；joinDate 仅为会籍开始日期'),firstMembership:coverage(0,members.length,'未保存首次入会事件'),renewal:coverage(0,members.length,'未保存续期事件'),historicalStock:coverage(0,1,'未保存历史会籍/券资产快照，当前存量不反推期初'),priceSource:sourceCoverage,orderCreated:coverage(orderRecords.filter(o=>o.createdAt).length,orderRecords.length,'createdAt / created'),orderAmount:coverage(paidPeriodOrders.filter(o=>numeric(o.amount)!==null).length,paidPeriodOrders.length,'已支付订单保存的 amount（分）'),couponTickets:coverage(knownTickets.length,couponRecords.length,'张数按 usePerCoupon 或 unit=张 换算；未知不推断'),couponIssued:coverage(couponRecords.filter(a=>a.issuedAt).length,couponRecords.length,'issuedAt'),membershipExpiry:coverage(members.filter(m=>m.expiry).length,members.length,'档案 expiry；现有模型每档案共用有效期'),redemptionMember:coverage(usageRecords.filter(r=>r.memberId).length,usageRecords.length,'仅明确档案 ID'),registrationChannel:coverage(members.filter(m=>m.registrationChannel).length,members.length,'registrationChannel')};
 const flows={registrations:current.registrations,firstMembers:null,renewals:null,consumers:current.consumers,orders:current.orders,paidAmount:current.paidAmount,refundAmount:current.refundAmount,redemptionEvents:usage.events,redemptionMembers:usage.members,activityReservations:activities.reservations,activityAccounts:activities.accounts,activityPlaces:activities.places,activityCheckins:activities.checkins};
 const records={members,cards:cardRecords,coupons:couponRecords,orders:orderRecords,redemptions:redemptionRecords,usage:usageEvents,activities:activityRecords,wallet:walletRecords};
 // 返回完整拷贝，调用者筛选或排序结果不会改动共享的原型数据。
 return copy({project,start,end,today,now,period:p,stock,flows,families,cards,tags,coupons,reminders,commerce,usage,activities,wallet,coverage:cov,records,charts:{weekly,spend:weekly,priceSources,usage:usageChart}});
}
A.v54OverviewModel={snapshot,date};
})();
