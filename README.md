# 🍛 Spice Route — Full-Stack Catering Portal

A production-ready catering management system built with **React**, **Node.js/Express**, and **PostgreSQL**.

---

## 🗂️ Project Structure

```
catering-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js           # PostgreSQL pool connection
│   │   │   ├── schema.sql      # Full DB schema + seed data
│   │   │   └── setupDb.js      # One-time DB setup script
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── categoriesController.js
│   │   │   ├── menuController.js
│   │   │   ├── packagesController.js
│   │   │   ├── enquiriesController.js
│   │   │   └── settingsController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT middleware
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   └── index.js        # All API routes
│   │   └── index.js            # Express server entry
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── admin/
    │   │   │   └── AdminLayout.jsx    # Sidebar + topbar layout
    │   │   └── shared/
    │   │       └── UI.jsx             # Reusable components
    │   ├── context/
    │   │   └── AuthContext.jsx        # JWT auth state
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   └── AdminPages.jsx     # All admin pages
    │   │   └── customer/
    │   │       └── CustomerPortal.jsx # Public-facing portal
    │   ├── styles/
    │   │   └── globals.css
    │   ├── utils/
    │   │   └── api.js                 # Axios API layer
    │   ├── App.jsx                    # Router + Auth wrapper
    │   └── index.js
    └── package.json
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm ≥ 9

---

### Step 1 — Create PostgreSQL Database

```sql
-- In psql or pgAdmin:
CREATE DATABASE catering_db;
```

---

### Step 2 — Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=catering_db
DB_USER=postgres
DB_PASSWORD=your_actual_password
JWT_SECRET=your_random_secret_string_here
CLIENT_URL=http://localhost:3000
PORT=5000
```

---

### Step 3 — Install Dependencies & Set Up DB

```bash
# Install backend dependencies
cd backend && npm install

# Run schema + seed data
npm run setup-db
```

This will:
- Create all tables (categories, menu_items, packages, enquiries, admin_users, settings)
- Seed sample menu items, packages, and categories
- Create an admin user: **admin / admin123**

---

### Step 4 — Install Frontend Dependencies

```bash
cd ../frontend && npm install
```

---

### Step 5 — Run Both Servers

**Terminal 1 — Backend (port 5000):**
```bash
cd backend && npm run dev
```

**Terminal 2 — Frontend (port 3000):**
```bash
cd frontend && npm start
```

Or use the root `npm run dev` with `concurrently`:
```bash
cd ..  # back to root
npm install
npm run dev
```

---

## 🌐 URLs

| URL | Description |
|-----|-------------|
| `http://localhost:3000` | Customer portal |
| `http://localhost:3000/admin` | Admin panel |
| `http://localhost:3000/admin/login` | Admin login |
| `http://localhost:5000/api` | REST API |
| `http://localhost:5000/health` | Health check |

**Default admin credentials:** `admin` / `admin123`

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current admin user |
| PUT | `/api/auth/password` | ✅ | Change password |

### Categories
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/categories` | — |
| POST | `/api/categories` | ✅ |
| PUT | `/api/categories/:id` | ✅ |
| DELETE | `/api/categories/:id` | ✅ |

### Menu Items
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/menu?category_id=&badge=&search=&all=true` | — |
| GET | `/api/menu/:id` | — |
| POST | `/api/menu` | ✅ |
| PUT | `/api/menu/:id` | ✅ |
| DELETE | `/api/menu/:id` | ✅ |
| PATCH | `/api/menu/:id/toggle` | ✅ |

### Packages
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/packages` | — |
| GET | `/api/packages/:id` | — |
| POST | `/api/packages` | ✅ |
| PUT | `/api/packages/:id` | ✅ |
| DELETE | `/api/packages/:id` | ✅ |
| PATCH | `/api/packages/:id/toggle` | ✅ |

### Enquiries
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/enquiries` | — | Public submission |
| GET | `/api/enquiries?status=&search=` | ✅ |
| GET | `/api/enquiries/stats` | ✅ |
| GET | `/api/enquiries/:id` | ✅ |
| PATCH | `/api/enquiries/:id/status` | ✅ |
| DELETE | `/api/enquiries/:id` | ✅ |

### Settings
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/settings` | — |
| PUT | `/api/settings` | ✅ |

---

## ✨ Features

### Customer Portal
- 🍽️ **Tabbed menu browser** with category filtering
- 🛒 **Shopping cart** with add/remove and running total
- 📦 **Package cards** with inclusions list
- 📝 **Enquiry form** — event details submitted to DB
- 📱 Responsive design

### Admin Panel (`/admin`)
- 🔐 **JWT authentication** with protected routes
- 📊 **Dashboard** — stats, recent enquiries, package popularity
- 🍽️ **Menu management** — CRUD, toggle active, search & filter
- 🗂️ **Category management** — add/rename/delete/toggle
- 📦 **Package management** — full CRUD with dynamic inclusions, color picker
- 📋 **Enquiries** — filter by status, update status inline, view details
- ⚙️ **Settings** — hero text, contact info, currency, min guests

---

## 🚀 Production Deployment

```bash
# Build React app
cd frontend && npm run build

# Serve with Express (add to backend/src/index.js):
# app.use(express.static(path.join(__dirname, '../../frontend/build')));
# app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../../frontend/build/index.html')));

# Set production env
NODE_ENV=production node backend/src/index.js
```

For production, use:
- **PM2** for process management
- **Nginx** as reverse proxy
- **SSL/TLS** certificate (Let's Encrypt)
- Strong `JWT_SECRET` (32+ random chars)
- Change default admin password immediately

---

## 🔒 Security Notes

1. Change `admin123` password after first login
2. Use a strong `JWT_SECRET` in production
3. Set `NODE_ENV=production` to hide error stacks
4. Consider rate limiting (e.g. `express-rate-limit`) for the enquiry endpoint
5. Add input sanitization for XSS prevention in production

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, react-hot-toast |
| Backend | Node.js, Express 4, JSON Web Tokens, bcryptjs |
| Database | PostgreSQL 14+, pg/node-postgres |
| Styling | Custom CSS-in-JS with CSS variables |
