const Database = require('better-sqlite3');
const db = new Database('store.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    qty INTEGER NOT NULL
  );
`);

const count = db.prepare('SELECT COUNT(*) AS total FROM products').get().total;

if (count === 0) {
  const insert = db.prepare(
    'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)'
  );
  insert.run('Wireless Headphones', 'Comfortable headphones with clear sound.', 1999, '🎧');
  insert.run('Smart Watch', 'Track your steps and get notifications.', 2999, '⌚');
  insert.run('Backpack', 'Strong backpack with space for a laptop.', 1499, '🎒');
  insert.run('Running Shoes', 'Light shoes for daily running.', 2499, '👟');
  insert.run('Water Bottle', 'Steel bottle that keeps drinks cold.', 599, '🧴');
  insert.run('Sunglasses', 'Stylish glasses with UV protection.', 799, '🕶️');
}

module.exports = db;
