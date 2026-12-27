
# Bechedaw.com – Community Buy & Sell Marketplace

## Project Overview

Bechedaw.com is a community-based online marketplace where users can buy and sell pre-owned products. The platform provides secure authentication, seller approval, product listing moderation, online payments, order management, reviews, and AI-powered shopping assistance.

## Live Website

https://bechedaw-client-ashy.vercel.app/

## Backend API

https://bechedaw-server-xjr2.onrender.com

## Key Features

1. Role-based authentication for Admin, Buyer, and Seller.
2. Seller registration and admin approval system.
3. Product listing creation and admin moderation.
4. Advanced product search, filtering, sorting, and pagination.
5. Product details with images, descriptions, prices, and conditions.
6. Shopping cart, checkout, and SSLCommerz payment integration.
7. Buyer and seller order management.
8. Delivery confirmation and post-delivery reviews.
9. Wishlist functionality.
10. Admin dashboard for managing users, listings, seller applications, and reviews.
11. Platform analytics with revenue, orders, listings, and seller statistics.
12. Bechedaw AI Assistant powered by Gemini.

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Axios
- Better Auth
- Lucide React
- Sonner

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- Better Auth

### Integrations
- SSLCommerz – Online payment
- ImgBB – Product image hosting
- Google Gemini – AI assistant
- Vercel – Frontend deployment
- Render – Backend deployment

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB database

### 1. Clone the repository

```bash
git clone https://github.com/Puja-Halder/bechedaw-client.git
cd bechedaw-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=https://bechedaw-server-xjr2.onrender.com
```

Add any other environment variables required by your local configuration.

### 4. Run the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Build for production

```bash
npm run build
```

## GitHub Repository

Frontend: https://github.com/Puja-Halder/bechedaw-client

Backend: https://github.com/Puja-Halder/bechedaw-server

## Author

Puja Halder
