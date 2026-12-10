
const $ = s => document.querySelector(s);
let activeCategory = '';
let allProducts = [];

const money = n =>
  new Intl.NumberFormat('fr-DZ').format(Number(n || 0)) + ' دج';

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));
}

function safeUrl(url) {
  try {
    const u = new URL(url, location.origin);
    return ['https:', 'http:'].includes(u.protocol) ? esc(u.href) : '#';
  } catch {
    return '#';
  }
}

function render() {
  const q = $('#search').value.trim().toLowerCase();

  const products = allProducts.filter(p => {
    const content = `${p.title || ''} ${p.description || ''}`.toLowerCase();
    const matchesSearch = !q || content.includes(q);
    const matchesCategory =
      !activeCategory || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  $('#productCount').textContent = `${products.length} منتج`;

  $('#productList').innerHTML = products.length
    ? products.map(p => `
      <article class="product">
        ${p.image
          ? `<img src="${safeUrl(p.image)}" alt="${esc(p.title)}">`
          : '<div class="channel-icon">📦</div>'}
        <div class="product-body">
          <h3>${esc(p.title)}</h3>
          <div class="desc">${esc(p.description || 'منتج بالجملة')}</div>
          <div class="price">${money(p.price)}</div>
          <a class="card-link" href="${safeUrl(p.telegramLink)}"
             target="_blank" rel="noopener">
            شاهد المنتج على تلغرام ↗
          </a>
        </div>
      </article>
    `).join('')
    : '<div class="empty">لا توجد منتجات حالياً.</div>';

  const channelMap = new Map();

  allProducts.forEach(p => {
    if (!p.telegramLink) return;

    try {
      const u = new URL(p.telegramLink);
      const username = u.pathname.split('/')[1];
      if (username && !channelMap.has(username)) {
        channelMap.set(username, {
          name: '@' + username,
          url: 'https://t.me/' + username
        });
      }
    } catch {}
  });

  const channels = [...channelMap.values()];

  $('#channelCount').textContent = `${channels.length} قناة`;

  $('#channelList').innerHTML = channels.length
    ? channels.map(c => `
      <article class="channel">
        <div class="channel-icon">✈</div>
        <div class="channel-body">
          <h3>${esc(c.name)}</h3>
          <div class="desc">قناة بيع بالجملة</div>
          <a class="card-link" href="${safeUrl(c.url)}"
             target="_blank" rel="noopener">
            زيارة القناة ↗
          </a>
        </div>
      </article>
    `).join('')
    : '<div class="empty">لم تتم إضافة قنوات بعد.</div>';
}

async function load() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('تعذر تحميل المنتجات');

    allProducts = await response.json();
    render();
  } catch (error) {
    console.error(error);
    $('#productList').innerHTML =
      '<div class="empty">تعذر تحميل المنتجات. تحقق من تشغيل الخادم.</div>';
  }
}

$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  render();
});

$('#search').addEventListener('input', render);

document.querySelectorAll('[data-cat]').forEach(button => {
  button.addEventListener('click', () => {
    activeCategory =
      activeCategory === button.dataset.cat ? '' : button.dataset.cat;

    document.querySelectorAll('[data-cat]').forEach(b => {
      b.classList.toggle(
        'selected',
        b.dataset.cat === activeCategory && !!activeCategory
      );
    });

    render();
  });
});

load();
