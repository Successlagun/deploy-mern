# SuccessMart

A full-stack e-commerce web application built with the **MERN stack** (MongoDB, Express, React, Node.js). Features user authentication, a product catalog, a shopping cart, and a mock Stripe-style checkout flow.

##  Features

-  **JWT authentication** (signup, login, protected routes)
-  **Shopping cart** with localStorage persistence
-  **Product catalog** with category filtering and detail pages
-  **Admin inventory dashboard** for product, pricing, and stock management
-  **Nepali rupee (NPR) pricing** throughout the store and checkout
-  **Mock payment flow** that simulates Stripe-style card validation (no Stripe account needed)
-  **Order history** with order detail pages
-  **MongoDB persistence** with MongoDB Compass for local database management
-  **Responsive design** with a clean, warm aesthetic

Successful checkouts reduce product stock and are rejected when inventory is insufficient.

##  Tech Stack

**Backend**
- Node.js + Express (REST API)
- MongoDB (official Node.js driver; no Mongoose)
- JWT for authentication
- bcryptjs for password hashing
- CORS, Morgan for middleware

**Frontend**
- React 18 (with Vite for fast dev/build)
- React Router for client-side routing
- Axios for API calls
- Context API for auth and cart state

## Quick Start

### Prerequisites
- Node.js 18 or newer and npm
- For the local option below, MongoDB Community Server and MongoDB Compass. Compass is the viewer; Community Server runs the database.

### First-time setup

Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) for Windows and [MongoDB Compass](https://www.mongodb.com/try/download/compass). If the server installer offers to install MongoDB as a Windows service, leave that option enabled.

Open Compass and connect to:

```text
mongodb://127.0.0.1:27017
```

Compass is only the management app; MongoDB Community Server must be running for this connection to work.

Open the project folder in VS Code. In the first terminal, install the backend dependencies and create its local configuration:

```powershell
cd server
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Open `server/.env` and set `MONGODB_URI` to:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/shopmern
```

Then, in that same terminal, seed the sample products and start the API:

```powershell
npm run seed
npm start
```

Keep this terminal open. The API runs at http://localhost:5000. The seed command updates sample product photos and NPR prices, adds new sample products without deleting products, converts legacy mock orders to NPR, and can be safely run again.

Open a **second terminal** in the project folder and install and start the frontend:

```powershell
cd client
npm install
npm run dev
```

Keep this terminal open too. Open the URL printed by Vite, usually http://localhost:5173. Do not open `client/index.html` directly.

### Running it again

Each time you run the app, open two terminals at the project folder. Run these commands in the first terminal:

```powershell
cd server
npm start
```

Run these commands in the second terminal:

```powershell
cd client
npm run dev
```

Run each command from its matching folder: the project root does not have a `package.json`. You do not need to reinstall dependencies each time. Keep both terminals open and stop either server with `Ctrl+C` in its terminal.

### Try it out

1. Browse the product catalog on the home page
2. Click any product to see its detail page
3. Add items to your cart
4. Click "Checkout" (you'll be prompted to sign up first)
5. Use a test card like `4242 4242 4242 4242` (any card NOT ending in `0000` will succeed)
6. Cards ending in `0000` are declined to demo the failure path
7. View your order in the "Orders" tab

### Set up an administrator

Admin access is granted from the backend, not through public signup. First create an ordinary account using the store's Sign up page. Then open another PowerShell terminal in the project folder and run:

```powershell
cd server
npm run make-admin -- your-email@example.com
```

Replace the example address with the exact email used for the account. Log out and use the website's **Admin login** button to sign in with that account. The dashboard is at http://localhost:5173/admin. The API independently checks the account's MongoDB admin role on every request. To revoke access, set that user's `isAdmin` field to `false` in the `users` collection in MongoDB Compass.

The dashboard shows product count, total units, low stock (5 or fewer), and out-of-stock items. Administrators can add, edit, and remove products, including image URLs, NPR price, and stock quantity.

## 📂 Project Structure

```
mern-ecommerce/
├── server/                     # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # Native MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Product.js
│   │   │   └── Order.js
│   │   ├── routes/
│   │   │   ├── auth.js         # Signup, login
│   │   │   ├── products.js     # Product listing and detail
│   │   │   ├── orders.js       # Checkout and order history
│   │   │   └── admin.js        # Protected catalog management
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT verification
│   │   ├── utils/
│   │   │   ├── seed.js         # Manual seed script
│   │   │   ├── productValidation.js
│   │   │   └── promote-admin.js
│   │   └── index.js            # Server entry point
│   ├── package.json
│   └── .env.example
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProductCard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Admin.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Orders.jsx
│   │   │   └── OrderDetail.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── api/
│   │   │   └── client.js       # Axios instance with JWT interceptor
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
└── README.md
```

##  API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | No | Health check, returns DB mode |
| `POST` | `/api/auth/signup` | No | Create a new account |
| `POST` | `/api/auth/login` | No | Log in, returns JWT |
| `GET` | `/api/products` | No | List all products (filter by `?category=`) |
| `GET` | `/api/products/:id` | No | Get a single product |
| `GET` | `/api/orders` | Yes | List current user's orders |
| `POST` | `/api/orders/checkout` | Yes | Place a new order with mock payment |
| `GET` | `/api/orders/:id` | Yes | Get a specific order |
| `GET` | `/api/admin/products` | Admin | List products and current stock |
| `POST` | `/api/admin/products` | Admin | Add a product |
| `PUT` | `/api/admin/products/:id` | Admin | Update product details and stock |
| `DELETE` | `/api/admin/products/:id` | Admin | Remove a product |

##  Mock Payment Behavior

The checkout intentionally mimics Stripe's test-mode pattern. Card validation rules:

- Cards ending in `0000` are **declined** (use to test the failure path)
- Cards with fewer than 12 digits are **rejected as invalid**
- Any other card number is **accepted**

This makes the demo fully interactive without requiring a real Stripe account or API keys.

## MongoDB Configuration

**MongoDB Atlas (cloud)**: Alternatively, create a cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) and put its connection string in `MONGODB_URI`.

**Local MongoDB with Compass**: Install MongoDB Community Server and Compass. Compass connects to the local server at `mongodb://127.0.0.1:27017`; set `MONGODB_URI=mongodb://127.0.0.1:27017/shopmern` for the app. In Compass, refresh the connection after running the seed command to see the `shopmern` database and its collections.

The backend uses only MongoDB through the official Node.js driver. `MONGODB_URI` is required; the API stops with an error if it is missing or MongoDB cannot be reached.

##  Roadmap

- [ ] Real Stripe integration (test mode)
- [ ] Image uploads
- [ ] Product reviews and ratings
- [ ] Search bar with autocomplete
- [ ] Wishlist
- [ ] Email order confirmations

##  License

MIT

##  About


