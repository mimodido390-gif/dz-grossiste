const $ = s => document.querySelector(s);
let activeCategory = '';
const money = n => new Intl.NumberFormat('fr-DZ').format(n) + ' دج';
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function load(){
 const q=encodeURIComponent($('#search').value.trim());
 const cat=encodeURIComponent(activeCategory);
 const [pr,cr]=await Promise.all([fetch(`/api/products?q=${q}&category=${cat}`),fetch(`/api/channels?q=${q}&category=${cat}`)]);
 const products=await pr.json(), channels=await cr.json();
 $('#productCount').textContent=`${products.length} منتج`;
 $('#channelCount').textContent=`${channels.length} قناة`;
 $('#productList').innerHTML=products.length?products.map(p=>`<article class="product">${p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}">`:`<div class="channel-icon">📦</div>`}<div class="product-body"><h3>${esc(p.title)}</h3><div class="desc">${esc(p.description||p.channelName||'منتج بالجملة')}</div><div class="price">${money(p.price)}</div><a class="card-link" href="${esc(p.productUrl||p.channelUrl||'#')}" target="_blank" rel="noopener">شاهد المنتج على تلغرام ↗</a></div></article>`).join(''):'<div class="empty">لا توجد منتجات مطابقة حالياً. ستظهر المنتجات بعد إضافة القنوات وربط البوت.</div>';
 $('#channelList').innerHTML=channels.length?channels.map(c=>`<article class="channel"><div class="channel-icon">✈</div><div class="channel-body"><h3>${esc(c.name)}</h3><div class="desc">${esc(c.description||'قناة بيع بالجملة')} · ${esc(c.wilaya||'كل الجزائر')}</div><a class="card-link" href="${esc(c.url||'#')}" target="_blank" rel="noopener">زيارة القناة ↗</a></div></article>`).join(''):'<div class="empty">لم تتم إضافة قنوات بعد.</div>';
}
$('#searchForm').addEventListener('submit',e=>{e.preventDefault();load()});
document.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{activeCategory=activeCategory===b.dataset.cat?'':b.dataset.cat;load();document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('selected',x===b&&!!activeCategory));}));
load().catch(()=>{$('#productList').innerHTML='<div class="empty">تعذر تحميل البيانات. تأكد من تشغيل الخادم.</div>';});
