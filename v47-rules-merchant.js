/* 4.47 页面审阅说明：仅登记商家后台及员工移动端的现有演示规则。 */
(()=>{'use strict';
const A=Club;A.v47RuleContent??={};
Object.assign(A.v47RuleContent,{
 M01:{summary:'按当前店铺维护供方及演示子商户信息，供后续分账分类选用。',sections:[
  {title:'店铺范围与展示',items:['列表仅展示当前项目的供方，子商户号在列表中脱敏展示。','供方可启用或停用；停用不修改已生成订单的供方快照和退款归属。']},
  {title:'新增与编辑',items:['子商户号只接受 DEMO 开头并跟随字母或数字的样例值，同一店铺内不可重复。','保存后关闭编辑弹层并刷新本店列表；配置分账比例须进入 M02，新增供方本身不会产生分账。']}
 ],evidence:[{file:'admin.js',symbol:'suppliers'},{file:'admin.js',symbol:'supplier-save'}],related:['M02','M03']},
 M02:{summary:'维护独立于前台展示分类的分账分类、供方比例及分账演示样单。',sections:[
  {title:'分类与供方条件',items:['分账分类按当前店铺筛选，商品通过独立关联字段选择分类。','编辑分类前须有本店已启用供方；同一分类可添加多个供方，不允许重复供方。']},
  {title:'比例与后续订单',items:['各供方比例必须大于 0，最多两位小数，合计为 100%；平台手续费默认 0。','保存比例只供后续订单使用，历史订单保留原快照；可按所选分类创建已支付的演示样单，再到 M03 查看回退。']}
 ],evidence:[{file:'admin.js',symbol:'categories'},{file:'admin.js',symbol:'category-save'},{file:'core.js',symbol:'validateShares'}],related:['M01','M03','M04']},
 M03:{summary:'查看本店已支付有金额订单的原始分账快照、状态及退款回退记录。',sections:[
  {title:'订单与金额展示',items:['仅列出当前店铺已支付且支付金额大于 0 的订单，展示原支付、累计退款、供方分配和平台金额。','支付成功、分账处理和结算到账分别展示；原型中的计算结果不代表真实渠道已经到账。']},
  {title:'退款与异常',items:['当前分账页提供查看详情与撤回分账的演示操作，不在此发起退款；退款从 M07 订单详情进入，按原交易剩余可退额度校验。','退款按原订单各供方剩余额度分配并处理分币尾差，保存累计退款和逐次回退记录；当前页面不重新读取新分类比例。']}
 ],evidence:[{file:'v03-adjustments.js',symbol:'function merchantSplit'},{file:'v02-adjustments.js',symbol:'v02-split-withdraw'},{file:'core.js',symbol:'refund'}],related:['M01','M02','M07']},
 M04:{summary:'查看本店预约服务，进入服务编辑、上下架、活动内容与服务页轮播维护。',sections:[
  {title:'服务列表',items:['仅读取当前项目的服务，展示服务类型、展示分类、结算分类及可预约日期和时段。','可按关键词和上架状态筛选；服务下架会影响前台可选列表，已有订单记录仍保留。']},
  {title:'配置入口与联动',items:['新增服务进入空白 M09 表单，编辑服务携带该服务参数；跨店服务不进入编辑表单。','会员价格在服务编辑中按会籍卡、成人或儿童身份及规格维护；活动图文进入 M22，服务顶部轮播进入 M12。']}
 ],evidence:[{file:'v03-adjustments.js',symbol:'merchantServices'},{file:'v13-merchant.js',symbol:'v03-service-edit'},{file:'v08-admin.js',symbol:'toolbar'}],related:['M09','M10','M12','M22']},
 M05:{summary:'管理本店实体商品的销售状态，并进入独立的多规格商品编辑页面。',sections:[
  {title:'商品范围',items:['商品按当前店铺读取，展示分类、销售价格、销售状态及编辑操作。','列表可按关键词和销售状态筛选；上下架改变会员端当前可售范围，订单继续保留原有商品快照。']},
  {title:'商品配置',items:['新增和编辑进入 M11，统一维护主图、轮播、详情、规格价格、库存及履约方式。','商品会员等级价在 M11 的规格区域维护；M15 历史价格入口已复用本商品管理，不再提供独立价格流程。']}
 ],evidence:[{file:'v07-admin.js',symbol:'productAdmin'},{file:'v09-admin.js',symbol:'v07-product-edit'},{file:'v13-merchant.js',symbol:'M15'}],related:['M11','M15','M25']},
 M06:{summary:'维护本店服务人员、岗位、排班说明及关联服务，并衔接私教课程资料。',sections:[
  {title:'人员与店铺',items:['列表按当前项目展示人员姓名、岗位、服务范围、资质资料状态和排班说明。','可按人员关键词与岗位筛选；编辑已有人员时校验其归属店铺，不能借用外店人员资料。']},
  {title:'保存与私教联动',items:['人员表单维护姓名、岗位、排班、关联服务与启停状态；主图上传使用单张图片预览，保存后写入资料。','已有私教人员的资料与 M26 共用；编辑旧人员资料会同步对应私教介绍和擅长方向，保留未关联本次课程的其他服务关系。']}
 ],evidence:[{file:'review.js',symbol:'merchantStaff'},{file:'v25-coach-editor.js',symbol:'staff-save'},{file:'v21-coaches.js',symbol:'staffSave'}],related:['M26','M27','M04']},
 M07:{summary:'统一查询本店预约和商品订单，查看履约、收款与售后处理信息。',sections:[
  {title:'筛选与订单范围',items:['列表读取当前店铺订单并排除旧版兼容样单；可按订单内容、会员信息、类型、来源、状态和下单日期查询。','开始日期晚于结束日期时拒绝查询；重置只清空本列表筛选条件。']},
  {title:'详情与后续操作',items:['详情展示原订单内容、支付、履约及退款记录；订单处于待支付且有关联付款单时可进入 M17 收款步骤。','配送订单通过发货与确认收货履约；到店订单可核销，售后退款在途时不得核销，已分账订单不支持在线退款。']}
 ],evidence:[{file:'v10-proxy.js',symbol:'orders'},{file:'v10-proxy.js',symbol:'v10-order-search'},{file:'v10-commerce-closure.js',symbol:'v10-admin-verify'}],related:['M16','M17','M03','S05']},
 M08:{summary:'查询本店反馈工单，并在详情抽屉中指派本店人员、记录处理结果和附件。',sections:[
  {title:'本店工单查询',items:['仅列出当前项目工单，支持编号或内容、状态、类型以及提交起止日期筛选。','查看或处理打开工单详情抽屉；工单编号不属于当前店铺时返回不存在状态。']},
  {title:'处理与结果',items:['处理状态只接受待指派、处理中或已完成，指派对象须为本店员工；标记已完成必须填写处理结果。','保存更新状态、指派人和更新时间，并追加回复及附件记录；后台保存后返回原工单列表。']}
 ],evidence:[{file:'v08-admin.js',symbol:'feedbackPages'},{file:'v08-admin.js',symbol:'v08-feedback-detail'},{file:'v07-business.js',symbol:'ticketUpdate'}],related:['S07','S12','A09']},
 M09:{summary:'新增或编辑本店预约服务，统一维护日期时段、人数规则、介绍及会员价。',sections:[
  {title:'服务与预约配置',items:['新增须填写服务名称；已有服务须属于当前店铺。选择服务类型、展示分类及结算分类，按日期和时段勾选排期。','人数方式只允许沿用类型规则、显示或隐藏，并须填写使用规则；自建服务价格须为非负金额、最多两位小数，时长为 1—480 分钟整数。']},
  {title:'会员价与前台内容',items:['会员价按本店会籍卡、成人或儿童身份及有效规格保存；填 0 表示免费，留空沿用客户身份价。','服务地址须为 200 字以内非空内容，供邀请函导航使用；封面、介绍与课程内容同步前台，真实预约仍校验资源和人员冲突。']}
 ],evidence:[{file:'v13-merchant.js',symbol:'saveService'},{file:'v13-merchant.js',symbol:'priceRows'},{file:'v14-experience.js',symbol:'venueAddress'}],related:['M04','M10','M27','U07']},
 M10:{summary:'配置服务类型默认的人数录入方式，供会员与员工代客预约共用。',sections:[
  {title:'配置对象',items:['按当前项目保存场地使用、课程服务、私教服务、康养服务及私教课的人数规则。','每个类型可选择显示人数填写，或隐藏人数并按单人使用。']},
  {title:'读取条件与结果',items:['仅服务自身选择“按服务类型默认规则”时读取此处配置；服务单独选择显示或隐藏时使用自身配置。','保存后会员预约和商家代客预约读取相同类型规则；本页不创建预约，也不修改已生成订单的人数快照。']}
 ],evidence:[{file:'v04-adjustments.js',symbol:'attendeeTypeAdmin'},{file:'v04-adjustments.js',symbol:'v04-attendee-types'}],related:['M04','M09','S03','U07']},
 M11:{summary:'以分组页签编辑本店实体商品、多规格库存、会员价格及商品详情。',sections:[
  {title:'基本信息与草稿',items:['基本信息、商品规格、商品详情和其他设置切换时保留当前草稿；须填写商品名称、店铺分类、主图和详情。','单位最多 10 字，关键字和简介各最多 100 字；主图、规格图及轮播支持 JPG、PNG、WebP、GIF，每张不超过 2 MB，轮播最多 10 张。']},
  {title:'规格、价格与次卡',items:['至少保留一个规格，规格名称不可重复；售价须大于 0，库存须为非负整数，同一商品不同规格独立计价。','会员价按本店会籍卡、身份和规格填写；如关联次卡，必须选择本店有效服务及规格，并设置正整数次数和有效天数。']},
  {title:'保存与异常',items:['保存写入商品、规格和会员价后返回 M05；实体商品可配置到店使用或支持快递配送。','校验失败保留草稿，并切换到规格、详情或其他设置对应区域展示错误；跨店商品不能作为当前编辑对象。']}
 ],evidence:[{file:'v22-product-editor.js',symbol:'view'},{file:'v22-product-editor.js',symbol:'v19-product-save'},{file:'v09-admin.js',symbol:'skus'},{file:'v13-merchant.js',symbol:'prepareProduct'}],related:['M05','M25','U33']},
 M12:{summary:'维护本店服务页顶部轮播的草稿、图片链接及已发布版本。',sections:[
  {title:'服务页装修范围',items:['服务页装修只保留一组轮播组件，轮播支持 1—5 张图片；各图片分别维护主标题、副标题和点击链接。','图片上传须符合支持的图片格式且不超过 2 MB；图片地址与链接经过校验，非法地址不能应用到组件。']},
  {title:'草稿与发布',items:['应用内容先更新当前店铺的服务页草稿；草稿预览不替换会员端已发布版本。','发布前至少保留一组可见轮播，校验图片和链接后复制为已发布配置；会员服务页读取已发布版本。']}
 ],evidence:[{file:'v11-decoration.js',symbol:'draft'},{file:'v11-decoration.js',symbol:'update'},{file:'v11-decoration.js',symbol:'v07-decor-publish'},{file:'v11-decoration.js',symbol:'serviceBanner'}],related:['M04','U05','A32']},
 M13:{summary:'管理本店自有优惠券，查看平台配发、历史优惠券及真实演示资产的领用统计。',sections:[
  {title:'来源、店铺与筛选',items:['只显示当前店铺优惠券，可切换全部、店铺自有、平台配发和历史优惠券，并按券名或适用范围查询。','发布状态默认排除归档；选择已归档时仅显示归档券。切换店铺后重置来源、关键词和状态筛选。','平台配发券仅可查看及查看领用记录；店铺自有券须由创建店铺维护，跨店与伪造维护操作均会拒绝。']},
  {title:'复制、发布与归档',items:['复制生成新的店铺券草稿，关闭领取开关，重置发行量、库存与会籍关联，不复制已领资产或领用记录。','发布或下架与开启或关闭分别控制发布状态和领取开关；归档会关闭后续领取和重发，并保留原券及历史资产。','归档券可只读查看或复制新券；已有用户领券仍按领取时的快照使用，不能将归档当作回收已领券。']},
  {title:'领用统计与失败处理',items:['已领取、未使用、已使用和已过期按已领资产张数计算；退款退券恢复未使用，剩余券到期后计入过期。','领用记录展示领取数量、使用时间、有效期及状态；维护操作保存失败会回滚内存、保持原页面并提示重试。']}
 ],evidence:[{file:'v46-shop-coupons.js',symbol:'list'},{file:'v46-shop-coupons.js',symbol:'assertTemplate'},{file:'v46-shop-coupons.js',symbol:'records'},{file:'v46-shop-coupons.js',symbol:'transaction'}],related:['M14','M28','U43','U20']},
 M14:{summary:'配置店铺优惠券的抵扣、领取资格、有效期、发行库存和适用范围。',sections:[
  {title:'券类型与领取',items:['新增店铺券默认用户领取、领取后 30 天有效、本店通用和普通用户资格；可改为本店会员资格。','本店会员资格须同时满足归属本店、会籍未到期及持有本店已发布会员卡，资格校验独立于会籍自动赠送的关联配置。','支持兑换券、代金券和折扣券；代金券面值须大于 0，折数须大于 0 且小于 10，使用门槛须为非负金额。']},
  {title:'发行、时间与范围校验',items:['发行可选限量或不限量；限量总库存为 1—999999 张整数，不能小于已发放量。领取后有效天数为 1—3650 天整数。','限制领取时间或固定使用有效期时，起止时间必须有效且结束晚于开始；适用范围可选本店通用、有效品类或本店商品服务及规格。','会籍自动赠送可关联本店会籍卡并为每卡设置 1—9999 张赠送量；保存草稿与保存发布分别写入相应状态。']},
  {title:'已领券与权限',items:['已有领取记录的店铺券锁定券类型、面值、门槛、领取方式和时间、资格、有效期、适用范围及重复领取条件；调整这些条件必须复制新券。','已有领取记录时仍可修改名称、封面、说明和发行库存，用户已领资产保持原快照；平台券及归档券展示只读详情。','全部输入校验后再保存模板、会籍关联及自动发放；本地保存失败回滚变更并保留编辑草稿，不跳转列表。']}
 ],evidence:[{file:'v44-coupon-editor.js',symbol:'save'},{file:'v46-shop-coupons.js',symbol:'shopMember'},{file:'v46-shop-coupons.js',symbol:'lockSnapshot'},{file:'v46-shop-coupons.js',symbol:'editor'}],related:['M13','M28','M30','U43']},
 M15:{summary:'旧商品会员价格入口，当前已复用本店商品管理页面。',sections:[
  {title:'兼容入口',items:['访问 M15 时实际呈现 M05 的商品列表，不再单独生成会员价格编辑表单。','列表仍按当前店铺展示商品与销售状态，沿用商品管理的筛选及编辑入口。']},
  {title:'价格维护位置',items:['商品会员价应进入 M11 的商品规格区域，按会籍卡、成人或儿童身份及规格填写。','预约服务会员价在 M09 维护；免费填写 0，留空表示沿用客户身份价，不能把空值解释为免费。']}
 ],evidence:[{file:'v13-merchant.js',symbol:'M15'},{file:'v13-merchant.js',symbol:'matrix'}],related:['M05','M11','M09']},
 M16:{summary:'查询本店代客订单记录，并从同一入口创建商品或预约代客订单。',sections:[
  {title:'代客记录查询',items:['在本店订单中仅保留识别为代客下单的记录，展示订单类型、内容、金额、状态、来源及操作人。','支持订单或商品关键词、会员信息、类型、来源、状态与日期筛选；开始日期不能晚于结束日期。']},
  {title:'创建与继续收款',items:['创建代客订单先选择商品点单或场地服务预约，再进入 M17 共用的六步流程。','详情读取已有订单；待支付记录可跳至 M17 的收款步骤继续处理，已支付记录不能重复付款。']}
 ],evidence:[{file:'v10-proxy.js',symbol:'orders'},{file:'v11-proxy.js',symbol:'v10-proxy-new'},{file:'v10-proxy.js',symbol:'v10-order-search'}],related:['M17','M07','M18']},
 M17:{summary:'按六步流程为本店客户创建商品或预约订单，并完成模拟扫码收款、线下确认或储值支付。',sections:[
  {title:'选择内容与客户',items:['流程依次为选择内容、核对清单、会员信息、卡券与确认、收款和完成；商品与预约分别结算，选择其中一种会清除另一种选择。','只允许选择本店服务或在售商品；预约一次选择一项服务及其场地、日期、规格和时段，商品按规格累计数量。','商品数量须为 0—99 整数且不超规格库存；选择会员后使用其身份价和可用卡券，购买次卡必须先选择会员。']},
  {title:'确认与支付',items:['提交前重算价格、卡券余额和资源占用；待支付单会占用选用卡券余额，避免同一余额重复下单。','在线支付立即弹出可再次打开的订单二维码，由工作人员确认模拟付款结果；线下支付须核对实收到账后确认。','符合本店钱包规则、整单商品分类适用且余额充足时可选储值全额支付；预约服务不支持钱包支付，零应付单自动完成权益抵扣。']},
  {title:'返回、状态与异常',items:['从未付款收款页返回修改会取消旧待支付单并恢复清单和草稿；付款成功进入本页完成步骤，不能重复扣款或扣券。','支付弹层确认前再次核对支付方式；订单已取消、已支付、库存不足、卡券不足或预约冲突时拒绝继续支付。']}
 ],evidence:[{file:'v11-proxy.js',symbol:'steps'},{file:'v10-proxy.js',symbol:'v08-payment-back'},{file:'v08-owner.js',symbol:'openPaymentQR'},{file:'v19-wallet-pay.js',symbol:'group'},{file:'v07-business.js',symbol:'submit'}],related:['M16','M18','M07','M24']},
 M18:{summary:'在商家代客结算中选择本次使用的适用卡券和使用张数，并返回原订单草稿。',sections:[
  {title:'卡券候选与选择',items:['候选来自当前结算会员、商品服务及本店范围，失效或不适用的卡券不能选入。','商品结算可多选不同卡券并调整本次用量；代金券和折扣券每单每券限用 1 张，其他用量不能超过可用余额。']},
  {title:'确认与返回',items:['确认选择写回卡券与使用数量，并按保存的返回路由及参数回到原订单确认步骤。','不使用卡券清空本次选择和数量；预约选券使用预约上下文，未准备订单或预约时不生成独立发券或扣券行为。']}
 ],evidence:[{file:'v11-proxy.js',symbol:'couponPage'},{file:'v11-proxy.js',symbol:'v11-coupon-qty'},{file:'v08-booking.js',symbol:'v08-coupon-done'}],related:['M17','M13','S15']},
 M19:{summary:'维护本店桌码与售卖菜单，并预览或下载绑定菜单的桌面二维码。',sections:[
  {title:'桌码与菜单列表',items:['桌码页展示当前店铺的桌位、点单场景、绑定菜单及状态；菜单页展示菜单所属商家分类、售卖项及状态。','新增或编辑菜单进入 M20，新增或配置桌码进入 M21；一个桌码绑定一个同场景菜单。']},
  {title:'预览与有效性',items:['查看桌码可预览会员扫码菜单并下载二维码；二维码尚未生成时提示稍后重试。','菜单内容、价格及上下架调整后原桌码继续使用；桌码或菜单停用、菜单移除和场景不一致时扫码页给出不可用提示。']}
 ],evidence:[{file:'v13-scan.js',symbol:'listing'},{file:'v13-scan.js',symbol:'v13-table-qr'},{file:'v13-scan-model.js',symbol:'resolve'}],related:['M20','M21','U11']},
 M20:{summary:'配置单个商家分类的售卖菜单、菜单内商品、展示类别与菜单价格。',sections:[
  {title:'菜单与商品边界',items:['须填写菜单名称、有效场景并至少勾选一个本店商品或服务；同一菜单只允许一个商家分类，商品不可重复。','更换商家分类会清空旧商品及展示分类选择；已绑定桌码的菜单不能修改场景，应另建菜单。']},
  {title:'展示、价格与保存',items:['菜单可维护 1—50 个展示类别，名称为 1—30 字且不可重复，排序须为数字，最多一个全部类别；展示分类不改变商品原始归属。','菜单价留空沿用商品规格价，填写时须为非负有效金额且最多两位小数；会员等级价优先。','商品及其展示类别须均启用才在扫码菜单可售，隐藏分类后结算也会复核；保存后返回 M19 菜单列表并沿用原桌码。']}
 ],evidence:[{file:'v13-scan-model.js',symbol:'saveMenu'},{file:'v14-scan.js',symbol:'categoriesFrom'},{file:'v14-scan.js',symbol:'fromForm'},{file:'v14-scan.js',symbol:'R.validate'}],related:['M19','M21','U11']},
 M21:{summary:'为本店桌位和点单场景配置固定桌码，并绑定同场景售卖菜单。',sections:[
  {title:'桌码创建校验',items:['桌位仅接受 1—16 位字母、数字、短横线或下划线，须绑定当前店铺同一场景的有效菜单。','同一店铺相同桌位与场景不可重复；同一桌位可因场景不同分别创建桌码。']},
  {title:'编辑与扫码结果',items:['已生成桌码后桌位和场景固定，只调整绑定菜单与启停状态；若改变桌位或场景须新建桌码。','保存后返回 M19；修改菜单内容或价格无需重新印码，停用桌码或菜单时会员扫码会被拒绝。']}
 ],evidence:[{file:'v13-scan.js',symbol:'tableEditor'},{file:'v13-scan-model.js',symbol:'saveTable'},{file:'v13-scan-model.js',symbol:'resolve'}],related:['M19','M20','U11']},
 M22:{summary:'管理本店活动图文、活动场地及月历排期，控制内容发布状态。',sections:[
  {title:'列表与编辑',items:['仅展示当前店铺活动，列出活动日期时段、关联服务及资源、地址、发布状态和预约开放状态。','新增活动或编辑已有活动进入 M23；活动内容与运营内容管理共用数据，价格和服务可约日期仍由 M09 维护。']},
  {title:'发布与会员端',items:['活动发布前复核日期、起止时段、服务资源和套餐时长；内容发布不等于已有可预约名额。','会员月历与详情读取已发布活动；预约还需检查服务开放日期、时段、价格和资源占用，下架后不继续作为公开活动展示。']}
 ],evidence:[{file:'v14-experience.js',symbol:'activityAdmin'},{file:'v14-experience.js',symbol:'validateEvent'},{file:'v14-experience.js',symbol:'bookable'}],related:['M23','M09','U37','U28']},
 M23:{summary:'编辑本店活动图文及关联服务、套餐、日期时段、场地和导航地址。',sections:[
  {title:'活动内容与边界',items:['仅能维护本会所内容，跨店或不存在的内容参数拒绝保存；发布状态仅接受草稿或已发布。','活动关联本店服务及其有效资源、套餐；地址须非空且不超过 200 字，服务变更后重新选择关联资源与套餐。']},
  {title:'时间与保存',items:['活动日期和起止时间须有效，结束晚于开始，且结束时间必须与所选服务套餐时长一致，不支持跨日场次。','保存后返回 M22；开放预约只是配置状态，会员实际预约时仍复核日期是否开放、场地是否可用及活动是否已经结束。']}
 ],evidence:[{file:'v14-experience.js',symbol:'validateEvent'},{file:'v14-experience.js',symbol:'eventTiming'},{file:'v14-experience.js',symbol:'v14-merchant-article-save'},{file:'v19-content.js',symbol:'uploadImage'}],related:['M22','M09','U28','U37']},
 M24:{summary:'按本店会员管理储值余额、线下储值登记、流水和钱包适用商品分类。',sections:[
  {title:'余额与交易范围',items:['账户余额和流水均按店铺与会员独立记账，可搜索本店会员，并按会员及储值、消费、退款类型筛选流水。','登记或规则表单携带原店铺参数；提交时店铺已经切换则拒绝，不能把款项记入另一家店铺。']},
  {title:'线下储值入账',items:['储值须先勾选已核实实际到账，选择本店会员和收款方式，填写大于 0 且最多两位小数的金额及收款凭据。','同一店铺的收款凭据不区分大小写查重；重复登记、无效金额或非本店会员会拒绝入账。']},
  {title:'支付规则',items:['启用钱包须至少选择一个本店在售商品分类，整单商品均属于所选分类且余额充足才可全额支付；预约服务不支持钱包。','关闭钱包保留已有余额与历史流水；钱包消费退款按原支付账户退回并生成退款流水，不重复退回。']}
 ],evidence:[{file:'v19-wallet-ui.js',symbol:'sameProject'},{file:'v19-wallet-ui.js',symbol:'v19-wallet-topup'},{file:'v19-wallet-model.js',symbol:'topUp'},{file:'v19-wallet-model.js',symbol:'eligible'},{file:'v19-wallet-model.js',symbol:'returnRefund'}],related:['M28','M17','U40','U41']},
 M25:{summary:'维护本店商品标签，并追踪商品、装修草稿和已发布推荐组件中的引用。',sections:[
  {title:'标签校验与范围',items:['仅可维护当前店铺标签，编辑与删除均复核标签归属，外店标签不可选入商品。','标签名称为 1—20 字，不能包含逗号、换行或控制字符，本店同名标签不允许重复创建。']},
  {title:'引用与删除',items:['重命名同步关联商品、商品编辑草稿及本店推荐组件的草稿和已发布标签引用。','标签仍被商品、草稿推荐或已发布推荐使用时禁止删除，需先解除对应关联；删除后不从旧商品分类自动恢复该标签。']}
 ],evidence:[{file:'v21-tags.js',symbol:'validName'},{file:'v21-tags.js',symbol:'renameReferences'},{file:'v21-tags.js',symbol:'deleteTag'}],related:['M05','M11','A10']},
 M26:{summary:'管理本店私教分类、课程资料及上下线状态，并查看商品配置的真实排期。',sections:[
  {title:'私教与分类',items:['列表按当前店铺展示私教，可按名称或特长、分类和上线状态筛选；新增及编辑进入 M27。','分类名称按本店维护；分类仍被私教或装修组件引用时不能删除，需先调整引用。']},
  {title:'上线与预约',items:['上线前须已配置课程价格，并有未过期的开放日期及预约时段；实际日期时段来自关联商品配置。','下线私教不能继续从详情发起预约；已有私教与生成服务及人员资料同步，预约按教练本人检查重复占用。']}
 ],evidence:[{file:'v21-coaches.js',symbol:'admin'},{file:'v21-coaches.js',symbol:'v21-category-delete'},{file:'v21-coaches.js',symbol:'v21-coach-toggle'},{file:'v21-coaches.js',symbol:'occupied'}],related:['M27','M06','M09','U25','U26']},
 M27:{summary:'通过基本信息、课程介绍和预约排期三个页签编辑本店私教，多选课程与擅长方向。',sections:[
  {title:'基本信息与多选',items:['名称须为 30 字以内非空内容，私教分类与至少一个关联课程必须属于本店；关联课程使用复选框，可同时勾选多个。','擅长方向使用普通复选框多选，可取消部分或全部选择；候选结合本店方向及旧资料保留值，外店方向不能提交。','课程价格为非负金额且最多两位小数，课程时长为 15—240 分钟整数；须上传单张 JPG、PNG 或 WebP 主图，不超过 2 MB。']},
  {title:'富文本与真实排期',items:['课程介绍与预约排期均为富文本展示内容，保存及会员详情展示前清理不安全标签与图片地址；课程介绍需有文字或有效图片。','预约排期页签中的文字和图片只用于教练详情说明，真实可约日期、时段与资源须进入 M09 商品配置；未配置有效排期不能新上线。']},
  {title:'草稿、保存与异常',items:['切换页签、上一步或下一步先采集所有课程和方向复选值及富文本草稿；离开编辑页丢弃未保存草稿，重新进入读取已保存资料。','图片读取中禁止切换或保存；校验失败保留草稿并定位相应页签，本地保存失败回滚教练、人员和商品配置，成功才返回 M26。']}
 ],evidence:[{file:'v25-coach-editor.js',symbol:'formValues'},{file:'v25-coach-editor.js',symbol:'courses'},{file:'v25-coach-editor.js',symbol:'specialties'},{file:'v21-coaches.js',symbol:'save'},{file:'v44-richtext.js',symbol:'sanitize'}],related:['M26','M09','M06','U26']},
 M28:{summary:'查看与管理归属本店的会员、会籍及权益卡包，办理本店绑定和手动推券。',sections:[
  {title:'会员与店铺边界',items:['列表按会员归属项目包含当前店铺筛选，支持姓名或手机号及会籍卡名称查询；创建来源只作审计说明，不决定绑定资格。','查看会员与卡包仅展示当前店铺可见权益；不存在或不归属本店的会员不可在本页操作。']},
  {title:'编辑、办卡与发券',items:['新增或编辑进入 M29；办理会籍只修改本店会员卡绑定，保留其他项目的会员卡和权益关系。','推送仅选择本店可发的已发布、开启且未归档券，校验资格、库存与数量；用户领取券或活动券无需强制关联会籍卡，会员资格券仍检查有效本店会籍。']}
 ],evidence:[{file:'v26-membership-scope.js',symbol:'memberRows'},{file:'v26-membership-scope.js',symbol:'assertMember'},{file:'v26-membership-scope.js',symbol:'v07-bind-save'},{file:'v46-shop-coupons.js',symbol:'v11-member-push'}],related:['M29','M30','M13','M24']},
 M29:{summary:'编辑本店会员基本资料、最多两位家庭成员及当前项目会籍和权益绑定。',sections:[
  {title:'资料与家庭成员',items:['须填写会员姓名、联系方式和会籍到期时间；家庭成员最多两位，填写后须选择有效成员类型与配偶或子女关系。','归属项目由平台统一维护；本店新增会员归属当前项目，编辑既有会员不得增删其他项目关系。']},
  {title:'会籍、权益与保存',items:['可绑定本项目已发布会员卡及其适用的权益券，权益须满足会员归属项目、资格和库存条件，不能伪造外店绑定。','商家保存保留外项目会员卡和手动权益关系，同步本店会籍权益及有效期；成功返回 M28，非本店会员参数显示不可编辑。']}
 ],evidence:[{file:'v26-membership-scope.js',symbol:'memberEditor'},{file:'v26-membership-scope.js',symbol:'v08-member-save'},{file:'v08-admin.js',symbol:'v08-member-save'},{file:'v11-membership.js',symbol:'pendingManual'}],related:['M28','M30','M13']},
 M30:{summary:'只读查看平台统一创建并分配给本店的会员卡及关联赠送权益。',sections:[
  {title:'平台分配与展示',items:['会员卡由平台统一创建与维护，店铺仅查看当前项目的卡种、归属、关联权益和发布状态。','查看打开详情抽屉，展示创建方、权益来源和每位会员的赠送数量；外店会员卡不能用本店详情入口查看。']},
  {title:'办卡与权益',items:['本页不提供新增或编辑会员卡按钮；为会员办理或变更本店卡种应进入 M28。','已发布会员卡按所关联券的领取方式、资格、库存及赠送数量发放适用权益，查看卡片本身不产生发券。']}
 ],evidence:[{file:'v26-membership-scope.js',symbol:'M30'},{file:'v26-membership-scope.js',symbol:'v20-plan-view'},{file:'v11-membership.js',symbol:'grantPlan'}],related:['M28','M29','M13','A29']},
 M31:{summary:'查看本店基础资料，并配置会员端“联系会所”的工作人员名片和企微码。',sections:[
  {title:'页签与精简表单',items:['基础信息页签只读展示店铺名称和编号；联系会所页签仅维护工作人员姓名、工作时间、手机号、企微码及添加企微提示。','已移除的页面引导语、介绍、扫码说明和展示标记不再提供编辑项；保存时保留这些字段原有展示内容。']},
  {title:'校验与上传',items:['姓名须为 1—20 字，添加企微提示为 1—30 字；手机号规范化后须为有效 11 位号码，结束时间须晚于开始时间。','企微码只接受单张 JPG、PNG 或 WebP，大小大于 0 且不超过 2 MB；图片读取中禁止切换页签和保存，旧店铺异步上传结果不得写入新店铺。']},
  {title:'生效与失败处理',items:['表单提交时复核店铺参数，保存成功同步当前店铺 U14；真实更换手机号或二维码后不沿用内置展示资料标记。','切换页签保留编辑草稿；本地保存失败恢复原配置并提示缩小二维码后重试，会员端继续读取原已保存配置。']}
 ],evidence:[{file:'v43-shop-settings.js',symbol:'view'},{file:'v43-shop-settings.js',symbol:'validate'},{file:'v43-shop-settings.js',symbol:'upload'},{file:'v43-shop-settings.js',symbol:'v43-contact-save'}],related:['U14','A37']},
 S01:{summary:'查看当前店铺待履约和今日核销指标，进入代客预约、现场核销和服务订单。',sections:[
  {title:'指标与快捷入口',items:['待履约预约指标读取本店已支付且待履约订单；今日待核销在此基础上按当天日期计算。','工作台有代客预约、现场核销、服务订单和工单四个快捷入口；底部仍保留工作台、代客预约、扫码点单、核销及订单五项。']},
  {title:'上下文与登录',items:['切换店铺后使用新店铺订单与服务，并清理此前代客选择、会员及结算上下文。','员工退出后页面呈现重新登录入口，登录恢复工作台。工单入口可见；会员查询、绑定与个人信息仍保留可访问的隐藏路由。']}
 ],evidence:[{file:'v19-content.js',symbol:'const staffHome'},{file:'v07-business.js',symbol:'syncShop'},{file:'v07-admin.js',symbol:'loginView'}],related:['S03','S05','S10','S11','S09']},
 S02:{summary:'查询归属本店的会员档案，并带入同一会员发起代客订单或权益绑定。',sections:[
  {title:'查询与信息',items:['按姓名、手机号或会员编号匹配当前店铺会员，显示联系方式、有效期及已绑定会籍。','会员按归属项目筛选；未匹配时无会员卡片，不能凭其他项目编号直接带入当前店铺。']},
  {title:'选择结果',items:['代客下单保存选中会员与身份，初始化代客草稿后进入 S03，后续结算继续使用同一会员。','绑定权益把该会员设为绑定对象后进入 S06；路由隐藏只影响目录展示，不改变其现有查询用途。']}
 ],evidence:[{file:'v07-admin.js',symbol:'S02'},{file:'v07-admin.js',symbol:'customer-select-member'},{file:'v07-admin.js',symbol:'customer-member-grant'},{file:'v26-membership-scope.js',symbol:'M.members'}],related:['S03','S06','M28']},
 S03:{summary:'员工为本店到店客户办理预约或商品订单，沿用六步代客结算及统一收款。',sections:[
  {title:'选择与核对',items:['六步依次为选择内容、核对清单、会员信息、卡券与确认、收款和完成；商品及预约分别处理，不混合结算。','预约只选择本店一项服务，再选规格、场地、日期和时段；商品按规格选择数量，数量为 0—99 整数且不能超库存。']},
  {title:'会员、卡券与提交',items:['可查询并选择本店会员以使用身份价格和适用卡券，也可不使用会员；购买次卡必须绑定会员。','提交前重算金额、库存、卡券及资源占用；卡券按本次选定数量在付款时扣减，待支付订单的卡券占用防止重复使用。']},
  {title:'收款与返回',items:['有应付金额时进入收款步骤，在线支付弹出可重新打开的二维码，线下方式经工作人员确认实收到账；零应付自动完成权益抵扣。','返回修改未付订单会取消旧单并恢复草稿；切换店铺清理旧会员和结算信息，支付成功进入完成步骤并保留服务订单。']}
 ],evidence:[{file:'v11-proxy.js',symbol:'steps'},{file:'v11-proxy.js',symbol:'member'},{file:'v07-business.js',symbol:'submit'},{file:'v10-proxy.js',symbol:'v08-payment-back'}],related:['S04','S15','S11','S10']},
 S04:{summary:'对已有代客付款单选择收款方式，模拟会员扫码、确认线下到账或符合条件的储值支付。',sections:[
  {title:'付款单与方式',items:['页面按传入付款单展示总金额、订单笔数与所属店铺，未找到付款单时提示从订单列表继续支付。','在线支付选择后立即显示订单二维码，可重新打开；确认时仍须是在线支付，不能用旧弹层确认已切换为线下的订单。']},
  {title:'线下确认与支付结果',items:['选择线下支付后须核对实收款项并确认实际到账，才把本付款单记为已支付；本页沿用付款单收款，不显示旧版独立待审核登记表。','适用商品分类且余额足够的本店会员订单可全额使用储值；支付后关联订单进入履约，卡券和库存按共享交易流程只扣减一次。','已支付、已取消或不属于当前店铺的付款单不可再次付款；返回修改先取消旧待支付单并恢复代客草稿。']}
 ],evidence:[{file:'v08-owner.js',symbol:'paymentBody'},{file:'v08-owner.js',symbol:'openPaymentQR'},{file:'v10-proxy.js',symbol:'v07-pay'},{file:'v19-wallet-pay.js',symbol:'group'},{file:'v07-business.js',symbol:'pay'}],related:['S03','S11','M24']},
 S05:{summary:'扫描或手输到场凭证，复核当前店铺订单后执行一次性核销。',sections:[
  {title:'识别与确认',items:['支持手机摄像头识别和手动输入凭证编号；相机不可用或权限失败时保留手动核销入口。','扫码识别只把编号填入表单并提示核对，仍须点击确认核销；识别成功或离开扫码界面后停止相机流。']},
  {title:'核销校验与扣减',items:['核销检查凭证存在、所属项目、已支付且可履约；已完成凭证拒绝重复核销，配送订单必须通过发货和收货履约。','售后退款处理中阻止核销；部分退款完成且仍可履约的订单允许继续核销，成功后状态变为已完成。','旧次卡资产在核销时检查本项目、绑定商家、余额、有效期、冻结状态与适用服务后扣 1 次；结算已扣的营销卡券不再次扣减，仅追加实际券名及数量的核销记录。']}
 ],evidence:[{file:'v08-admin.js',symbol:'start'},{file:'v07-admin.js',symbol:'v07-verify'},{file:'core.js',symbol:'verify'},{file:'v10-commerce-closure.js',symbol:'const verify'},{file:'v09-commerce-model.js',symbol:'redemptions'}],related:['S14','S08','S11']},
 S06:{summary:'为本店会员选择已发布会员卡并绑定共享权益，保留隐藏的员工办理入口。',sections:[
  {title:'会员与方案选择',items:['按本店会员姓名或手机号查询并选定绑定对象，方案只展示当前店铺已发布会员卡。','切换归属店铺会清空当前绑定会员和查询条件，再读取新店铺会员与方案。']},
  {title:'绑定与发放',items:['确认绑定使用统一会员卡绑定逻辑，按方案关联的已发布券、资格、库存和发放去重记录生成适用权益。','绑定完成返回 S01；此页不直接填写任意券名、次数和来源凭据，重复绑定不会重复发放同一会籍关系的赠券。']}
 ],evidence:[{file:'v07-admin.js',symbol:'mobileBind'},{file:'v07-admin.js',symbol:'v07-mobile-bind'},{file:'v11-membership.js',symbol:'grantPlan'},{file:'v11-membership.js',symbol:'M.bind'}],related:['S02','S01','M28','M30']},
 S07:{summary:'按待指派、处理中和已完成查看当前店铺工单，并进入处理详情。',sections:[
  {title:'状态归类',items:['列表仅展示当前店铺工单；待受理或待指派归入待指派，已完成或已关闭归入已完成，其他状态归入处理中。','工单卡片展示类型、内容、编号、提交及更新时间、指派人；点击进入 S12。']},
  {title:'权限与办理边界',items:['当前演示按店铺隔离工单，详情与保存再次校验本店范围，指派人也只能选本店员工；未实现按具体登录员工限制只处理本人被指派工单。','处理完成须写结果，回复与附件保留时间记录；本页在目录及工作台快捷入口中可访问，进入后底部导航归属工作台。']}
 ],evidence:[{file:'v07-admin.js',symbol:'ticketsPage'},{file:'v07-admin.js',symbol:'ticketDetail'},{file:'v07-business.js',symbol:'ticketUpdate'}],related:['S12','M08','S01']},
 S08:{summary:'显示所选本店订单详情，并为可履约到店订单提供现场核销入口。',sections:[
  {title:'详情与范围',items:['按订单参数在当前店铺订单中查找，展示商品或服务、时间、人数、金额、状态和支付信息。','无参数、订单不存在或不属于当前店铺时显示订单不存在，不自动替换成其他会员订单。']},
  {title:'后续操作',items:['待履约订单可跳至 S05，携带订单参数以便填入对应凭证编号。','配送、退款在途或重复核销等限制由统一核销模型复核；查看详情本身不扣券、不变更履约状态，可返回 S11 查看列表。']}
 ],evidence:[{file:'v07-admin.js',symbol:'staffOrderDetail'},{file:'v07-owner.js',symbol:'orderDetail'},{file:'v10-commerce-closure.js',symbol:'const verify'}],related:['S11','S05','S14']},
 S09:{summary:'展示当前店铺员工资料入口，并提供页面缓存清理和员工退出演示。',sections:[
  {title:'资料入口',items:['头像及姓名读取当前店铺人员资料中的首个员工，点击进入 S13 查看账号、岗位与归属店铺。','本页作为保留的隐藏入口，当前移动导航默认回到工作台，不增加独立的员工我的页签。']},
  {title:'清理与退出',items:['清除缓存只重置工单筛选及会员查询条件，保留订单、权益与工单业务记录。','退出清空代客、会员和结算草稿并设为已退出；重新登录进入 S01，登录状态为本地原型演示。']}
 ],evidence:[{file:'v07-admin.js',symbol:'staffProfile'},{file:'v07-admin.js',symbol:'v07-clear-cache'},{file:'v07-admin.js',symbol:'v07-logout'},{file:'v16-adjustments.js',symbol:'staffTabs'}],related:['S13','S01','S03']},
 S10:{summary:'从扫码点单导航进入员工商品代客点单，沿用共享商品选择、会员识别及收款流程。',sections:[
  {title:'商品与规格选择',items:['此入口复用代客目录及六步流程，按本店商品分类选规格和数量，不创建另一套商品、会员或支付数据。','加购商品切换为商品模式并清空预约服务选择；数量须为 0—99 整数且不能超规格库存。']},
  {title:'结算与结果',items:['核对清单后选择会员及卡券，可调整不同券本次用量；购买次卡必须选择会员。','提交后进入共享收款步骤，在线支付展示订单二维码，线下方式核对到账后确认；结果与 S11 的本店订单同步。']}
 ],evidence:[{file:'v07-admin.js',symbol:'S10'},{file:'v11-proxy.js',symbol:'catalog'},{file:'v11-proxy.js',symbol:'v10-proxy-add'},{file:'v12-catalog.js',symbol:'catalogCard'}],related:['S03','S04','S15','S11']},
 S11:{summary:'查看当前店铺服务订单，或通过今日待核销入口只显示当天待履约预约。',sections:[
  {title:'列表与过滤',items:['默认展示本店非旧版兼容订单；从工作台今日入口进入时，筛选当天已支付、待履约且非商品或开卡的预约。','每条订单展示编号、商品或服务名称、日期、使用人及当前状态，空列表给出暂无订单提示。']},
  {title:'详情与履约',items:['点击订单进入 S08 并传入所选订单参数，沿用原支付与履约记录。','已完成、取消和退款记录仍按实际状态展示；查看列表不重新生成凭证或重复扣减卡券，核销统一在 S05 完成。']}
 ],evidence:[{file:'v07-admin.js',symbol:'staffOrders'},{file:'v07-admin.js',symbol:'rows'},{file:'v07-admin.js',symbol:'staffOrderDetail'}],related:['S01','S08','S05','S03']},
 S12:{summary:'查看本店工单处理记录，指派本店人员并提交处理状态、结果及附件。',sections:[
  {title:'工单与权限',items:['依据工单参数与当前店铺共同查找，跨店或不存在的工单显示不存在。','指派选项仅来自本店员工；当前演示没有按登录员工本人再做被指派人权限过滤。']},
  {title:'处理校验与留痕',items:['状态只允许待指派、处理中及已完成，标记已完成须填写非空处理结果；保存时再次校验工单和指派人的店铺归属。','附件可选图片或 PDF，文件超过 2 MB 时阻止上传；保存更新状态与时间，并追加结果及附件记录，返回 S07。']}
 ],evidence:[{file:'v07-admin.js',symbol:'ticketDetail'},{file:'v07-business.js',symbol:'ticketUpdate'},{file:'v07-admin.js',symbol:'attachmentFile'}],related:['S07','M08']},
 S13:{summary:'只读展示当前店铺员工的账号资料、员工编号、岗位和归属店铺。',sections:[
  {title:'资料来源',items:['资料使用当前店铺人员集合中的首位员工，与 S09 的头像姓名保持同一来源。','页面只展示账号名称、员工编号、岗位和归属店铺，不在移动端编辑排班或资质。']},
  {title:'导航与维护',items:['返回进入 S09；人员资料维护由商家后台 M06 负责，私教课程资料由 M26 与 M27 管理。','本地员工退出状态下沿用员工登录提示；展示人员资料不代表生产环境已完成真实账号认证。']}
 ],evidence:[{file:'v07-admin.js',symbol:'staffInfo'},{file:'v07-admin.js',symbol:'staffProfile'},{file:'v07-admin.js',symbol:'loginView'}],related:['S09','M06','M26']},
 S14:{summary:'展示本次成功核销结果，并提供查看原订单及继续核销入口。',sections:[
  {title:'结果条件',items:['只有统一核销调用成功后才记录本次已核销订单并跳入此页；失败停留原核销流程显示原因。','成功表示原订单已变为已完成并记录核销时间，旧次卡扣减或营销卡券使用记录按原交易模型同步。']},
  {title:'继续操作',items:['查看订单详情进入 S08 并使用本次已核销订单参数，继续核销返回 S05。','本页只是结果展示，不再次调用核销或扣券；重复使用原凭证仍会被已完成状态拦截。']}
 ],evidence:[{file:'v07-admin.js',symbol:'v07-verify'},{file:'v07-admin.js',symbol:'S14'},{file:'core.js',symbol:'verify'}],related:['S05','S08','S11']},
 S15:{summary:'为员工代客预约或商品结算选择适用卡券及使用数量，完成后回到原草稿。',sections:[
  {title:'候选与数量',items:['候选按当前店铺、已选会员及结算内容匹配，卡券需处于有效可用状态且适用商品服务与规格。','商品结算可多选不同卡券并调整用量；代金券和折扣券每券每单最多 1 张，其他数量不得超过可用余额。']},
  {title:'确认与返回',items:['打开前保存订单确认表单和返回路由参数，确认后把选择及数量写回原代客结算草稿。','不使用卡券清空本次选择，空候选显示暂无可用卡券；选择页不直接扣券，实际扣减发生在共享付款流程。']}
 ],evidence:[{file:'v08-booking.js',symbol:'v08-coupon-open'},{file:'v11-proxy.js',symbol:'couponPage'},{file:'v11-proxy.js',symbol:'v11-coupon-qty'},{file:'v11-proxy.js',symbol:'v08-coupon-done'}],related:['S03','S10','S04']}
});
// app.render 将旧 T 编号映射至对应 S 页；兼容入口共用规则，不声明另一套业务。
for(let n=1;n<=9;n++){
 const suffix=String(n).padStart(2,'0'),target='S'+suffix,source=A.v47RuleContent[target];
 A.v47RuleContent['T'+suffix]={...source,summary:'历史兼容入口 T'+suffix+'，当前渲染映射至 '+target+'。'+source.summary,evidence:[{file:'app.js',symbol:'function render'},...source.evidence],related:[target,...source.related]};
}
})();
