# Monorepo Template

Original monorepo template for multiple subsystems: **Laravel API** + **React SPA**, with user, role, and permission management.

Clone or copy this repository to start a new subsystem. Keep branding, frontpage, and domain modules specific to each product.

## Structure

```
Monorepo-template/
├── backend/     # Laravel 12 + Sanctum + Eloquent (MySQL)
└── frontend/    # React + Vite + Tailwind + React Router
```

## Requirements

- PHP 8.2+
- Composer
- Node.js 20+
- MySQL (XAMPP)

## Setup

### 1. Database

Start MySQL and create a database for your subsystem:

```sql
CREATE DATABASE your_subsystem CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Copy env and adjust credentials:

```bash
cd backend
copy .env.example .env
php artisan key:generate
```

Example `.env` DB block:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_subsystem
DB_USERNAME=root
DB_PASSWORD=root
```

### 2. Backend

Set a strong admin password **before** seeding (required):

```
ADMIN_PASSWORD=your-strong-password-here
```

Optional security-related variables:

```
ALLOW_REGISTRATION=false
SANCTUM_TOKEN_EXPIRATION=10080
FRONTEND_URL=http://localhost:5173
APP_FRONTEND_URL=http://localhost:5173
```

```bash
cd backend
composer install
php artisan migrate --seed
php artisan serve
```

API available at `http://127.0.0.1:8000/api`

The seeded admin account is `admin@example.com` with the password from `ADMIN_PASSWORD`. There is no weak default password in the codebase.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:5173`

## Authorization

- `admin` role: full access to every module.
- Other roles: access depends on assigned permissions (`admin.access`, `users.manage`, `roles.manage`, `permissions.manage`, `config.manage`).

Switching database engines (MySQL → PostgreSQL, etc.) only requires updating `DB_*` in `.env`; data access goes through Eloquent.

## Notes

- This repository is the **shared template**.
- Product instances should live in their own repos derived from this base.
