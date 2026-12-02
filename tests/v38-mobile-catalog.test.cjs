const test=require('node:test'),assert=require('node:assert/strict'),load=require('./helpers/load.cjs');
const cardIds=html=>[...html.matchAll(/class="v38-catalog-card[^"]*" href="#\/U06\?id=([^\"]+)"/g)].map(m=>m[1]);

test('今日可约与会所生活更多页使用暖色双列卡片并保留真实服务详情',()=>{
 const {A,go}=load();
 for(const kind of ['today','content']){
  const rows=A.v05.list(kind),html=go('U18?kind='+kind);
  assert.match(html,/class="v38-catalog-shell/);
  assert.match(html,/data-form="v38-catalog-search"/);
  assert.match(html,/data-action="v38-catalog-sort"/);
  assert.match(html,/class="v38-catalog-grid/);
  assert.deepEqual(cardIds(html),Array.from(rows,s=>s.id));
  assert.ok(rows.every(s=>html.includes(A.ownerUI.imageFor(s))));
  assert.match(html,/\/U06\?id=/);
  assert.doesNotMatch(html,/已售|销量|含价格版|不含价格对客版/);
 }
 assert.match(go('U18?kind=today'),/v27-nav-title[^>]*>今日可约<\/h2>/);
 assert.match(go('U18?kind=content'),/v27-nav-title[^>]*>会所生活<\/h2>/);
});

test('目录搜索只筛当前服务类别并支持恢复全部结果',()=>{
 const {A,go}=load();A.S.project='bj';
 const all=Array.from(A.v05.list('today'),s=>s.id);go('U18?kind=today');
 A.forms['v38-catalog-search']({kind:'today',q:'私教'});
 const filtered=cardIds(go('U18?kind=today'));
 assert.ok(filtered.length>0);assert.ok(filtered.every(id=>A.service(id).kind.includes('私教')));
 A.forms['v38-catalog-search']({kind:'content',q:'不存在的内容'});
 assert.deepEqual(cardIds(go('U18?kind=today')),filtered);
 A.actions['v38-catalog-clear']({kind:'today'});
 assert.deepEqual(cardIds(go('U18?kind=today')),all);
});

test('目录价格排序可切换升降序，列表视图按钮生效',()=>{
 const {A,go}=load();A.S.project='bj';go('U18?kind=today');
 const rows=A.v05.list('today'),price=s=>A.offer(s).amount??Infinity;
 A.actions['v38-catalog-sort']({kind:'today',sort:'price'});
 assert.deepEqual(cardIds(go('U18?kind=today')),[...rows].sort((a,b)=>price(a)-price(b)).map(s=>s.id));
 A.actions['v38-catalog-sort']({kind:'today',sort:'price'});
 assert.deepEqual(cardIds(go('U18?kind=today')),[...rows].sort((a,b)=>price(b)-price(a)).map(s=>s.id));
 A.actions['v38-catalog-view']({kind:'today'});
 assert.match(go('U18?kind=today'),/class="v38-catalog-grid list-view/);
});
