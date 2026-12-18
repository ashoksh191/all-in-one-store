const products = [
  { id: 1, name: 'The Weekend Tote', category: 'Accessories', price: 42, badge: 'Bestseller', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80' },
  { id: 2, name: 'Sunday Ceramic Vase', category: 'Home', price: 36, badge: 'Small batch', image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80' },
  { id: 3, name: 'Everyday Headphones', category: 'Tech', price: 89, badge: 'Good sound', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { id: 4, name: 'Cloud Knit Sweater', category: 'Clothing', price: 78, badge: 'Just in', image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80' },
  { id: 5, name: 'Slow Morning Candle', category: 'Lifestyle', price: 28, badge: '', image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80' },
  { id: 6, name: 'Little Things Tray', category: 'Home', price: 32, badge: '', image: 'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=800&q=80' },
  { id: 7, name: 'Pocket Film Camera', category: 'Tech', price: 64, badge: 'A new favorite', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80' },
  { id: 8, name: 'Good Day Cap', category: 'Clothing', price: 30, badge: '', image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80' }
];

let activeCategory = 'All';
let cart = [];
const grid = document.querySelector('#product-grid');
const searchInput = document.querySelector('#search-input');
const sortSelect = document.querySelector('#sort-select');
const cartDrawer = document.querySelector('#cart-drawer');
const cartOverlay = document.querySelector('#cart-overlay');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = products.filter((product) => {
    const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
    const matchesQuery = `${product.name} ${product.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
  if (sortSelect.value === 'low') visible = [...visible].sort((a, b) => a.price - b.price);
  if (sortSelect.value === 'high') visible = [...visible].sort((a, b) => b.price - a.price);

  document.querySelector('#empty-state').hidden = visible.length > 0;
  grid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <button class="quick-add" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button>
      </div>
      <div class="product-info"><span class="product-name">${product.name}</span><span class="product-price">${money.format(product.price)}</span><span class="product-category">${product.category}</span></div>
    </article>`).join('');
}

function renderCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  document.querySelector('#cart-count').textContent = count;
  document.querySelector('#drawer-count').textContent = `(${count})`;
  document.querySelector('#cart-subtotal').textContent = money.format(subtotal);
  document.querySelector('#cart-empty').hidden = count > 0;
  document.querySelector('#cart-footer').hidden = count === 0;
  document.querySelector('#cart-items').innerHTML = cart.map((item) => `
    <div class="cart-item">
      <img src="${item.image}" alt="" />
      <div><p class="cart-item-title">${item.name}</p><span class="cart-item-category">${item.category}</span>
        <div class="quantity-controls"><button data-quantity="${item.id}" data-change="-1" aria-label="Remove one ${item.name}">−</button><span>${item.quantity}</span><button data-quantity="${item.id}" data-change="1" aria-label="Add one ${item.name}">+</button></div>
      </div><span class="cart-item-price">${money.format(item.price * item.quantity)}</span>
    </div>`).join('');
}

function setCartOpen(open) {
  cartDrawer.classList.toggle('open', open);
  cartDrawer.setAttribute('aria-hidden', String(!open));
  cartOverlay.hidden = !open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) document.querySelector('#cart-close').focus();
}

document.querySelector('#filter-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  activeCategory = button.dataset.filter;
  document.querySelectorAll('.filter-button').forEach((filter) => filter.classList.toggle('active', filter === button));
  renderProducts();
});

document.querySelectorAll('[data-category], [data-nav-category]').forEach((link) => {
  link.addEventListener('click', () => {
    activeCategory = link.dataset.category || link.dataset.navCategory;
    document.querySelectorAll('.filter-button').forEach((filter) => filter.classList.toggle('active', filter.dataset.filter === activeCategory));
    renderProducts();
  });
});

searchInput.addEventListener('input', renderProducts);
sortSelect.addEventListener('change', renderProducts);
grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const product = products.find((item) => item.id === Number(button.dataset.add));
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  renderCart();
  button.textContent = '✓';
  window.setTimeout(() => { if (button.isConnected) button.textContent = '+'; }, 900);
});

document.querySelector('#cart-items').addEventListener('click', (event) => {
  const button = event.target.closest('[data-quantity]');
  if (!button) return;
  const item = cart.find((product) => product.id === Number(button.dataset.quantity));
  item.quantity += Number(button.dataset.change);
  if (item.quantity <= 0) cart = cart.filter((product) => product.id !== item.id);
  renderCart();
});

document.querySelector('#cart-open').addEventListener('click', () => setCartOpen(true));
document.querySelector('#cart-close').addEventListener('click', () => setCartOpen(false));
cartOverlay.addEventListener('click', () => setCartOpen(false));
document.querySelector('#keep-shopping').addEventListener('click', () => setCartOpen(false));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setCartOpen(false); });
document.querySelector('#checkout-button').addEventListener('click', () => window.alert('Thanks for trying Gather & Goods! Connect a payment provider to enable real checkout.'));
document.querySelector('#newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#newsletter-message').textContent = 'You’re on the list. Check your inbox for a little welcome treat!';
  event.currentTarget.reset();
});

renderProducts();
renderCart();
