# 🛍️ ShopEZ — Full-Stack 4-Role E-Commerce & Inventory Platform

**ShopEZ** is a full-stack MERN (MongoDB, Express.js, React, Node.js) e-commerce web application featuring role-based access control across **Customers**, **Sellers**, **Administrators**, and **Delivery Partners**, complete with real-time stock tracking, low-stock reorder alerts, order lifecycle management, and platform analytics.

---

## ✨ Key Features

### 🔐 Authentication & Role-Based Authorization
* JWT-based authentication with protected API routes and role middleware (`customer`, `seller`, `admin`, `delivery`).
* Automatic Axios request interceptors for seamless session handling.
* Seller onboarding approval workflow gated by Administrator verification.

### 🛒 Customer Experience
* **Product Catalog:** Browse items with real-time keyword search and category filtering (`Electronics`, `Fashion`, `Home & Kitchen`, `Books`, `Groceries`).
* **Wishlist & Cart:** Save favorite items to a wishlist, manage cart quantities against live stock limits, and place Cash-on-Delivery (COD) orders.
* **Order Tracking & Returns:** Track order fulfillment stages (`Pending`, `Confirmed`, `Shipped`, `Out for Delivery`, `Delivered`) and request returns on delivered orders.

### 📦 Seller Inventory & Fulfillment Hub
* **Product & Stock Management:** Publish new listings, adjust inventory quantities with one-click controls, and delete products.
* **Low-Stock Alerts:** Automatic alert banners and table highlights whenever product stock drops to or below its configured reorder point.
* **Order Fulfillment:** Review incoming orders, update order statuses, and approve customer return requests.

### 🚚 Delivery Partner Portal
* View assigned customer deliveries with contact details and shipping addresses.
* Update live delivery statuses (`Out for Delivery` → `Delivered`).

### 📊 Administrator Dashboard & Analytics
* **KPI Metrics:** Track total platform revenue, total orders, active products, and low-stock item counts.
* **Data Visualization:** Interactive **Recharts** bar chart visualizing inventory stock distribution across product categories.
* **Platform Governance:** Approve or revoke Seller accounts and assign Delivery Partners to customer orders.

---

## 🛠️ Tech Stack

* **Frontend:** React (Vite), React Router DOM, Context API, Axios, Bootstrap 5, Lucide React Icons, Recharts, React Toastify
* **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), bcryptjs, CORS, dotenv
* **Database:** MongoDB Atlas & Mongoose ODM

---

## 📁 Project Structure

```text
shopez/
├── client/                  # Vite + React Frontend
│   ├── src/
│   │   ├── api/             # Axios instance with JWT interceptor
│   │   ├── components/      # Role-aware Navbar
│   │   ├── context/         # ShopContext (Auth & Cart state)
│   │   ├── pages/           # Home, Login, Register, Cart, MyOrders, Seller, Delivery, Admin
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/                  # Node + Express Backend
│   ├── config/              # MongoDB Atlas connection
│   ├── controllers/         # Auth, Product, Order, and Admin business logic
│   ├── middleware/          # JWT verification & role authorization
│   ├── models/              # Mongoose schemas (User, Product, Order)
│   ├── routes/              # REST API route definitions
│   ├── server.js
│   └── package.json
└── README.md