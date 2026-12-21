# Forever – Full Stack MERN E-Commerce Website 🛍️

A modern, full-stack e-commerce web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. Forever provides a complete online shopping experience with secure user authentication, product management, shopping cart, order processing, and online payment integration.

The project includes a customer-facing frontend, a backend REST API, and a dedicated admin dashboard for managing products and orders.

## 🚀 Features

### 👤 User Features
- User registration and login.
- Secure authentication using JWT.
- Password encryption using bcrypt.
- Browse and explore products.
- Search and filter products.
- View product details and available sizes.
- Add products to the shopping cart.
- Update product quantities.
- Secure checkout process.
- Place Cash on Delivery (COD) orders.
- Online payment integration using Razorpay and Stripe.
- View order history and order status.

### 🛠️ Admin Dashboard
- Secure admin login.
- Add new products.
- Update existing products.
- Delete products.
- Upload product images using Cloudinary.
- View all customer orders.
- Manage and update order statuses.
- Monitor order and payment details.

### 🔐 Security
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected customer and admin routes.
- Environment variables for sensitive credentials.
- Server-side payment signature verification for Razorpay.

## 🧑‍💻 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Requests | Axios, REST API |
| Image Storage | Cloudinary |
| Payments | Razorpay, Stripe |
| Notifications | React Toastify |
| Development Tools | Vite, Git, GitHub |

## 📁 Project Structure

```text
E-commerce-App/
│
├── Frontend/          # Customer-facing React application
│   ├── src/
│   ├── public/
│   └── package.json
│
├── admin/             # Admin dashboard
│   ├── src/
│   └── package.json
│
├── backend/           # Express.js REST API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/kumar-sudhakar/E-commerce-App.git
cd E-commerce-App
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
```

### 3. Start the Backend

```bash
npm run server
```

### 4. Install and Start Frontend

Open a new terminal:

```bash
cd Frontend
npm install
```

Create a `.env` file inside Frontend:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

### 5. Install and Start Admin Panel

Open another terminal:

```bash
cd admin
npm install
```

Create a `.env` file inside admin:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Start the admin panel:

```bash
npm run dev
```

## 💳 Payment Integration

Forever supports multiple payment methods:

- **Cash on Delivery (COD):** Customers can place orders and pay upon delivery.
- **Razorpay:** Online payments with server-side payment signature verification.
- **Stripe:** Online payment integration through Stripe Checkout.

Payment gateways require valid API credentials configured in the backend environment variables. Use test mode credentials while developing.

## 🔑 Environment Variables

Never upload your `.env` files or expose API secrets on GitHub.

Add the following to `.gitignore`:

```gitignore
node_modules/
.env
.env.*
dist/
```

Keep `.env.example` files with placeholder values if you want to document the required configuration.

## 📸 Screenshots

Add screenshots of your project here:

- Home Page
- Product Listing Page
- Product Details Page
- Shopping Cart
- Checkout Page
- Admin Dashboard
- Product Management
- Order Management

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Building a complete MERN stack application.
- Developing RESTful APIs using Express.js.
- Connecting React applications with a MongoDB database.
- Implementing JWT authentication and bcrypt password hashing.
- Managing application state and shopping cart functionality.
- Integrating third-party payment gateways.
- Creating protected admin routes and dashboard functionality.
- Managing product images using Cloudinary.
- Handling orders and payment verification.

## 👨‍💻 Developer

**Sudhakar Kumar**

- GitHub: [kumar-sudhakar](https://github.com/kumar-sudhakar)
- LinkedIn: [Sudhakar Kumar](https://www.linkedin.com/in/sudhakar-kumar-a23268349/)
- LeetCode: [Sudhakar_Kumar_18](https://leetcode.com/u/Sudhakar_Kumar_18/)

---

⭐ If you like this project, consider giving it a star!

**Forever – Making Online Shopping Simple.**
