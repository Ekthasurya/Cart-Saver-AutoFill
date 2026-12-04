# 🛒 Cart Saver & Auto-Fill

**A Smart Shopping Assistant — Save Products, Track Prices, Find Coupons, and Simplify Checkout.**

Cart Saver & Auto-Fill is a full-stack shopping assistant designed to make online shopping easier and smarter. It allows users to save products from supported shopping websites, manage their wishlist, discover coupon recommendations, track savings, and manage shopping activity through a dedicated web dashboard.

The project consists of a Chrome Extension, a React Web Dashboard, and a Node.js/Express Backend.

## ✨ Features

### 🛍️ Chrome Extension
- Save products from supported shopping websites.
- Manage saved shopping cart items.
- Add products to your wishlist.
- Detect checkout form fields.
- Assist with checkout form auto-fill.
- Access shopping information directly from the browser.

### 📊 Web Dashboard
- User registration and login.
- Dashboard overview with shopping statistics.
- Manage saved cart products.
- Manage wishlist products.
- Set wishlist target prices.
- View and apply coupon recommendations.
- Calculate potential coupon discounts.
- Track monthly spending.
- Analyze category-based spending.
- Record coupon and price-drop savings.
- View and manage savings records.
- Manage account settings.

### ⚙️ Backend
- RESTful APIs using Express.js.
- JWT-based authentication.
- MongoDB database integration.
- User-specific cart and wishlist management.
- Coupon application and recommendation APIs.
- Shopping analytics and savings management.
- Automated price-tracking scheduler.

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | UI styling |
| Redux Toolkit | State management |
| React Router | Client-side routing |
| Axios | API communication |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| Chrome Extension APIs | Browser integration |
| Recharts | Analytics visualization |
| Lucide React | Icons |

## 📁 Project Structure

```text
Cart-Saver-AutoFill/
│
├── extension/
│   ├── manifest.json
│   ├── popup/
│   ├── background/
│   ├── content/
│   └── ...
│
├── dashboard/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── jobs/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Google Chrome
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Ekthasurya/Cart-Saver-AutoFill.git

cd Cart-Saver-AutoFill
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Add any other environment variables required by your backend integrations.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Dashboard Setup

Open another terminal:

```bash
cd dashboard

npm install
```

Configure the dashboard API base URL to point to your backend.

For local development:

```text
http://localhost:5000/api
```

For production:

```text
https://cart-saver-autofill.onrender.com/api
```

Start the dashboard:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

### 4. Chrome Extension Setup

1. Open Google Chrome.
2. Visit `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the project's `extension` folder.
6. Pin the extension to your Chrome toolbar.

The extension is ready to use.

## 🌐 Deployment

| Component | Platform | Deployment |
|---|---|---|
| Backend | Render | https://cart-saver-autofill.onrender.com |
| Web Dashboard | Vercel | https://cart-saver-auto-fill.vercel.app |
| Chrome Extension | Local Chrome installation | Developer mode |

**Production configuration:**

- Configure the backend environment variables on Render.
- Configure MongoDB Atlas network access.
- Set the dashboard API URL to the deployed Render backend.
- Set the backend `CLIENT_URL` to the deployed Vercel dashboard URL.
- Configure the extension to use the production API.

## 🔐 Security

- JWT-based authentication.
- Protected API routes.
- Environment variables for sensitive configuration.
- User-specific data access.
- Database credentials are not committed to GitHub.

Never upload `.env` files, API keys, database credentials, or authentication secrets to a public repository.

## 🎯 Project Goals

- Simplify online shopping.
- Keep shopping products organized in one place.
- Help users discover available discounts.
- Track shopping expenses and savings.
- Reduce repetitive checkout form entry.
- Provide a centralized shopping management experience.

## 👨‍💻 Author

**Surya Kiran Majhi**

GitHub: [@Ekthasurya](https://github.com/Ekthasurya)

Project Repository: [Cart-Saver-AutoFill](https://github.com/Ekthasurya/Cart-Saver-AutoFill)

---

⭐ If you find this project useful, consider giving it a star on GitHub!

