
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
const PORT = 3000;
const SECRET = 'codealpha_secret_key_change_me';

app.use(express.json());
app.use(express.static('public'));

// ---------- Check that the user is logged in ----------
function requireLogin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Please login first' });
  }
}

// ---------- Test ----------
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

// ---------- Products ----------
app.get('/api/products', (req, res) => {
  const products = db.prepare('SELECT * FROM products').all();
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

// ---------- Register ----------
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please fill all fields' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const cleanEmail = email.toLowerCase().trim();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    return res.status(400).json({ message: 'This email is already registered' });
  }

  const hash = await bcrypt.hash(password, 10);
  db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)')
    .run(name.trim(), cleanEmail, hash);

  res.json({ message: 'Registered successfully' });
});

// ---------- Login ----------
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter email and password' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!user) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  const token = jwt.sign({ id: user.id, name: user.name }, SECRET, { expiresIn: '7d' });
  res.json({ token, name: user.name });
});

// ---------- Place an order ----------
app.post('/api/orders', requireLogin, (req, res) => {
  const items = req.body.items;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty' });
  }

  // Take prices from the database, not from the browser
  let total = 0;
  const lines = [];

  for (const item of items) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.id);
    const qty = parseInt(item.qty);

    if (!product || !qty || qty < 1) {
      return res.status(400).json({ message: 'Invalid item in cart' });
    }

    total += product.price * qty;
    lines.push({ product, qty });
  }

  // Save the order and its items together
  const saveOrder = db.transaction(() => {
    const result = db.prepare('INSERT INTO orders (user_id, total) VALUES (?, ?)')
      .run(req.user.id, total);
    const orderId = result.lastInsertRowid;

    const insertItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)'
    );
    for (const line of lines) {
      insertItem.run(orderId, line.product.id, line.product.name, line.product.price, line.qty);
    }
    return orderId;
  });

  const orderId = saveOrder();
  res.json({ message: 'Order placed', orderId, total });
});

// ---------- My orders ----------
app.get('/api/orders', requireLogin, (req, res) => {
  const orders = db.prepare(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC'
  ).all(req.user.id);

  for (const order of orders) {
    order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  }

  res.json(orders);
});

app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});