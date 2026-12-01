// ===== DATA =====
let products = [];   // products from the backend
let cart = [];       // items the customer added

// ===== 1. LOAD PRODUCTS FROM BACKEND =====
async function loadProducts() {
  const list = document.getElementById('product-list');
  try {
    const response = await fetch('/api/products');   // ask the backend
    products = await response.json();                // get the list
    showProducts('All');
  } catch (error) {
    list.innerHTML = '<p class="loading">❌ Could not load products. Is the server running?</p>';
  }
}

// ===== 2. SHOW PRODUCTS (with filter) =====
function showProducts(category) {
  const list = document.getElementById('product-list');
  const filtered = category === 'All' ? products : products.filter(p => p.category === category);

  list.innerHTML = filtered.map(p => `
    <div class="product-card">
      <img src="${p.image}" alt="${p.name}"
           onerror="this.src='https://placehold.co/300x220/8B4513/F8F3EC?text=Leather'">
      <span class="category">${p.category}</span>
      <h3>${p.name}</h3>
      <p class="price">Rs. ${p.price.toLocaleString()}</p>
      <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  `).join('');
}

// ===== 3. FILTER BUTTONS =====
document.querySelectorAll('.filter-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    showProducts(button.dataset.category);
  });
});

// ===== 4. ADD / REMOVE CART =====
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  }
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
}

// ===== 5. SHOW CART =====
function renderCart() {
  const cartList = document.getElementById('cart-items');

  if (cart.length === 0) {
    cartList.innerHTML = '<li class="empty">Your cart is empty.</li>';
  } else {
    cartList.innerHTML = cart.map(item => `
      <li>
        <span>${item.name} × ${item.qty}</span>
        <span>
          Rs. ${(item.price * item.qty).toLocaleString()}
          <button class="remove-btn" onclick="removeFromCart(${item.id})">✕</button>
        </span>
      </li>
    `).join('');
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cart-total').textContent = total.toLocaleString();
  document.getElementById('cart-count').textContent = count;
}

// ===== 6. PLACE ORDER (send to backend) =====
document.getElementById('order-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = document.getElementById('order-message');
  const button = document.getElementById('order-btn');

  if (cart.length === 0) {
    message.style.color = '#c0392b';
    message.textContent = '🛒 Your cart is empty! Add some products first.';
    return;
  }

  const order = {
    name: document.getElementById('customer-name').value,
    phone: document.getElementById('customer-phone').value,
    address: document.getElementById('customer-address').value,
    items: cart,
    total: cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  };

  button.disabled = true;               // stop double orders
  button.textContent = 'Placing order...';

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    const data = await response.json();

    message.style.color = response.ok ? 'green' : '#c0392b';
    message.textContent = data.message;

    if (response.ok) {
      cart = [];
      renderCart();
      event.target.reset();
    }
  } catch (error) {
    message.style.color = '#c0392b';
    message.textContent = '❌ Something went wrong. Please try again.';
  }

  button.disabled = false;
  button.textContent = 'Place Order';
});

// ===== START =====
loadProducts();