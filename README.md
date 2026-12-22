# Forever – Full Stack MERN E-Commerce Website 🛍️

A modern, full-stack e-commerce platform built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. Forever provides a complete online shopping experience with secure authentication, product management, shopping cart, order processing, and online payment integration.

The project consists of three main applications:
- Customer-facing shopping website.
- Dedicated admin dashboard.
- Backend REST API.

## 🌐 Live Demo

| Application | Live Link |
|---|---|
| Customer Frontend | [Visit Forever Store](https://forever-frontend-two-iota.vercel.app/) |
| Admin Dashboard | [Visit Admin Panel](https://forever-admin-nu-seven.vercel.app/add) |
| Backend API | [Backend Deployment](https://forever-backend-peach-eta.vercel.app/) |

**GitHub Repository:** [E-commerce-App](https://github.com/kumar-sudhakar/E-commerce-App)

## 🚀 Features

### 👤 Customer Features
- User registration and login.
- Secure authentication using JWT.
- Password encryption using bcrypt.
- Browse and explore products.
- Search and filter products.
- View detailed product information and available sizes.
- Add products to the shopping cart.
- Update product quantities and remove cart items.
- Buy Now functionality.
- Secure checkout process.
- Cash on Delivery (COD).
- Online payments using Razorpay.
- View order history and order status.

### 🛠️ Admin Dashboard
- Secure admin login.
- Add new products.
- Update existing products.
- Delete products.
- Upload product images using Cloudinary.
- View customer orders.
- Manage and update order statuses.
- Monitor order and payment details.

### 🔐 Security
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected customer and admin routes.
- Environment variables for sensitive credentials.
- Server-side Razorpay payment signature verification.

## 🧑‍💻 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Requests | Axios, REST API |
| Image Storage | Cloudinary |
| Payment Gateway | Razorpay |
| Notifications | React Toastify |
| Development Tools | Vite, Git, GitHub |
| Deployment | Vercel |

## 📁 Project Structure

```text
E-commerce-App/
│
├── frontend/              # Customer-facing React application
│   ├── src/
│   ├── public/
│   └── package.json
│
├── admin/                 # Admin dashboard
│   ├── src/
│   └── package.json
│
├── backend/               # Express.js REST API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── .gitignore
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
```

### 3. Start the Backend

```bash
npm run server
```

### 4. Install and Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

### 5. Install and Start the Admin Panel

Open another terminal:

```bash
cd admin
npm install
```

Create a `.env` file inside the admin folder:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Start the admin panel:

```bash
npm run dev
```

## 💳 Payment Integration

Forever supports the following payment methods:

- **Cash on Delivery (COD):** Customers can place orders and pay upon delivery.
- **Razorpay:** Online payment integration with server-side payment signature verification.

Payment gateways require valid API credentials configured in the backend environment variables. Use test mode credentials during development.

## ☁️ Deployment

The project applications are deployed on **Vercel**:

- Frontend: Vercel
- Admin Dashboard: Vercel
- Backend API: Vercel

Configure the required environment variables in the respective Vercel project settings before deployment. Ensure the backend allows requests from the deployed frontend and admin domains through CORS.

## 🔑 Environment Variables and Security

Never upload `.env` files or expose API secrets on GitHub.

Add the following to `.gitignore`:

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
```

Use `.env.example` files with placeholder values to document the required configuration without exposing actual credentials.

## 📸 Screenshots

Screenshots of the following application sections can be added here:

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

- Building a full-stack MERN application.
- Developing RESTful APIs using Express.js.
- Integrating React applications with MongoDB.
- Implementing JWT authentication and bcrypt password hashing.
- Managing application state and shopping cart functionality.
- Integrating third-party payment gateways.
- Creating protected admin routes and dashboards.
- Managing product images using Cloudinary.
- Processing orders and verifying online payments.
- Deploying frontend, backend, and admin applications using Vercel.

## 👨‍💻 Developer

**Sudhakar Kumar**

- GitHub: [kumar-sudhakar](https://github.com/kumar-sudhakar)
- LinkedIn: [Sudhakar Kumar](https://www.linkedin.com/in/sudhakar-kumar-a23268349/)
- LeetCode: [Sudhakar_Kumar_18](https://leetcode.com/u/Sudhakar_Kumar_18/)

---

⭐ If you like this project, consider giving it a star!

**Forever – Making Online Shopping Simple.**
