\# CodeAlpha E-commerce Store



A simple full stack e-commerce website built for the CodeAlpha Full Stack Development internship (Task 1).



\## Features



\- Product listings loaded from a database

\- Product details page

\- Shopping cart (add, remove, change quantity)

\- User registration and login (passwords are hashed with bcrypt, login uses JWT)

\- Order processing: logged-in users can check out and see their past orders



\## Tech Stack



\- \*\*Frontend:\*\* HTML, CSS, JavaScript

\- \*\*Backend:\*\* Node.js, Express.js

\- \*\*Database:\*\* SQLite (better-sqlite3)

\- \*\*Authentication:\*\* bcrypt, JSON Web Tokens



\## How to Run



1\. Install \[Node.js](https://nodejs.org)

2\. Download or clone this project

3\. Open a terminal in the project folder and run:



```

npm install

node server.js

```



4\. Open http://localhost:3000 in your browser



The database file is created automatically with 6 sample products the first time the server starts.



\## Project Structure



```

server.js        Express server and API routes

db.js            Database setup and sample products

public/          Frontend pages (index, product, cart, login, register, orders)

```



\## API Routes



| Method | Route | Description |

|--------|-------|-------------|

| GET | /api/products | List all products |

| GET | /api/products/:id | Get one product |

| POST | /api/register | Create an account |

| POST | /api/login | Login and get a token |

| POST | /api/orders | Place an order (login required) |

| GET | /api/orders | See your orders (login required) |



\## Author



jasperamutha

Built during the CodeAlpha Full Stack Development internship.

