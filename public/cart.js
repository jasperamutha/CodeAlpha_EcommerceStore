function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function addToCart(product) {
  const cart = getCart();
  const item = cart.find(i => i.id === product.id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }
  saveCart(cart);
  alert(product.name + ' added to cart!');
}

function updateCartCount() {
  const total = getCart().reduce((sum, i) => sum + i.qty, 0);
  const el = document.getElementById('cart-count');
  if (el) el.textContent = total;
}

// ---------- Login status in the header ----------
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
  window.location.href = '/';
}

function showAuthLinks() {
  const header = document.querySelector('header');
  if (!header) return;

  const box = document.createElement('span');
  const name = localStorage.getItem('userName');

  if (name) {
    box.innerHTML = 'Hello, ' + name +
      ' | <a href="/orders.html">My Orders</a>' +
      ' | <a href="#" onclick="logout(); return false;">Logout</a>';
  } else {
    box.innerHTML = '<a href="/login.html">Login</a> | <a href="/register.html">Register</a>';
  }

  header.appendChild(box);
}

updateCartCount();
showAuthLinks();
