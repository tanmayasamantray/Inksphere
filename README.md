# Inksphere - Blogging Platform

A full-stack blogging platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

### User Roles
- **Admin** - 2FA login, manage users/content/reports, view statistics, approve moderator requests
- **Moderator** - 2FA login, moderate content, manage writers/readers, review reported content
- **Writer** - Publish articles with images, view personal statistics, comment on articles
- **Reader** - Read articles, comment on articles (Reader/Writer share the same account)

### Tech Stack
- **Frontend:** React (Vite) + Tailwind CSS + TinyMCE
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas
- **Auth:** JWT + Email OTP (2FA for Admin/Moderator)
- **Images:** ImageKit
- **Email:** Nodemailer (SMTP)
- **Charts:** Recharts

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- ImageKit account
- SMTP email credentials (Gmail recommended)

### Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

### Environment Variables

Copy `server/.env.example` to `server/.env` and fill in:
- `MONGO_URI` - MongoDB Atlas connection string
- `JWT_SECRET` - Random secret string for JWT
- `IMAGEKIT_*` - ImageKit credentials (public key, private key, URL endpoint)
- `SMTP_*` - Email SMTP credentials

## Project Structure

```
├── server/
│   ├── config/          # DB, ImageKit, Email configs
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, roles, upload, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── utils/           # Helpers (OTP, email, token)
│   └── server.js        # Entry point
│
├── client/
│   ├── src/
│   │   ├── api/         # Axios instance & API calls
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # Auth context
│   │   ├── pages/       # Page components by role
│   │   ├── App.jsx      # Routing
│   │   └── main.jsx     # Entry point
│   └── index.html
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-email` - Verify email with OTP
- `POST /api/auth/login` - Login (triggers 2FA for admin/moderator)
- `POST /api/auth/verify-2fa` - Verify 2FA OTP
- `GET /api/auth/me` - Get current user

### Articles
- `GET /api/articles` - List published articles
- `GET /api/articles/slug/:slug` - Get article by slug
- `POST /api/articles` - Create article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article
- `PUT /api/articles/:id/like` - Like/unlike article

### Comments
- `GET /api/comments/article/:id` - Get article comments
- `POST /api/comments` - Create comment
- `DELETE /api/comments/:id` - Delete comment

### Reports
- `POST /api/reports` - Report an article
- `GET /api/reports` - List reports (admin/moderator)
- `PUT /api/reports/:id` - Update report status

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List all users
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/moderator-requests` - List moderator requests
- `PUT /api/admin/moderator-requests/:id` - Approve/reject request

### Moderator
- `GET /api/moderator/dashboard` - Moderator dashboard
- `DELETE /api/moderator/users/:id` - Delete writer/reader
