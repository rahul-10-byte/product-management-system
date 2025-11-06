# Product Management System - Backend (Express + Sequelize)

## Setup

1. Create a database in MySQL.
2. MySQL quick start:

```bash
mysql -u root -p < db/mysql-init.sql
```

This will create:
- Database: `product_management_system`

1. Set environment variables (create a `.env` file):

```env
DB_NAME=product_management_system
DB_USER=root
DB_PASSWORD=your_password_here
DB_HOST=localhost
DB_PORT=3306
```

Copy `.env.example` to `.env` and update with your database credentials.

**Optional environment variables** (with defaults):
- `PORT=4000` - Server port (default: 4000)
- `JWT_SECRET=your_secret_key` - JWT signing secret (default: 'dev')
- `CORS_ORIGIN=http://localhost:4200` - CORS allowed origin (default: http://localhost:4200)
- `MAX_UPLOAD_MB=50` - Maximum file upload size in MB (default: 50)
- `DB_DIALECT=mysql` - Database dialect (default: mysql, can be 'postgres' for PostgreSQL)

4. Install deps and run:

```
npm install
npm run dev
```

Database tables are auto-synced on start.

## API Overview

- POST `/auth/register` { email, password }
- POST `/auth/login` { email, password } -> { token }
- GET `/health`

Authorize with `Authorization: Bearer <token>`.

- Users: GET `/users`, GET `/users/:id`, PATCH `/users/:id`, DELETE `/users/:id`
- Categories: POST `/categories`, GET `/categories`, GET `/categories/:id`, PATCH `/categories/:id`, DELETE `/categories/:id`
- Products:
  - POST `/products` { name, image, price, categoryId }
  - GET `/products?page=&limit=&order=asc|desc&search=&category=`
  - GET `/products/:id`
  - PATCH `/products/:id`
  - DELETE `/products/:id`

- Bulk Upload Products (CSV/XLSX):
  - POST `/bulk/products` form-data: file=(.csv or .xlsx with headers: name,image,price,categoryName)
  - GET `/bulk/jobs/:id` -> job status

- Reports (CSV/XLSX):
  - POST `/reports/products?format=csv|xlsx&search=&category=&order=asc|desc` -> { jobId }
  - GET `/reports/jobs/:id` -> { status, downloadUrl }
  - GET `/reports/download/:id` -> file

## Notes

- Bulk upload and reports run asynchronously to avoid 504 timeouts.
- CSV uses header row. XLSX uses first worksheet, first row as headers.
- Pagination defaults: `page=1`, `limit=20`, sorted by price.


