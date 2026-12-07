/* 业主端页面规则：描述当前演示逻辑，不执行交易、发券或数据初始化。 */
(()=>{'use strict';
const A=Club;
A.v47RuleContent??={};
Object.assign(A.v47RuleContent,{
 U01:{summary:'按当前会所的已发布装修展示服务、会籍入口与近期预约。',sections:[
  {title:'内容与身份',items:['首页组件读取当前项目的发布配置；装修预览使用草稿，保存草稿不会代替发布。','会籍本人及家庭身份的卡面进入权益页；普通单次体验卡进入卡包，中建无会籍卡面提供联系会所开通入口。','近期预约只取已支付、待履约且预约日期不早于今天的服务预约，按日期与时间排序；商品订单不进入该模块。']},
  {title:'点击与项目切换',items:['服务卡进入对应服务详情，私教卡进入课程介绍；更多入口带组件类型进入目录，活动月历进入独立日历页。','轮播仅在配置了链接时跳转，圆点切换当前图片；服务和私教内容仍按当前店铺及上线状态取数。','会员卡默认展示一张，切换按钮位于卡面内部右上方，使用小型切换入口，会员码在其下方，左侧卡名及有效期整体下移，不单独展示卡外操作栏；点击切换会员卡打开当前手机号在本会所的已绑定卡列表；成人和儿童可独立持卡，切换同步卡名、有效期及会员码，卡面不显示持卡人姓名，并记住选择。','失效、冻结、未生效或下架卡不可选；原卡解绑后回退有效卡，切换不改账号及活动多卡最低适用价。','切换会所会切换项目会话并清理本次结算、规格及用券上下文；中建游客可从首页进入会所商城。']}
 ],evidence:[{file:'v52-membership-cards.js',symbol:'function select'},{file:'v07-decoration.js',symbol:'v07-decor-publish'},{file:'v05-adjustments.js',symbol:'function membership'},{file:'v08-decoration.js',symbol:'U.recent'},{file:'v24-customer.js',symbol:'restoreProject'}],related:['U03','U05','U09','U25','U37','U42']},
 U02:{summary:'切换原型中的成人、儿童及会籍身份，查看会籍办理入口。',sections:[
  {title:'身份展示',items:['页面展示当前项目及身份说明；表单提供会籍成人、会籍儿童、无会籍成人、无会籍儿童四种演示身份。','会籍本人、家庭成员、非会员按钮维护角色；非会员对应无会籍成人，家庭成员角色与儿童身份分别影响会籍展示。']},
  {title:'操作与边界',items:['提交身份表单只更新演示身份、退出游客状态并返回首页；该动作不发起真实业主认证或开通会籍卡。','姓名与11位数字手机号为页面必填字段；咨询会籍办理打开会所咨询流程，具体权益仍由已绑定会籍、卡券和服务报价决定。']}
 ],evidence:[{file:'mobile.js',symbol:'function identity'},{file:'mobile.js',symbol:'A.forms.identity'},{file:'v04-adjustments.js',symbol:'v04-member-role'}],related:['U01','U03','U14','U39']},
 U03:{summary:'在会籍概览下，查看当前会所的个人权益、卡券状态与核销记录。',sections:[
  {title:'概览与权益来源',items:['概览展示当前选中的会员卡名称，不展示持卡人姓名，可打开同手机号卡列表切换。权益资产、核销记录、加入天数及家庭成员数量仍按登录账号汇总，切换展示卡不改资产归属。','列表合并当前店铺已发卡券、自购次卡与有效会籍专享服务价；会籍价权益与有限次卡券分别显示，不把专享价当剩余次数。','运动健康、商务社交、休闲康养按权益分类筛选；全部权益不限制分类，自购权益按来源筛选。']},
  {title:'状态与使用',items:['待使用、已核销、已失效分开查看；存在尚未到使用起始时间的券时增加未生效页签，已核销页展示本人的实际核销明细。','卡面隐藏服务销售价，保留券面值、折扣或剩余／总次数；使用规则进入权益详情，去使用按该券适用范围进入服务预约或商品详情。','通用券和品类券先进入适用商品与服务目录；领券中心入口只打开可领取券列表，不在进入权益页时自动领取。']}
 ],evidence:[{file:'v52-membership-cards.js',symbol:'const summary=cardBadge(c)+trigger()'},{file:'v09-owner.js',symbol:'U03:'},{file:'v10-business.js',symbol:'function wallet'},{file:'v10-owner-wallet.js',symbol:'function wallet'},{file:'v14-owner.js',symbol:'function rights'},{file:'v46-shop-coupons.js',symbol:'const wallet=T.wallet'}],related:['U04','U05','U07','U20','U43']},
 U04:{summary:'解释所选个人权益的额度、期限、范围及使用入口。',sections:[
  {title:'详情内容',items:['按卡券编号在当前卡包中查找；展示封面、名称、适用会所、有效期及卡券保存的使用规则。','有限次权益显示剩余／总量，会籍专享服务显示不限次免费预约或会籍价；金额券另显示券类型、面值或折扣、使用门槛，有规格限制时显示适用规格。']},
  {title:'使用与不可用状态',items:['只有状态为待使用的权益提供立即使用；未生效券展示开始时间，其他不可用券展示失效或用完提示。','使用入口重新校验权益状态；服务权益带入预约及规格，商品权益进入商品详情，通用或品类券先选择适用内容。','编号未在新卡包中找到时回退既有资产详情，因此历史资产详情可能显示资产来源和变更记录。']}
 ],evidence:[{file:'v10-owner-wallet.js',symbol:'U04:'},{file:'v10-owner-wallet.js',symbol:'v20-wallet-use'},{file:'mobile.js',symbol:'function assetDetail'}],related:['U03','U05','U07','U20','U33']},
 U05:{summary:'按会所浏览服务分类、近期预约和轮播；用券时显示该券的适用目录。',sections:[
  {title:'常规服务列表',items:['常规列表只取当前项目且未被隐藏的服务，按服务分类分组；每组先显示最多4项，超过4项时可展开或收起。','顶部轮播读取当前项目服务页独立发布配置，未发布时使用基准内容；近期预约取最近一条已支付且待履约的有效服务预约。','关注会所按钮切换当前项目的关注记录；游客不能关注，服务卡进入对应详情。']},
  {title:'卡券适用目录',items:['带coupon参数进入时改为卡券目录，要求该券属于当前卡包、状态待使用且范围为通用或品类；失效时提示返回卡包。','目录按实际适用规格匹配商品与服务；选择商品进入商品详情，选择服务带该券进入预约，后续仍执行库存、排期和抵扣校验。']}
 ],evidence:[{file:'v09-owner.js',symbol:'U05:'},{file:'v11-decoration.js',symbol:'function serviceBanner'},{file:'v11-owner.js',symbol:'v11-follow-shop'},{file:'v44-coupon-editor.js',symbol:'function couponDirectory'}],related:['U06','U07','U10','U20','U33','U36']},
 U06:{summary:'展示当前会所服务图文、身份价格及使用规则，并进入预约或到场使用。',sections:[
  {title:'服务资料与费用',items:['服务编号须属于当前项目；无效或跨项目编号提示重新选择，服务名称、封面、介绍与使用规则读取既有服务及商家配置。','报价按当前身份和所选套餐计算；费用区保留服务价目，私宴展示套餐入口，私教服务补充课程介绍，存在次卡商品时提供购卡入口。','图集可切换图片；已登录用户可关注服务，关注记录在我的关注中查看。']},
  {title:'主操作分支',items:['可报价且需要预约的服务进入日期与时段页；游客的预约入口先登录，价格待确认时进入联系会所。','无需预约的服务走到场核验分支；行政酒廊使用在线点单入口，场地与饮品消费分别处理。','共享泳池的容量展示已移至预约页；服务详情不将全天预约人数累计成一个可售名额。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function serviceDetail'},{file:'v07-owner.js',symbol:'function detail'},{file:'v16-adjustments.js',symbol:'U06:'},{file:'v11-owner.js',symbol:'v11-follow-button'}],related:['U07','U09','U11','U14','U27','U39']},
 U07:{summary:'为当前服务选择资源、套餐、日期时段、到场信息及适用权益。',sections:[
  {title:'选择顺序与草稿',items:['需登录并选择当前店铺可报价、需预约的服务；按场地／资源、套餐、日期、时段顺序选择，修改日期、场地、套餐或人数会清空已选时段。','普通服务页面一次单选一个时段；私宴页面当前也以单选展示午宴或晚宴，底层可处理午晚两条预约并按每人每天最多2次、午晚各1次跨套餐及场地合并校验。','普通日历仅允许开放日期；私教使用教练服务配置的日期与时段并支持切换有排期的月份，活动预约固定日期、场地、套餐与时段。']},
  {title:'容量与冲突',items:['需要填人数的服务要求1—99整数；隐藏人数的服务按1人核验，儿童身份须勾选成年人陪同，人数仍不得超过场地容量。','共享场地按同资源、同日期的重叠时段人数峰值占用名额；独占场地已有重叠预约即不可选，关联私教另按同一教练校验时段冲突。','泳池可展示所选日期、时段及场地的已约人数、余量和饱和人数；关闭人数显示仍执行容量校验，满额或本次人数超余量的时段不可选。']},
  {title:'权益、联系人与下一步',items:['选券只列当前服务与规格可用的权益；首次可默认选中首张适用券，变更套餐后不适用的选择会清除，预约选券页一次选一张并校验使用数量。','新券按所选数量及实际可抵扣内容报价；旧履约次卡须足够覆盖预约时段数，不能通过选券任意增加或减少应扣次数。','使用人须为1—30字，联系电话须为有效手机号或当前已知脱敏号码；提交前再次校验适用券和资源占用，成功生成确认草稿并进入预约确认。']}
 ],evidence:[{file:'v08-booking.js',symbol:'function ownerBooking'},{file:'v08-booking.js',symbol:'function quota'},{file:'v09-commerce.js',symbol:'function booking'},{file:'v14-capacity.js',symbol:'function summary'},{file:'v13-owner.js',symbol:'function quantityBounds'},{file:'v11-owner.js',symbol:'function contactData'},{file:'v21-coaches.js',symbol:'function coachCalendar'}],related:['U06','U08','U28','U31','U39']},
 U08:{summary:'核对预约草稿的场次、联系人、权益及应付金额后正式提交。',sections:[
  {title:'确认内容',items:['读取上一页生成的预约草稿，将服务、规格、日期时段、到店方式与金额明细展示在同一确认页；无有效草稿时提示重新选择。','商品／服务金额、权益抵扣及实付金额由共用报价计算；旧履约次卡覆盖的预约显示全额权益抵扣，联系人沿用本次预约填写的信息。']},
  {title:'提交与去向',items:['必须勾选同意预约与使用规则；买家留言同步到预约草稿及每条预约内容，返回预约页可继续编辑场地、套餐和时间。','提交时再次走排期、资源冲突、活动固定场次与权益校验；有应付金额生成待支付付款单进入收银台，零元或权益覆盖成功后进入到场凭证。','成功提交会清理本次预约草稿；未登录提交先进入登录流程。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'U08:'},{file:'v08-booking.js',symbol:"A.forms['place-order']"},{file:'v11-owner.js',symbol:'v11-checkout-contact'},{file:'v14-experience.js',symbol:'const submit=M.submit'}],related:['U07','U09','U23','U39']},
 U09:{summary:'按预约或商品订单状态展示到场／提货凭证及允许的后续操作。',sections:[
  {title:'预约凭证状态',items:['服务预约从当前可见预约记录取数；无编号时优先待使用预约，未找到记录或游客状态不展示有效预约码。','已完成优先显示已核销；已取消、已退款、已失效或预约日期早于今天显示失效；已支付且待履约显示可核销二维码，其他状态显示待确认并提示完成确认与支付。','有效预约码展示日期时段和凭证编号；完成页的二维码图案带已核销印章，失效或未支付状态不生成可用核销码，预约详情与安全须知可展开查看。']},
  {title:'操作与商品凭证',items:['有效普通预约提供调整时间和取消预约；改期须有效场地、开放日期时段及原因并重新检查冲突，活动预约禁止改期并提示联系会所或取消重约。','本人已支付、待履约且预约日期未过的服务预约可分享公开邀请函；邀请链接不授予核销权限。','商品订单切换为提货凭证，只允许本人查看；已支付、待履约或部分退款且非配送单显示提货码，配送或其他状态提示无需出示提货码。']}
 ],evidence:[{file:'v05-adjustments.js',symbol:'function status'},{file:'v05-adjustments.js',symbol:'function credential'},{file:'v10-commerce-closure.js',symbol:'v20-pickup-voucher'},{file:'v14-experience.js',symbol:'eventRescheduleMessage'},{file:'v21-voucher.js',symbol:'function voucher'}],related:['U06','U10','U23','U30','U38']},
 U10:{summary:'按待核销、已完成及已失效分类查看服务预约，并打开凭证。',sections:[
  {title:'列表与状态归类',items:['列表读取当前项目非游客的服务预约，排除员工代客单、商品子项订单、会籍购卡及点单场景订单。','已完成订单归入已完成；预约日期早于今天或状态为已取消、已退款的归入已失效，其余归入待核销；凭证是否可核销还需到场页检查支付与履约状态。']},
  {title:'分页与查看',items:['每页显示6条，超过6条出现上一页与下一页；切换状态重置该列表的页码。','点击预约行带订单编号进入到场凭证；无结果时按当前状态显示空提示，返回可继续浏览服务。']}
 ],evidence:[{file:'v07-owner.js',symbol:'const bookingRows'},{file:'v07-owner.js',symbol:'function bookingList'},{file:'v07-owner.js',symbol:"A.actions['v07-filter']"}],related:['U05','U09','U12']},
 U11:{summary:'识别桌码后查看该桌绑定的售卖菜单，商品加购与预约服务分流。',sections:[
  {title:'扫码与菜单',items:['非菜单模式显示扫码页；进入菜单须有效项目、桌位和场景，桌码解析到启用的售卖菜单，无法解析时显示原因并提供重新扫码。','菜单只展示该菜单启用的售卖项及可见展示类别，类别按配置排序；菜单展示类别不改变商品本身的商家分类。','实体商品展示规格价和已选数量；预约服务提示另选日期时段，点击进入服务详情或预约页。']},
  {title:'数量、场景与异常',items:['单规格商品加号直接增加数量，多规格商品打开规格弹层；减号遇到多种已选规格时先选择要减少的规格。','购物车按桌码上下文隔离，菜单价及会员价格沿用共用报价；修改桌码后旧规格选择不能直接确认。','商品下架、菜单停用、展示类别隐藏或不在当前菜单内时，选购、报价、提交和支付均会重新校验并拒绝失效内容。']}
 ],evidence:[{file:'v13-scan.js',symbol:'function menuView'},{file:'v14-scan.js',symbol:'function menu'},{file:'v14-scan.js',symbol:'v14-menu-qty'},{file:'v13-scan-model.js',symbol:'function validate'}],related:['U06','U07','U29','U33']},
 U12:{summary:'集中展示当前账户和会籍，以及预约、订单、权益和会所服务入口。',sections:[
  {title:'资料与会籍',items:['资料卡读取当前账户头像、昵称与联系方式，会籍卡名及有效期读取当前选中的会员卡，卡片不展示持卡人姓名，可点击切换会员卡；点击资料进入账户设置。','中建游客资料卡显示请点击登录；中建登录手机号在资料卡脱敏，游客或暂无会籍时不显示会员码按钮。']},
  {title:'入口与去向',items:['我的预约、我的卡包、我的订单和我的关注分别进入对应独立页面；更多订单入口在当前个人页已被移除，但原路由仍保留。','其他权益列表包含家庭成员、联系会所、地址管理、钱包和领券中心；商家端入口打开商家工作台，消息和设置位于页面工具区。','点击会员码出示当前卡的会所、持卡人和卡种编码，二维码内也可切换会员卡；中建无会籍卡面的开通会员进入联系会所，不直接产生付费会籍。']}
 ],evidence:[{file:'v52-membership-cards.js',symbol:'function open'},{file:'v07-owner.js',symbol:'function profile'},{file:'v09-owner.js',symbol:'U12:'},{file:'v11-owner.js',symbol:'function profile'},{file:'v24-customer.js',symbol:'function customerProfile'},{file:'v46-shop-coupons.js',symbol:'v46-profile-entry'}],related:['U10','U15','U19','U20','U24','U39','U40','U43','S01']},
 U13:{summary:'查看持卡人与已关联家庭成员，新增或调整通过联系会所办理。',sections:[
  {title:'成员展示',items:['先查找将当前会员登记为家庭成员的持卡人；未找到时以当前会员为持卡人展示。','展示持卡人及其家庭关联列表中的最多2位成员，关系优先取资料关系，否则按持卡人、配偶、子女顺序标示。']},
  {title:'资料与处理方式',items:['成员卡展示头像、姓名、关系、联系方式及绑定时间；没有绑定时间时使用加入时间。','页面提供联系工作人员入口，不提供直接新增、解绑或修改家庭关系；权益与持卡人的有效会籍关联。']}
 ],evidence:[{file:'v07-owner.js',symbol:'function family'},{file:'v08-owner.js',symbol:'U13:'},{file:'v11-owner.js',symbol:'v11-family-contact'}],related:['U12','U14']},
 U14:{summary:'展示当前店铺工作人员的服务时间、企微码和可用联系电话。',sections:[
  {title:'店铺资料来源',items:['工作人员、工作时间、手机号、企微图片及提示语共用当前项目的联系会所配置；不同会所独立读取。','未配置时使用本项目展示资料并标记展示资料；企微图片不符合可用格式时显示企微码待配置。']},
  {title:'联系操作',items:['已配置且格式有效的真实工作人员手机号提供拨号链接；展示号码保持展示状态，不发起拨号。','企微码以图片显示并提示长按识别；二维码缺失时提示会所正在完善联系方式。','页面只展示联系资料；后台保存当前店铺配置后，此页读取更新后的人员、工作时间与图片。']}
 ],evidence:[{file:'v02-adjustments.js',symbol:'function contact'},{file:'v43-shop-settings.js',symbol:'function read'},{file:'v43-shop-settings.js',symbol:'v43-contact-save'}],related:['U01','U12','M31']},
 U15:{summary:'编辑演示账户资料，并访问协议、退出和账户注销流程。',sections:[
  {title:'资料编辑',items:['资料区展示当前头像、昵称、手机号及会籍名称，编辑弹层只维护头像和昵称。','昵称须1—20个字符；头像上传支持PNG、JPEG、WebP、GIF、AVIF且不超过2MB，读取失败或来源不合法时不保存。']},
  {title:'账户操作',items:['用户协议和隐私政策打开尚未提供正式文本的说明；注销入口打开影响确认说明。','注销前必须处理待支付、待履约订单、退款在途和未关闭工单；成功后清空原型个人资料、资产、地址及关注并退出，历史订单审计保留。','退出登录进入首页并保留资产、订单；中建顾客会话记为已退出，避免切换项目时自动恢复已退出登录。']}
 ],evidence:[{file:'v11-owner.js',symbol:'function settings'},{file:'v11-owner.js',symbol:"A.forms['profile-edit']"},{file:'review.js',symbol:'account-close'},{file:'v24-customer.js',symbol:'const logout=A.actions.logout'}],related:['U01','U12','U39']},
 U16:{summary:'保留的更多订单路由，复用当前商品与预约订单查询和状态筛选。',sections:[
  {title:'数据范围与查询',items:['本页与我的订单复用相同订单来源，游客显示空记录；排除旧版预约遗留单，并按当前会员归属过滤。','搜索匹配订单号、标题和子商品名称；状态包括全部、待付款、待发货、待使用、待收货、已取消、已完成和退款售后。']},
  {title:'页内操作与返回',items:['切换状态在当前页更新筛选，不创建新的订单页面历史；进入本页时初始化筛选状态并记录真实来源。','待付款订单可取消或付款，待履约服务可查看凭证；订单卡及详情按钮进入订单详情，返回按钮回到进入订单流程的来源。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function orderRows'},{file:'v09-commerce.js',symbol:'function orders'},{file:'v11-owner.js',symbol:'function navigation'},{file:'v11-owner.js',symbol:'function directOrderBack'}],related:['U09','U12','U23','U24','U30']},
 U17:{summary:'查看当前项目的标准权益资料和场地空间服务目录。',sections:[
  {title:'标准权益资料',items:['顶部权益块来自项目标准权益配置，显示资料列示的额度与说明；这些额度不代表当前个人卡券剩余量。','非会员身份显示标准权益供了解的说明；个人可用权益及实际剩余次数需从权益页或卡包查看。']},
  {title:'服务与项目',items:['场地与空间列表只取当前项目未隐藏且类型不含私教的服务，按当前身份展示报价。','服务卡进入相应服务详情；顶部会所选择器切换项目并重新取项目权益与服务。']}
 ],evidence:[{file:'owner-adjustments.js',symbol:'function allBenefits'},{file:'owner-adjustments.js',symbol:'function benefitTiles'},{file:'owner-adjustments.js',symbol:'const nonMemberNote'},{file:'catalog.js',symbol:'A.benefits='}],related:['U03','U06','U20']},
 U18:{summary:'按首页模块类型浏览完整服务目录；今日可约与会所生活支持独立搜索和排序。',sections:[
  {title:'范围与展示',items:['目录只取当前项目未隐藏服务；kind参数选择今日运动、会所生活、私教课程、相聚空间、水中生活等对应内容。','今日可约与会所生活展示数量、当前项目和服务卡，支持双列或列表布局；服务价格按当前身份报价。']},
  {title:'查找与跳转',items:['今日可约和会所生活搜索匹配名称、类型、分类和位置；默认、价格、预约量三种排序中，连续点击价格可切换升降序。','两类目录分别保留搜索、排序与视图状态；其他类型使用对应服务分类及既有搜索过滤，空列表显示无匹配或暂无已上架服务。','点击服务卡进入相应详情；目录展示服务可发现性，实际能否预约仍由服务报价及预约排期校验。']}
 ],evidence:[{file:'v05-adjustments.js',symbol:'function list'},{file:'v05-adjustments.js',symbol:'function catalogList'},{file:'v05-adjustments.js',symbol:'function serviceList'}],related:['U01','U05','U06','U25']},
 U19:{summary:'从当前项目订单生成本地服务消息入口。',sections:[
  {title:'消息生成',items:['非游客读取当前项目可见订单的前10条，展示订单标题、状态及预约日期时间；没有独立推送消息数据源。','游客显示认证后查看服务消息，非游客没有订单时显示暂无消息。']},
  {title:'查看与返回',items:['点击消息带订单编号及from=U19进入到场凭证；凭证页再按订单类型、归属和状态决定可用内容。','返回入口指向我的；本页没有标记已读、删除消息或发送通知的操作。']}
 ],evidence:[{file:'owner-adjustments.js',symbol:'function messages'},{file:'app.js',symbol:'const currentOrders'},{file:'v24-customer.js',symbol:'const currentOrders=A.currentOrders'}],related:['U09','U12']},
 U20:{summary:'直接查看当前会所的个人卡包，按权益分类及使用状态筛选。',sections:[
  {title:'卡包来源与筛选',items:['与权益页共用卡包模型，包含已发营销券、自购次卡及有效会籍服务价；中建新登录顾客仅看到本人绑定资产。','分类包括运动健康、商务社交、休闲康养、全部权益、自购权益；待使用、已核销、已失效为独立状态，存在未来生效券时增加未生效状态。','已核销页读取本人核销记录的数量与时间；卡片额度及来源来自资产或会籍权益，服务销售价不在卡面重复显示。']},
  {title:'用券路径与有效期',items:['待使用券可查看使用规则或去使用；指定服务／商品进入对应流程，通用及品类券先展示实际适用目录。','独立有效期的用户领取券及活动券可供普通用户查看使用；未生效、用完、冻结、停用或过期权益不能从去使用继续。','领券中心入口进入本店公开领取列表；切换筛选保留分类栏横向位置，不会执行领取或交易。']}
 ],evidence:[{file:'v10-owner-wallet.js',symbol:'function wallet'},{file:'v11-membership.js',symbol:'const assetStatus'},{file:'v14-owner.js',symbol:'function rights'},{file:'v19-content.js',symbol:'decorateWallet'},{file:'v46-shop-coupons.js',symbol:'const wallet=T.wallet'}],related:['U03','U04','U05','U07','U33','U43']},
 U21:{summary:'按四类成人、儿童及会籍身份对照当前项目的服务权益资料。',sections:[
  {title:'对比表来源',items:['表格按当前项目服务逐行展示场景及服务类型，不混入其他项目权益。','会籍成人、会籍儿童、无会籍成人、无会籍儿童四列直接展示对应服务权益文字。']},
  {title:'解释与边界',items:['“—”表示该身份权益或价格未列明，需联系会所确认；场地权益不自动包含另收费商品、课程或服务。','此页用于对比资料，不读取个人卡券剩余量，也不在查看对比时绑定会籍；返回权益页查看个人可用内容。']}
 ],evidence:[{file:'v04-adjustments.js',symbol:'function comparison'},{file:'v11-membership.js',symbol:'planName=x=>'}],related:['U03','U14','U20']},
 U22:{summary:'确认已选商品规格、履约方式、卡券和实付金额并创建订单。',sections:[
  {title:'结算展示',items:['需存在当前结算草稿；无草稿提示先选择商品，游客先登录后继续，会员归属按当前账号重新绑定。','展示商品规格、单价和数量，以及商品金额、权益抵扣、实付款；失效卡券报价失败时保留内容并提示重新选券。','只有全部商品支持配送且不是次卡时提供快递配送；其他情况固定到店，配送使用所选地址或默认地址。']},
  {title:'提交与异常',items:['选择卡券前保留买家留言，选券返回后按实际适用数量重新报价；配送没有收货地址时不能提交。','提交重新校验规格库存及待付款占用，购物车来源只清除本次提交选中的商品，保留其他桌位和扫码场景购物车。','有应付金额进入收银台，零元已支付进入支付结果；提交成功清理结算草稿。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function ownerCheckout'},{file:'v09-commerce.js',symbol:"A.forms['v09-owner-submit']"},{file:'v09-commerce-model.js',symbol:'function checkStock'},{file:'v13-scan.js',symbol:'function preserveCarts'}],related:['U23','U29','U31','U32','U34','U39']},
 U23:{summary:'为当前付款单选择并完成演示支付。',sections:[
  {title:'收银台内容',items:['通过付款单编号或其订单编号解析付款单，展示本次总应收；不存在或已处理时显示提示，已支付时可查看支付结果。','业主普通支付使用微信支付；满足钱包规则的商品单增加储值钱包选项，预约服务和不适用分类不提供钱包支付。']},
  {title:'付款校验与去向',items:['钱包仅限当前店铺、当前会员的待支付商品单，订单所有商品须属于启用的钱包分类；余额不足时禁用钱包选择，支付前重新检查余额。','支付会复核付款单及各子订单仍为待支付并重查库存；取消、已支付或归属不符的付款单不能重复支付。','微信或钱包支付成功进入支付结果；余额支付记入钱包消费流水，后续退款按原钱包退回。']}
 ],evidence:[{file:'v08-owner.js',symbol:'function resolveGroup'},{file:'v09-commerce.js',symbol:'function payment'},{file:'v10-commerce-closure.js',symbol:'const pay=M.pay'},{file:'v19-wallet-pay.js',symbol:'function group'},{file:'v19-wallet-model.js',symbol:'function eligible'}],related:['U08','U22','U24','U34','U40','U41']},
 U24:{summary:'按商品与预约订单状态查询本人可见订单，并继续付款、履约或售后。',sections:[
  {title:'订单范围与状态',items:['游客没有订单记录；当前项目订单按会员归属过滤，员工代客订单仅在绑定当前会员时可见，旧版预约遗留单不进入本列表。','待支付映射待付款，退款相关状态归入退款售后；发货、收货和到店使用按订单履约状态显示。','搜索匹配订单号、标题及子商品名称；八种状态为当前页筛选，首次进入时使用入口状态初始化。']},
  {title:'继续处理',items:['待付款单可取消或进入收银台；已支付待履约的服务单可查看凭证，所有卡片可进入订单详情。','返回按钮记住进入订单会话的真实页面及参数；在列表、详情和支付之间继续操作时保持该来源。','配送、核销、退款处理后状态仍来自同一订单数据；不存在独立于订单的前台状态副本。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function orderRows'},{file:'v09-commerce.js',symbol:'const status=o'},{file:'v09-commerce.js',symbol:'function orders'},{file:'v11-owner.js',symbol:'function navigation'}],related:['U09','U12','U16','U23','U30']},
 U25:{summary:'浏览当前店铺已上线且人员未停用的私教课程。',sections:[
  {title:'推荐列表',items:['列表来自当前店铺私教资料，只显示已上线且对应人员未停用的记录；其他店铺和下线课程不进入列表。','每张卡展示教练图片、分类、姓名、擅长方向和按次价格；价格未配置时明确显示待配置。']},
  {title:'了解与预约',items:['点击私教卡进入课程介绍；列表本身不创建预约或扣减课卡。','没有已上线私教时显示空提示；最终可约日期和时段由关联服务配置决定，课程介绍再判断是否提供预约入口。']}
 ],evidence:[{file:'v21-coaches.js',symbol:'const rows='},{file:'v21-coaches.js',symbol:'function card'},{file:'v21-coaches.js',symbol:'U25:'}],related:['U01','U07','U26']},
 U26:{summary:'展示指定私教的课程介绍、价格时长和排期，并进入该教练预约。',sections:[
  {title:'课程详情',items:['按当前店铺私教编号读取课程；已下线或人员停用时提示选择其他私教，旧人员编号仍可回退原有课程介绍。','介绍与排期图文使用已保存内容并经过富文本清理；详情展示价格与时长取私教资料，实际预约时长、日期和时段另取关联商品配置，两处可以不同。']},
  {title:'预约条件',items:['已上线且存在不早于今天的开放日期、有效时段时提供立即预约；否则显示暂无开放预约日期。','预约绑定该教练的服务，游客先登录并保留预约目标；提交和选时段会按教练本人占用校验，换场地不能重复预约同一教练。']}
 ],evidence:[{file:'v21-coaches.js',symbol:'function detail'},{file:'v21-coaches.js',symbol:'const available='},{file:'v21-coaches.js',symbol:'v21-coach-book'},{file:'v21-coaches.js',symbol:'const occupied=A.C.occupied'}],related:['U07','U25','U39']},
 U27:{summary:'核对私宴套餐图文、适合人数和规则，再带套餐进入预约。',sections:[
  {title:'套餐内容',items:['读取当前项目的服务编号及variant套餐，名称、图片、适合人数和介绍优先使用套餐配置。','价格按当前身份与套餐报价；北京标准与升级套餐分别展示，中西私宴定制价格未明确时保留起价或咨询说明。']},
  {title:'预约入口',items:['存在明确报价时进入日期与时段并传递服务及套餐；价格待确认时进入联系会所。','图片可放大查看，套餐使用规则沿用服务的自定义或默认私宴规则；当前页面一次预约选择一场午宴或晚宴，提交还校验每日私宴次数。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'U27:'},{file:'v05-adjustments.js',symbol:'function packages'},{file:'v05-adjustments.js',symbol:'function usage'},{file:'v08-booking.js',symbol:'function quota'}],related:['U06','U07','U14']},
 U28:{summary:'阅读已发布活动或会所内容，符合开放条件时预约固定活动场次。',sections:[
  {title:'活动与普通内容',items:['月历活动读取当前项目已发布的活动内容，展示日期时段、关联服务、固定场地及导航地址；普通图文仍按已发布内容展示。','活动沿用关联服务价格、权益和使用规则；下架、未发布或不存在的活动显示不可用提示。']},
  {title:'预约条件与结果',items:['活动须开放预约，关联服务未隐藏／下架，日期及时段属于服务开放排期且未结束，结束时间须匹配服务套餐时长。','固定场地有效且没有资源冲突、当前身份可报价且服务需要预约时可预约；否则显示具体原因。','游客预约入口先进入身份页；已登录预约将固定活动排期写入预约草稿并进入预约页，后续不能自行改活动日期、场地或套餐。']}
 ],evidence:[{file:'v14-experience.js',symbol:'function detail'},{file:'v14-experience.js',symbol:'function bookable'},{file:'v14-experience.js',symbol:'function applyEvent'},{file:'v05-adjustments.js',symbol:'function activityDetail'}],related:['U02','U06','U07','U37']},
 U29:{summary:'管理当前商城或桌码场景的商品规格、数量和结算选择。',sections:[
  {title:'购物车范围与金额',items:['购物车按当前项目、桌位及扫码上下文取数；普通商城与不同桌码购物车互相隔离。','列表按商品规格展示单价、数量及选中状态，合计只统计选中行；失效规格展示删除入口并提示重新选择。']},
  {title:'修改与结算',items:['数量可加减，降到0移除该行，最多99且不得超过规格库存；修改规格重新选择规格和数量。','全选切换当前可见行，管理模式删除当前选中项；操作保留其他项目、桌位及扫码场景内容。','至少选中一项才可结算，提交前用共用报价检查库存及菜单可售范围；游客先登录，中建购买登录成功继续原已选内容。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function cart'},{file:'v09-commerce-model.js',symbol:'M.cartChange'},{file:'v13-scan.js',symbol:'function preserveCarts'},{file:'v24-customer.js',symbol:'function checkoutCart'}],related:['U11','U22','U33','U39']},
 U30:{summary:'查看本人订单明细、付款、配送及售后进度，并执行当前状态允许的操作。',sections:[
  {title:'明细与归属',items:['按本人可见订单查找，找不到时显示订单不存在；展示规格数量、预约或桌位信息、联系人、备注及金额抵扣。','配送单补充收货地址与物流资料，售后申请或退款历史补充售后进度；钱包支付单显示钱包实付及已退回金额并可查看流水。']},
  {title:'状态操作',items:['待付款可继续付款；待履约服务查看预约凭证，已支付到店商品查看提货凭证；待收货配送单可确认收货。','零元待履约订单可取消；付费未全额退款且没有处理中申请时提供申请退款，须填写原因并按可退金额校验。','配送发货、确认收货、核销和退款使用同一订单状态；已使用的购入次卡不能按普通未使用商品直接退回。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function orderDetail'},{file:'v10-commerce-closure.js',symbol:'function aftersales'},{file:'v10-commerce-closure.js',symbol:'v10-refund-request'},{file:'v19-wallet-pay.js',symbol:'v19-wallet-order-payment'}],related:['U09','U23','U24','U41']},
 U31:{summary:'在预约或结算上下文中选择适用卡券并确认本次使用数量。',sections:[
  {title:'上下文与选择',items:['必须从预约或结算打开；保留返回页面与参数，预约先保存日期、时段及联系信息，结算先保存留言。','预约一次选一张适用卡券，商品结算可选多张；点不使用卡券会清空本次选择，确认后返回原草稿而不直接扣券。']},
  {title:'数量与额度',items:['预约券显示可用量和本次最多抵扣量，选择数量受订单可抵扣内容及余额限制；小时券按0.25步长，非小时券用整数。','旧履约次卡使用量固定等于预约时段数；新券按实际适用服务数量、小时或金额需求限制，不能超出可用余额。','券已失效、不适用或没有可抵扣数量时不能选用；确认选择前重新检查数量，最终扣减由正式支付或相应履约流程执行。']}
 ],evidence:[{file:'v08-booking.js',symbol:'v08-coupon-open'},{file:'v13-owner.js',symbol:'function bookingCouponPage'},{file:'v13-owner.js',symbol:'function quantityBounds'},{file:'v11-owner.js',symbol:'function syncBookingCoupon'}],related:['U07','U08','U22']},
 U32:{summary:'查看和编辑演示收货地址，供支持配送的结算使用。',sections:[
  {title:'地址展示',items:['列表读取当前保存的收货地址，显示收货人、联系电话、详细地址及默认标识；无地址时显示空提示。','新增和编辑均打开收货地址弹层，编辑带入已有值；页面不在浏览时自动创建新地址。']},
  {title:'保存与结算使用',items:['弹层收货人、联系电话和详细地址为必填，手机号字段要求11位数字；新建第一条地址自动标记默认。','保存后更新地址列表并关闭弹层；支持快递的确认订单读取已选地址，否则尝试默认地址，无完整地址不能提交配送。']}
 ],evidence:[{file:'v07-owner.js',symbol:'function addresses'},{file:'review.js',symbol:'address-edit'},{file:'review.js',symbol:'address-save'},{file:'v09-commerce.js',symbol:'function ownerCheckout'}],related:['U12','U22']},
 U33:{summary:'展示在售商品详情、规格价格及库存，通过选规格加购或立即购买。',sections:[
  {title:'商品与规格',items:['只从当前店铺可售商品查找；不存在或下架时提示暂未上架，图集、描述和规格库存来自商品配置。','页面展示默认规格价格和库存，选择规格弹层显示该规格价格、库存与图片；切换规格会把本次数量重置为1。']},
  {title:'购买与权益',items:['购买数量须在1至99及库存范围内，售罄或库存不足不能确认；加入购物车保存当前规格数量，立即购买生成结算草稿。','来自卡包的指定规格券可预选规格并在适用时带入结算；关注仅限登录且当前店铺存在的商品。','游客可浏览及加购，购买需登录；中建游客保留已选规格和数量，登录后重新核验再继续确认订单。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function detail'},{file:'v09-commerce.js',symbol:'function specSheet'},{file:'v10-owner-wallet.js',symbol:'const specOpen'},{file:'v24-customer.js',symbol:'const confirmSpec'}],related:['U05','U14','U22','U29','U39']},
 U34:{summary:'展示当前店铺付款单是否已支付成功，并进入关联订单。',sections:[
  {title:'结果判断',items:['仅查找当前项目的付款单，状态为已支付才展示支付成功及实际付款总额。','付款单不存在、跨项目或尚未支付时显示当前订单尚未支付，不通过打开本页改变付款状态。']},
  {title:'下一步',items:['查看订单使用该付款单第一笔订单编号进入订单详情；多笔预约或订单仍可在订单列表逐笔查看。','返回首页回到当前会所；钱包和微信支付都复用此结果页，钱包支付细目在订单详情和流水中查看。']}
 ],evidence:[{file:'v09-commerce.js',symbol:'function result'},{file:'v19-wallet-pay.js',symbol:'v19-wallet-pay'}],related:['U01','U23','U24','U30']},
 U35:{summary:'提交会所反馈，并查看本人反馈的处理与确认进度。',sections:[
  {title:'查看与提交',items:['游客先登录后查看或提交；列表仅取当前项目且属于当前会员的反馈，旧记录按账户昵称匹配。','反馈类型限建议、投诉、咨询、异常申诉；内容去除首尾空白后须非空且不超过1000字。']},
  {title:'工单状态',items:['提交创建待指派工单并显示在我的反馈中，保留时间及后续工作人员回复。','回复可展示处理人、时间、文本和合法图片附件；待用户确认状态出现确认已解决按钮，其他状态不显示该操作。']}
 ],evidence:[{file:'v11-owner.js',symbol:'function feedback'},{file:'v11-owner.js',symbol:'v11-feedback-submit'},{file:'mobile.js',symbol:'ticket-close'}],related:['U01','U02','U14']},
 U36:{summary:'按商品服务或店铺分类查看关注，并可取消关注或切换到已关注会所。',sections:[
  {title:'关注列表',items:['商品与服务页签从当前项目服务及可售商品中过滤已关注编号，展示对应图片、类别与价格。','店铺页签读取已关注且仍有效的项目；无关注记录时分别显示空提示。']},
  {title:'操作与演示数据',items:['点击商品或服务进入对应详情，取消关注更新关注状态；游客不能新增或取消商品、服务和店铺关注。','打开已关注店铺会切换项目、清理预约草稿并进入服务列表；不存在或未关注项目不能通过该操作打开。','首次演示会按项目补充少量商品服务及店铺关注，补充只执行一次；用户取消后重新进入或载入不会反复补回。']}
 ],evidence:[{file:'v11-owner.js',symbol:'function following'},{file:'v11-owner.js',symbol:'v11-open-followed-shop'},{file:'v12-owner.js',symbol:'function seedFollowing'},{file:'v13-owner.js',symbol:'const following=A.views.U36'}],related:['U05','U06','U12','U33']},
 U37:{summary:'按月份或具体日期浏览当前会所已发布的月历活动。',sections:[
  {title:'月历与列表',items:['只读取当前项目、显示位置为首页／活动日历且用途不是普通文章的已发布内容；按日期及开始时间排序。','无有效月份参数时显示本月，日历以周一开始；有活动日期显示最多3个标记，今天与选中日期分别标识。']},
  {title:'筛选与详情',items:['上一月、下一月及本月入口切换月份；点击日期只显示当天活动，查看整月清除单日限制。','活动卡进入对应详情并显示可预约或具体不可约原因；当月或当天无活动时展示对应空提示。','活动可见不等于可预约，服务排期、身份价格、时段结束和场地冲突均在活动详情及提交时复核。']}
 ],evidence:[{file:'v14-experience.js',symbol:'const eventRows'},{file:'v14-experience.js',symbol:'function calendar'},{file:'v14-experience.js',symbol:'function bookable'}],related:['U01','U07','U28']},
 U38:{summary:'以公开邀请链接展示赴约时间和地点，不提供核销凭证。',sections:[
  {title:'链接与展示',items:['邀请参数须为完整且格式有效的公开安排快照；缺失或解析失败时提示向邀请人索取完整链接。','展示邀请人、活动或服务名称、日期、开始结束时间及地点；地址链接打开地图导航。']},
  {title:'状态与权限',items:['本浏览器有对应预约记录时读取最新安排，预约取消或退款会展示失效提示；外部设备使用链接中的公开快照。','邀请函不包含订单联系人、核销二维码或可核销权限；查看邀请不会创建订单、付款或占用名额。','公开链接只能由本人已支付、待履约且日期未过的服务预约生成，分享入口的系统分享不可用时可复制链接。']}
 ],evidence:[{file:'v14-experience.js',symbol:'function parseInvitation'},{file:'v14-experience.js',symbol:'function resolveInvitation'},{file:'v14-experience.js',symbol:'function createInvitation'},{file:'v19-content.js',symbol:'U38:'}],related:['U01','U09','U28']},
 U39:{summary:'按项目使用既有会员验证码登录或中建普通顾客手机号授权，并返回原流程。',sections:[
  {title:'项目登录分支',items:['北京及中兴使用11位手机号和演示验证码登录；校验通过后使用当前项目演示会员，身份切换为会籍成人。','中建展示立即登录按钮，打开手机号授权弹层；确认授权建立或恢复普通顾客账号，身份为无会籍成人，不自动领取会籍权益。','中建授权取消、关闭或离开登录页后授权失效，必须重新发起；手机号授权是原型演示，不连接真实手机登录服务。']},
  {title:'返回与账户隔离',items:['预约和购买登录保留允许的返回页及参数；中建购买会保留选中商品、规格和数量，登录后再次校验，失效时退回原选择页并提示。','从中建我的进入可返回我的；暂不登录回原商品／购物车或首页，退出状态在该项目会话中保留。','从领券中心登录成功返回领券中心，但不会自动发券；中建普通顾客只可查看本人订单及绑定资产，不继承无持有人演示资产。']}
 ],evidence:[{file:'v16-adjustments.js',symbol:'function loginView'},{file:'v16-adjustments.js',symbol:'v16-member-login'},{file:'v24-customer.js',symbol:'function customerLogin'},{file:'v24-customer.js',symbol:'function completeCustomerLogin'},{file:'v46-shop-coupons.js',symbol:'function finishLogin'}],related:['U01','U07','U12','U22','U29','U33','U43']},
 U40:{summary:'查询本人本店储值余额、最近流水和储值适用商品。',sections:[
  {title:'账户与记录',items:['游客先登录；已登录会员读取当前项目与会员分别记账的钱包账户，最近流水只显示最新5条。','余额及流水不与其他会所共用；流水展示收入支出方向、交易时间、变动后余额和相关凭据或订单。']},
  {title:'使用说明与选购',items:['启用钱包时可进入储值适用商品视图，按本店配置商品分类列商品并进入详情；停用后保留已有余额和流水查询。','钱包余额仅用于本店适用商品，储值由工作人员线下收款确认后登记，本页不直接在线充值。','全部流水进入钱包流水页；适用分类为空时提示当前无支持分类，是否可支付仍以收银台整单及余额校验为准。']}
 ],evidence:[{file:'v19-wallet-ui.js',symbol:'function ownerWallet'},{file:'v19-wallet-ui.js',symbol:'function goods'},{file:'v19-wallet-ui.js',symbol:'function scopeInfo'},{file:'v19-wallet-model.js',symbol:'function account'}],related:['U12','U23','U33','U39','U41']},
 U41:{summary:'查询本人当前店铺的钱包交易流水，并按交易类型筛选。',sections:[
  {title:'流水来源',items:['游客显示登录入口；已登录仅展示当前店铺、当前会员的钱包流水，按记录写入顺序倒序排列。','顶部显示当前余额，记录展示交易类型、正负金额、交易时间、变动后余额以及存在的凭证、订单或备注。']},
  {title:'交易筛选',items:['全部、线下储值、储值消费、退款退回四种筛选仅改变当前列表，不改变钱包余额。','切换店铺重新初始化该店钱包页面筛选；无匹配记录时展示对应交易类型空提示。','退款退回由原支付订单退款生成并回到原钱包，不提供从流水页直接撤销消费或修改账目。']}
 ],evidence:[{file:'v19-wallet-ui.js',symbol:'function ownerRecords'},{file:'v19-wallet-ui.js',symbol:'v19-wallet-owner-filter'},{file:'v19-wallet-model.js',symbol:'function records'},{file:'v19-wallet-model.js',symbol:'function returnRefund'}],related:['U23','U30','U39','U40']},
 U42:{summary:'提供中建会所的商品浏览入口，游客可浏览并在购买时登录。',sections:[
  {title:'商城范围',items:['仅中建项目可展示商城；其他项目进入时提示先切换至中建会所。','商品取当前店铺在售目录并排除服务次卡，卡片展示图片、名称、分类及默认规格价格。']},
  {title:'浏览与购买',items:['点击商品进入商品详情，顶部购物车进入当前商城购物车；本页浏览不要求登录。','游客立即购买或购物车结算时进入既有登录页，已选规格及数量保留；登录顾客按商品及适用权益报价，不自动开通会员。']}
 ],evidence:[{file:'v24-customer.js',symbol:'function storeView'},{file:'v24-customer.js',symbol:'function requireLogin'},{file:'v24-customer.js',symbol:'function checkoutCart'}],related:['U01','U29','U33','U39']},
 U43:{summary:'领取当前店铺已发布、开启且允许用户自领的优惠券。',sections:[
  {title:'列表与资格',items:['仅显示当前项目未归档、已发布、开启且领取方式为用户领取的券；会籍自动赠送券和活动发放券不进入自领列表。','券面展示来源、兑换／代金／折扣类型、门槛、适用范围、有效期与领取资格；本店会员券要求属于本店、会籍未到期且绑定本店已发布会籍卡。','普通用户券允许本店普通账号领取，无需关联自动赠送的会籍卡；领取资格独立于营销券的会籍赠送关系。']},
  {title:'领取状态与提交',items:['有量库存不足显示已领完，限定领取时间显示尚未开始或已结束，固定使用期已过显示已过期；这些状态不显示可领取按钮。','游客按钮先登录，三店登录成功后均回到本店领券中心；中建点击取消登录也回领券中心，北京和紫京的登录返回入口回首页。登录本身不发券，需要再次点击立即领取。','禁止重复领取时已有资产即显示已领取；允许重复时仍须先用完或失效已有待使用、未生效券，再领取下一张。','每次领取1张并复核本店归属、资格、库存、渠道和有效期；成功同步扣减有量库存、生成本人资产并切到全部权益／待使用，持久化失败则回滚本次库存与资产。']},
  {title:'领取后使用',items:['已领取入口进入我的卡包；独立有效期的用户领取券供普通账号继续使用，通用或品类券先选择实际适用商品及服务。','已领券保存领取时的规则快照；原模板后续归档不删除历史资产，具体是否可用仍按资产期限、余额及订单抵扣校验。']}
 ],evidence:[{file:'v46-shop-coupons.js',symbol:'function available'},{file:'v46-shop-coupons.js',symbol:'function shopMember'},{file:'v46-shop-coupons.js',symbol:'function claimState'},{file:'v46-shop-coupons.js',symbol:'v46-coupon-claim'},{file:'v11-membership.js',symbol:'function grantCoupons'}],related:['U03','U05','U20','U39']}
});
})();
