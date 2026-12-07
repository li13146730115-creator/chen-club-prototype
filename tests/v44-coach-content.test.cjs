const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),load=require('./helpers/load.cjs');
const scripts=['v44-richtext.js','v25-coach-editor.js'];
const setup=options=>{const ctx=load([],{...options,skipScripts:scripts});for(const file of scripts)if(fs.existsSync(__dirname+'/../'+file))require('node:vm').runInContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),ctx.scope,{filename:file});return ctx;};
function fields(A,extra={}){const c=A.v21Coaches.rows()[0];return {id:c.id,name:c.name,categoryId:c.categoryId,baseServices:[c.baseService],price:'520',duration:'60',image:c.photo,specialties:c.specialties,status:c.status,introductionHtml:'<h2>力量进阶</h2><p><strong>课程正文</strong></p>',scheduleHtml:'<p>每周训练安排，请在商品中选择预约日期。</p>',...extra};}

test('关联课程以点击复选框多选，保存本店多个服务并保留首项兼容字段',()=>{
 const {A,go}=setup(),X=A.v21Coaches,c=X.rows()[0],ids=X.baseServices().slice(0,2).map(x=>x.id);assert.equal(ids.length,2);
 const html=go('M27?id='+c.id);assert.match(html,/type="checkbox"[^>]*name="baseServices"/);assert.doesNotMatch(html,/select[^>]*multiple|按住.*Ctrl/);
 const saved=X.save(fields(A,{baseServices:ids}));assert.deepEqual(Array.from(saved.baseServices),Array.from(ids));assert.equal(saved.baseService,ids[0]);
 assert.throws(()=>X.save(fields(A,{baseServices:[ids[0],'foreign-service']})),/关联课程|本店/);
 const legacy=X.save({...fields(A),baseServices:undefined,baseService:ids[1]});assert.deepEqual(Array.from(legacy.baseServices),[ids[1]]);
});

test('富文本替代旧正文，保留格式图片，清理危险标签事件和协议并重载',()=>{
 const storage={},ctx=setup({storage}),{A,go}=ctx,c=A.v21Coaches.rows()[0];assert.ok(A.v44RichText,'应提供富文本安全处理器');
 const rich='<h2>新课程正文</h2><p style="text-align:center;color:#345678" onclick="evil()"><strong>动作质量</strong></p><ul><li>热身</li></ul><img src="assets/home-coach.jpg" onerror="evil()"><img src="data:image/png;base64,aW1hZ2U="><script>evil()</script><iframe src="https://bad.example"></iframe><a href="jav&#x61;script:evil()">危险链接</a><img src="data:image/svg+xml;base64,PHN2Zz4=">';
 A.forms['v21-coach-save'](fields(A,{introductionHtml:rich,scheduleHtml:'<h3>每周安排</h3><p>周三 · 课程专场</p>'}));
 const html=go('U26?id='+c.id);assert.match(html,/<h2>新课程正文<\/h2>/);assert.match(html,/<strong>动作质量<\/strong>/);assert.match(html,/<ul><li>热身/);assert.match(html,/周三 · 课程专场/);assert.match(html,/src="data:image\/png/);assert.doesNotMatch(html,/onclick|onerror|<script|<iframe|javascript:|svg\+xml|训练沟通与动作观察/);
 const next=setup({storage});assert.match(next.go('M27?id='+c.id),/新课程正文/);assert.match(next.go('U26?id='+c.id),/周三 · 课程专场/);
});

test('旧介绍流程人群须知完整迁移为正文，旧排期保留但不再提供编辑页签',()=>{
 const {A,go}=setup(),c=A.v21Coaches.rows()[0];delete c.introductionHtml;delete c.scheduleHtml;c.introduction='旧目标';c.coursePlan='旧热身|旧训练';c.audience='旧人群';c.trainingNotes='旧须知';
 const html=go('M27?id='+c.id);for(const text of ['旧目标','旧热身','旧训练','旧人群','旧须知'])assert.ok(html.includes(text),text);assert.doesNotMatch(html,/name="scheduleHtml"/);assert.match(html,/预约日期与时段在商品中维护/);
});

test('保存内容保留商品真实日期时段、服务标识与已生成订单，报价仍按真实排期和教练占用',()=>{
 const {A}=setup(),X=A.v21Coaches,c=X.rows()[0];X.ensureService(c);const id=c.serviceId,cfg=A.S.v02.v03.merchantServices[id],date=A.v07.iso();cfg.dateList=[date];cfg.slotList=['10:30'];
 const req={kind:'booking',identity:'na',name:'林女士',lines:[{item:id,qty:1,date,time:'10:30',resource:id+'-1',people:1}]};
 assert.doesNotThrow(()=>A.v07.quote(req));const group=A.v07.submit(req),order=A.S.orders.find(o=>o.id===group.orderIds[0]);
 X.save(fields(A));assert.equal(c.serviceId,id);assert.deepEqual(Array.from(cfg.dateList),[date]);assert.deepEqual(Array.from(cfg.slotList),['10:30']);assert.equal(order.personnel,c.id);
 assert.throws(()=>A.v07.submit({...req,lines:[{...req.lines[0],resource:id+'-2'}]}),/占用/);assert.throws(()=>A.v07.quote({...req,lines:[{...req.lines[0],time:'09:00'}]}),/时段/);
});

test('过期排期只改内容仍可保存，不能重新上线或预约；排期配置链接可打开商品编辑',()=>{
 const {A,go}=setup(),X=A.v21Coaches,c=X.rows()[0];X.ensureService(c);const cfg=A.S.v02.v03.merchantServices[c.serviceId];cfg.dateList=['2000-01-01'];cfg.slotList=['09:00'];c.dateStart='2000-01-01';c.dateEnd='2000-01-01';
 assert.doesNotThrow(()=>X.save(fields(A)));assert.equal(X.available(c),false);assert.deepEqual(Array.from(cfg.dateList),['2000-01-01']);
 c.status='已下线';assert.throws(()=>A.actions['v21-coach-toggle']({id:c.id}),/日期|排期|商品/);assert.throws(()=>X.save(fields(A,{status:'已上线'})),/日期|排期|商品/);assert.throws(()=>A.actions['v21-coach-book']({id:c.id}),/预约/);
 assert.match(go('M27?id='+c.id),new RegExp('#/M09\\?id='+c.serviceId));assert.match(go('M09?id='+c.serviceId),/data-form="(?:v03-service-save|xmind-service-save)"/);
});

test('旧人员保存入口更新初始富文本且不会展示过时正文',()=>{
 const {A,go}=setup(),c=A.v21Coaches.rows()[0];A.v21Coaches.save(fields(A,{introductionHtml:'<p>之前正文</p>'}));
 A.forms['staff-save']({id:c.id,name:c.name,role:'健身教练',service:c.baseService,status:'启用',hours:'09:00—18:00',introduction:'人员入口更新的介绍',coursePlan:'新热身|新训练',audience:'新人群',trainingNotes:'新须知'});
 const html=go('U26?id='+c.id);assert.match(html,/人员入口更新的介绍/);assert.match(html,/新热身/);assert.doesNotMatch(html,/之前正文/);
});

test('TinyMCE 中文、列表与图片资源本地齐全，挂载时注册安全上传并在重绘前销毁',()=>{
 const ctx=setup(),{A,scope}=ctx;assert.ok(A.v44RichText);for(const f of ['tinymce.min.js','langs/zh_CN.js','skins/lightgray/skin.min.css'])assert.ok(fs.existsSync(path.join(__dirname,'../assets/tinymce',f)),f);
 const bundle=fs.readFileSync(path.join(__dirname,'../assets/tinymce/tinymce.min.js'),'utf8');for(const name of ['modern','lists','image','link','paste','textcolor'])assert.match(bundle,new RegExp('add\\("'+name+'"'));
 let config,removed=0;const field={id:'rich-one',value:'<p>草稿</p>',closest:()=>null};scope.document.querySelectorAll=()=>[field];scope.tinymce={editors:[],get:()=>null,init:opts=>config=opts};A.v44RichText.mount();assert.equal(config.language,'zh_CN');assert.match(config.plugins,/lists/);assert.match(config.toolbar,/image/);assert.equal(typeof config.file_picker_callback,'function');
 scope.tinymce.editors=[{getElement:()=>field,getContent:()=>'<p><strong>未保存草稿</strong></p>',remove:()=>removed++}];A.v44RichText.capture();assert.match(field.value,/未保存草稿/);A.v44RichText.destroy();assert.equal(removed,1);
});

test('安全处理器拒绝混淆协议与危险样式，允许文字格式和栅格图图片地址',()=>{
 const {A}=setup(),R=A.v44RichText;assert.ok(R);const cleaned=R.sanitize('<p style="color:red;background-image:url(javascript:x);text-align:right" onmouseover=x><em>说明</em><a href="java&#10;script:x">链接</a><img src="//evil.example/x.png"><svg><a onload=x></a></svg><img src="https://images.example/x.jpg"></p>');
 assert.match(cleaned,/<em>说明<\/em>/);assert.match(cleaned,/color:red/);assert.match(cleaned,/text-align:right/);assert.match(cleaned,/https:\/\/images.example/);assert.doesNotMatch(cleaned,/onmouseover|javascript|java&#10;script|background-image|<svg|src="\/\//);
 assert.equal(R.safeImage('data:image/svg+xml;base64,PHN2Zz4='),false);assert.equal(R.safeImage('data:image/png;base64,aW1hZ2U='),true);assert.equal(R.safeImage('assets/../evil.png'),false);
});

test('富文本图片上传使用本地文件，拒绝非栅格与超限文件，读取完成前阻止保存',()=>{
 const {A,scope}=setup(),R=A.v44RichText,readers=[];assert.ok(R);scope.FileReader=class{constructor(){readers.push(this);}readAsDataURL(){}};let result='',error='';
 for(const file of [{type:'image/svg+xml',size:1},{type:'image/png',size:2*1024*1024+1}])R.upload(file,value=>result=value,message=>error=message);
 assert.equal(readers.length,0);assert.equal(result,'');assert.match(error,/2 MB|JPG/);
 R.upload({type:'image/png',size:100},value=>result=value,message=>error=message);assert.equal(R.isPending(),true);assert.throws(()=>A.forms['v21-coach-save'](fields(A)),/正在读取/);
 readers[0].result='data:image/png;base64,aW1hZ2U=';readers[0].onload();assert.equal(R.isPending(),false);assert.equal(result,'data:image/png;base64,aW1hZ2U=');
 R.upload({type:'image/jpeg',size:100},value=>result=value,message=>error=message);readers[1].onerror();assert.equal(R.isPending(),false);assert.match(error,/失败/);
});

test('提交和页签切换读取课程复选框及正文，历史排期不再显示为可编辑字段',()=>{
 const {A,scope,go}=setup(),c=A.v21Coaches.rows()[0],ids=Array.from(A.v21Coaches.baseServices().slice(0,2),s=>s.id);go('M27?id='+c.id);
 const values=fields(A,{introductionHtml:'<h2>课程未保存草稿</h2>',scheduleHtml:'<p>排期未保存草稿</p>'}),form={tagName:'FORM'};let captureCalls=0;
 A.v44RichText.capture=()=>captureCalls++;scope.FormData=class{constructor(){return Object.assign(Object.entries({...values,baseServices:ids.at(-1)}),{getAll:key=>key==='baseServices'?ids:[]});}};scope.document.querySelector=q=>q==='[data-form="v21-coach-save"]'?form:null;
 A.actions['v25-coach-tab']({tab:'detail'});assert.equal(A.v25CoachEditor.tab(),'detail');assert.ok(captureCalls>0);assert.deepEqual(Array.from(A.v25CoachEditor.draft().baseServices),ids);assert.match(A.views.M27(),/课程未保存草稿/);assert.doesNotMatch(A.views.M27(),/name="scheduleHtml"/);
 A.forms['v21-coach-save']({...values,introductionHtml:'序列化前的旧值'},form);assert.deepEqual(Array.from(c.baseServices),ids);assert.match(c.introductionHtml,/课程未保存草稿/);assert.match(c.scheduleHtml,/排期未保存草稿/);
});

test('空商品日期时段不会回落到旧排期，保存和预约都不会重新开放',()=>{
 const {A}=setup(),X=A.v21Coaches,c=X.rows()[0];X.ensureService(c);const cfg=A.S.v02.v03.merchantServices[c.serviceId];cfg.dateList=[];cfg.slotList=[];X.save(fields(A));X.ensureService(c);
 assert.deepEqual(Array.from(cfg.dateList),[]);assert.deepEqual(Array.from(cfg.slotList),[]);assert.equal(X.available(c),false);assert.throws(()=>A.actions['v21-coach-book']({id:c.id}),/预约/);
});

test('人员入口保留排班资质并链接统一内容编辑，不再显示过时的多个纯文本正文',()=>{
 const {A}=setup(),c=A.v21Coaches.rows()[0];A.v21Coaches.save(fields(A));let html='';A.modal=(title,body)=>html=body;A.actions['staff-edit']({id:c.id});
 for(const name of ['hours','role','qualification','photo','specialties'])assert.ok(html.includes('name="'+name+'"'),name);
 assert.match(html,/课程资料（含价格、类别）/);assert.match(html,new RegExp('#/M27\\?id='+c.id));assert.doesNotMatch(html,/name="(?:introduction|coursePlan|audience|trainingNotes)"/);
});

test('图片插件插入事务保留临时图片标识，能找到图片并完成加载回调',()=>{
 const {A,scope}=setup(),events={};let config;const field={id:'rich-image',value:'<p>正文</p>',closest:()=>null};scope.document.querySelectorAll=()=>[field];scope.tinymce={editors:[],get:()=>null,init:options=>config=options};A.v44RichText.mount();
 config.setup({on:(names,callback)=>{for(const name of names.split(' '))events[name]=callback;},getContent:()=>''});
 const insertion={content:'<img id="__mcenew" src="data:image/png;base64,aW1hZ2U=" data-mce-src="data:image/png;base64,aW1hZ2U=">',selection:true};events.BeforeSetContent?.(insertion);
 const image=/id="__mcenew"/.test(insertion.content)?{}:null;
 assert.doesNotThrow(()=>{image.onload=()=>{};},'TinyMCE image插件需要在setContent后通过__mcenew查到临时图片');assert.match(insertion.content,/data-mce-src=/);
 assert.match(config.valid_elements,/(?:@|img)\[[^\]]*\bid\b/,'编辑器schema必须允许内部临时id');
});

test('粘贴仍在进入编辑器前清理，编辑事务标识仅在草稿与持久化边界剥离',()=>{
 const {A,scope,go}=setup(),events={};let config;const field={id:'rich-paste',value:'<p>正文</p>',closest:()=>null},internal='<p><strong>正文</strong><img id="__mcenew" data-mce-src="assets/home-coach.jpg" src="assets/home-coach.jpg"></p>';
 scope.document.querySelectorAll=()=>[field];scope.tinymce={editors:[],get:()=>null,init:options=>config=options};A.v44RichText.mount();
 const editor={getElement:()=>field,getContent:()=>internal,on:(names,callback)=>{for(const name of names.split(' '))events[name]=callback;}};config.setup(editor);scope.tinymce.editors=[editor];
 assert.equal(typeof config.paste_preprocess,'function');const paste={content:'<p onclick="evil()">粘贴正文<script>evil()</script><img src="javascript:evil()"><img id="external-id" src="assets/home-coach.jpg"></p>'};config.paste_preprocess({},paste);assert.match(paste.content,/粘贴正文/);assert.doesNotMatch(paste.content,/onclick|<script|javascript:|external-id/);
 events.change();assert.match(field.value,/<strong>正文<\/strong>/);assert.doesNotMatch(field.value,/__mcenew|data-mce-/);assert.match(editor.getContent(),/__mcenew/,'同步textarea不能改写编辑器正在使用的DOM');
 const c=A.v21Coaches.rows()[0];A.forms['v21-coach-save'](fields(A,{introductionHtml:internal}));assert.doesNotMatch(c.introductionHtml,/__mcenew|data-mce-/);assert.doesNotMatch(go('U26?id='+c.id),/__mcenew|data-mce-src/);
});

test('商品实际配置120分钟后，私教正文保存与预约入口保留全部预约参数，订单仍按120分钟占用',()=>{
 const {A}=setup(),X=A.v21Coaches,c=X.rows()[0];X.ensureService(c);const id=c.serviceId,date=A.v07.iso();
 A.forms['v03-service-save']({id,name:'商品预约120分钟',type:'私教服务',category:'运动健康',settlement:'运动服务分账',basePrice:'520',duration:'120',attendeeMode:'show',usageRules:'商品独立预约规则',bookingMode:'shared',capacity:'3',showBookingCount:'yes',['date-'+date]:'yes','slot-09:00':'yes','slot-11:00':'yes'});
 const cfg=A.S.v02.v03.merchantServices[id],resource=A.S.configs['res-'+id];assert.equal(A.offer(A.v07.service(id)).duration,120);const booking={v13Duration:cfg.v13Duration,capacity:cfg.capacity,bookingMode:cfg.bookingMode,attendeeMode:cfg.attendeeMode,showBookingCount:cfg.showBookingCount,usageRules:cfg.usageRules};
 X.save(fields(A,{duration:'60'}));A.actions['v21-coach-book']({id:c.id});assert.equal(c.serviceId,id);assert.equal(c.duration,60);for(const [key,value]of Object.entries(booking))assert.equal(cfg[key],value,key);assert.equal(resource.capacity,3);assert.equal(A.S.configs['res-'+id].capacity,3);assert.equal(A.offer(A.v07.service(id)).duration,120);
 cfg.slotList=['10:30','11:30'];const req={kind:'booking',identity:'na',name:'120分钟预约',lines:[{item:id,qty:1,date,time:'10:30',resource:id+'-1',people:1}]},group=A.v07.submit(req),order=A.S.orders.find(o=>o.id===group.orderIds[0]);assert.equal(order.duration,120);assert.equal(order.personnel,c.id);assert.throws(()=>A.v07.submit({...req,lines:[{...req.lines[0],time:'11:30',resource:id+'-2'}]}),/占用/);
});

test('M26显示商品真实日期时段，文案明确资料维护与商品预约配置',()=>{
 const {A,go}=setup(),X=A.v21Coaches,c=X.rows()[0];X.ensureService(c);c.dateStart='2001-01-01';c.dateEnd='2001-01-02';c.slots=['09:00','11:00'];const cfg=A.S.v02.v03.merchantServices[c.serviceId],date=A.v07.iso();cfg.dateList=[date];cfg.slotList=['10:30'];
 const html=go('M26'),row=html.match(new RegExp('<tr>(?:(?!<tr>)[\\s\\S])*?data-id="'+c.id+'"(?:(?!</tr>)[\\s\\S])*?</tr>'))?.[0];assert.ok(row);assert.ok(row.includes(date));assert.match(row,/10:30/);assert.doesNotMatch(row,/2001-01-01|09:00|11:00/);assert.match(html,/关联课程与详情内容/);assert.doesNotMatch(html,/维护本店私教、价格及开放排期/);
 const messages=[];A.toast=text=>messages.push(text);A.forms['v21-coach-save'](fields(A));assert.ok(messages.includes('私教资料已保存'));assert.ok(!messages.some(x=>x.includes('排期已保存')));
});

test('取消教练关联移除受管课程并同步岗位，保留无关岗位服务和专属服务',()=>{
 const {A}=setup(),X=A.v21Coaches,c=X.rows()[0],staff=A.S.staff.find(p=>p.id===c.id);staff.services.push('BJX14');
 X.save(fields(A,{baseServices:['BJX02','BJX04']}));const id=c.serviceId;assert.equal(staff.role,'游泳教练');assert.ok(staff.services.includes('BJX02'));assert.ok(staff.services.includes('BJX14'));
 X.save(fields(A,{baseServices:['BJX04']}));assert.equal(c.serviceId,id);assert.equal(staff.role,'健身教练');assert.ok(!staff.services.includes('BJX02'));assert.ok(staff.services.includes('BJX04'));assert.ok(staff.services.includes('BJX14'));assert.ok(staff.services.includes(id));
 A.forms['staff-save']({id:c.id,name:c.name,role:'健身教练',service:'BJX04',status:'停用',hours:'10:00—19:00'});assert.equal(staff.status,'停用');assert.ok(staff.services.includes('BJX14'),'旧人员入口不能丢失无关岗位服务');assert.ok(staff.services.includes(id));assert.ok(!staff.services.includes('BJX02'));
});

test('存储quota失败保留富文本草稿与当前页，回滚已有教练商品人员对象且无成功提示',()=>{
 const storage={},ctx=setup({storage}),{A,scope,go}=ctx,X=A.v21Coaches,c=X.rows()[0];X.ensureService(c);const cfg=A.S.v02.v03.merchantServices[c.serviceId],staff=A.S.staff.find(p=>p.id===c.id),service=A.v07.service(c.serviceId),previous={coach:JSON.stringify(c),cfg:JSON.stringify(cfg),staff:JSON.stringify(staff),service:JSON.stringify(service)},stored=JSON.stringify(storage),messages=[];go('M27?id='+c.id);A.actions['v25-coach-tab']({tab:'detail'});A.toast=message=>messages.push(message);scope.localStorage.setItem=()=>{throw Error('QuotaExceededError');};
 const draft=fields(A,{name:'存储失败的草稿',introductionHtml:'<p>未保存图片草稿</p><img src="data:image/png;base64,aW1hZ2U=">',baseServices:['BJX02']});
 assert.throws(()=>A.forms['v21-coach-save'](draft),/本地保存失败|存储空间/);assert.equal(scope.location.hash,'#/M27?id='+c.id);assert.equal(A.v25CoachEditor.tab(),'detail');assert.equal(A.v25CoachEditor.draft().name,draft.name);assert.match(A.views.M27(),/未保存图片草稿/);assert.ok(!messages.some(x=>/已保存/.test(x)));
 assert.equal(X.read(c.id),c);assert.equal(A.S.v02.v03.merchantServices[c.serviceId],cfg);assert.equal(A.S.staff.find(p=>p.id===c.id),staff);assert.equal(A.v07.service(c.serviceId),service);assert.equal(JSON.stringify(c),previous.coach);assert.equal(JSON.stringify(cfg),previous.cfg);assert.equal(JSON.stringify(staff),previous.staff);assert.equal(JSON.stringify(service),previous.service);assert.equal(JSON.stringify(storage),stored);
});

test('新增私教存储失败不留下半成品服务与人员，重试成功才提示已保存',()=>{
 const {A,scope,go}=setup(),X=A.v21Coaches,before={coaches:X.rows().length,services:A.services.length,staff:A.S.staff.length,stored:A.S.v13MerchantServices.length,configs:Object.keys(A.S.v02.v03.merchantServices).length},messages=[],save=A.save;go('M27');A.save=()=>false;A.toast=message=>messages.push(message);const draft=fields(A,{id:'',name:'待重试新教练',status:'草稿'});
 assert.throws(()=>A.forms['v21-coach-save'](draft),/本地保存失败|存储空间/);assert.equal(scope.location.hash,'#/M27');assert.equal(X.rows().length,before.coaches);assert.equal(A.services.length,before.services);assert.equal(A.S.staff.length,before.staff);assert.equal(A.S.v13MerchantServices.length,before.stored);assert.equal(Object.keys(A.S.v02.v03.merchantServices).length,before.configs);assert.equal(A.v25CoachEditor.draft().name,draft.name);assert.equal(messages.length,0);
 A.save=save;A.forms['v21-coach-save'](draft);assert.equal(scope.location.hash,'#/M26');assert.equal(X.rows().length,before.coaches+1);assert.deepEqual(messages,['私教资料已保存']);
});
