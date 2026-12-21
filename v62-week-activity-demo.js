/* 2026-12-21当周的显式活动示例；固定日期、独立ID，不覆盖运营修改或历史报名。 */
(()=>{'use strict';
const A=Club,P=A.v57Products,V=A.v61Activities,WEEK='2026-12-21';
const events=[
 {key:'winter-tea',name:'冬日茶叙 · 邻里暖心局',day:'2026-12-22',times:[['10:00','11:30',18],['14:00','15:30',18]],audience:'all',companions:2,image:'assets/home-tea.jpg',address:'二层雅集茶室',intro:'围坐茶席，和邻里聊聊冬日生活，可携两位亲友同行。',detail:'品饮两款冬日热茶，交流日常趣事。每场提供茶席与基础茶点，欢迎独自或携亲友参加。'},
 {key:'yoga-intro',name:'舒展晨光 · 瑜伽体验课',day:'2026-12-23',times:[['09:30','10:30',12]],audience:'nonmembers',companions:0,image:'assets/brand-reference/yoga.jpg',address:'三层瑜伽教室',intro:'面向非会员的轻量体验课，跟随教练完成舒展与呼吸练习。',detail:'适合初次体验会所的成人。请穿舒适运动服，提前10分钟到场；本场免费，仅限报名本人。'},
 {key:'craft-workshop',name:'手作时光 · 冬日香氛工坊',day:'2026-12-24',times:[['14:00','15:30',16],['16:00','17:30',16]],audience:'all',price:58,nonmember:88,companions:0,image:'assets/brand-reference/lounge.jpg',address:'二层多功能活动室',intro:'挑选喜欢的香气，制作一份属于自己的冬日香氛。费用含材料。',detail:'由指导老师介绍香氛搭配，完成一份手作作品。每个场次独立报名，费用包含基础材料与工具使用。收费活动仅限本人参加。'},
 {key:'music-evening',name:'暖冬乐聚 · 午后音乐沙龙',day:'2026-12-25',times:[['15:00','16:30',24]],audience:'all',companions:1,image:'assets/brand-reference/lounge.jpg',address:'二层行政酒廊',intro:'听几首喜欢的旋律，分享一段音乐故事，可携一位亲友。',detail:'会所准备轻音乐欣赏与交流环节，无需音乐基础。活动免费，携带人员与报名本人共同占用场次名额。'},
 {key:'weekend-reading',name:'周末共读 · 会员书友会',day:'2026-12-26',times:[['10:00','12:00',20]],audience:'members',companions:2,image:'assets/home-tea.jpg',address:'二层雅集茶室',intro:'带一本最近在读的书，与会员书友交换阅读感受，可携两位亲友。',detail:'会员专属的周末阅读交流，活动包含自由阅读、书目分享与茶歇。本人持有效会员卡报名，携带人员免费并占用名额。'},
 {key:'sunday-floral',name:'花间相聚 · 会员花艺雅集',day:'2026-12-27',times:[['14:00','16:00',16]],audience:'members',price:98,companions:0,image:'assets/home-dining.jpg',address:'二层多功能活动室',intro:'用冬日花材完成一份桌面作品，会员卡类型享对应价格，费用含花材。',detail:'老师带领完成配色与造型练习，费用包含当场花材及花器使用。请提前10分钟到场，收费活动不可携带人员。'}
];
function ensure(now=Date.now()){
 if(A.S.project!=='bj')return [];
 const existing=P.all(),added=[],plans=P.plans(),category=V.categories().find(c=>/综合/.test(c.name))||V.categories()[0];
 for(const data of events){
  const id='WEEK-ACT-bj-20261221-'+data.key,found=existing.find(p=>p.id===id);
  if(found){added.push(found);continue;}
  const slots=data.times.map(([start,end,capacity],i)=>({id:'session-'+(i+1),start:data.day+'T'+start,end:data.day+'T'+end,capacity})),bookingEnd=P.local(P.stamp(slots[0].start)-30*60000),paid=!!data.price;
  if(now>=P.stamp(bookingEnd)||paid&&(!category||!plans.length))continue;
  const cardPrices=Object.fromEntries(plans.map((p,i)=>[p.id,data.price?data.price+(i?10:0):0])),stock=slots.reduce((n,s)=>n+s.capacity,0),price=String(data.price||0);
  const p={id,project:'bj',v07Catalog:true,v62WeekDemo:WEEK,name:data.name,menuCategory:'会所活动',image:data.image,images:[],intro:data.intro,detail:'<p>'+data.detail+'</p>',status:'已上架',product_type:'activity',visibility:'all',visibleCardIds:[],validityMode:'permanent',fulfilment:'store',passService:'',unitName:'人',price,stock,scenes:['tea','lounge'],skus:[{id:'standard',label:'活动名额',price,stock,image:data.image}],activity:{memberActivity:true,rulesVersion:62,audience:data.audience,cardPrices,nonMemberPrice:data.nonmember??0,allowCompanions:data.companions>0,maxCompanions:data.companions,feeEnabled:paid,splitCategory:paid?category.id:'',memberScope:'all',showRemaining:true,phone:'',maxPeople:1+data.companions,redemptionMinutes:0,bookingStart:'2026-12-21T00:00',bookingEnd,start:slots[0].start,end:slots.at(-1).end,address:'北京宸园 · '+data.address,notice:paid?'请按所选场次准时到场。费用包含活动材料，仅限报名本人参加，不可携带人员。':data.companions?'请按所选场次准时到场。每位报名人最多携带'+data.companions+'人，携带人员免费，并与本人共同占用名额。':'请提前10分钟到场。本活动免费，仅限报名本人参加。',sessions:slots}};
  Object.assign(p,P.validateFields(p));existing.push(p);A.S.bindings[p.id]=p.activity.splitCategory;added.push(p);
 }
 if(added.length)A.save();return added;
}
A.v62WeekActivities={ensure,week:WEEK};
})();
