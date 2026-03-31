# 🔍 Lost & Found Portal

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/MANOJKUMARMULLAISELVAN/lost-found-portal)

A full-stack Lost and Found web application built with React, Node.js/Express, and MongoDB.

## Features

- **User Authentication** — Register/Login with JWT tokens
- **Lost Item Module** — Report lost items with title, description, location, date, image
- **Found Item Module** — Report found items with same fields
- **Image Upload** — Multer-based file upload (5MB limit, images only)
- **Matching System** — Auto-matches lost & found items by title/description/location similarity
- **Dashboard** — Browse all items with filters (type, category, location, search)
- **Admin Panel** — View matches, approve/reject claims, reveal contact info
- **Notifications** — Toast alerts for matches and actions
- **Security** — Input validation, JWT auth, role-based access, hidden contact info

## Project Structure

```
lost-found-portal/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # Business logic
│   │   ├── authController.js
│   │   ├── itemController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js           # JWT + admin middleware
│   │   └── upload.js         # Multer image upload
│   ├── models/
│   │   ├── User.js
│   │   ├── Item.js
│   │   └── Match.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── itemRoutes.js
│   │   └── adminRoutes.js
│   ├── uploads/              # Uploaded images directory
│   ├── server.js             # Express entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── ItemCard.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── ItemsList.js
│   │   │   ├── ItemDetail.js
│   │   │   ├── PostItem.js
│   │   │   ├── MyMatches.js
│   │   │   └── AdminPanel.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev
```

The API server starts on http://localhost:5000

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The React app starts on http://localhost:3000 and proxies API calls to :5000

### 3. Create an Admin User

After registering a user, manually update their role in MongoDB:

```javascript
// In MongoDB shell or Compass:
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ✗ | Register user |
| POST | /api/auth/login | ✗ | Login user |
| GET | /api/auth/me | ✓ | Get profile |
| GET | /api/items | ✗ | List items (with filters) |
| GET | /api/items/:id | ✗ | Get item detail |
| POST | /api/items | ✓ | Create item |
| PUT | /api/items/:id | ✓ | Update own item |
| DELETE | /api/items/:id | ✓ | Delete own item |
| GET | /api/items/my-matches | ✓ | Get user's matches |
| GET | /api/admin/matches | Admin | All matches |
| PUT | /api/admin/matches/:id/approve | Admin | Approve match |
| PUT | /api/admin/matches/:id/reject | Admin | Reject match |
| GET | /api/admin/stats | Admin | Dashboard stats |

## Matching Algorithm

When a new item is posted, the system:
1. Finds opposite-type items (lost↔found) in the same category
2. Computes text similarity scores for title (40%), description (40%), location (20%)
3. Creates a match record if score ≥ 30%
4. Admin reviews and approves/rejects matches
5. On approval, contact info is revealed to both parties
