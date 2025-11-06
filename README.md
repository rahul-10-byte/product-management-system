# Product Management System

A full-stack product management system built with Express.js (backend) and Angular (frontend), featuring user authentication, CRUD operations for products and categories, bulk uploads, and report generation.

## 🚀 Features

- **User Authentication**: Secure JWT-based authentication system
- **User Management**: CRUD operations for user accounts
- **Category Management**: Create, read, update, and delete product categories
- **Product Management**: Full CRUD with server-side pagination, search, and filtering
- **Bulk Upload**: Upload products via CSV/XLSX files with asynchronous processing
- **Report Generation**: Generate CSV/XLSX reports with filtering and sorting options
- **Security**: Helmet.js, rate limiting, CORS protection
- **Database Support**: MySQL and PostgreSQL

## 📋 Prerequisites

- Node.js 18+ and npm
- MySQL 8+ or PostgreSQL 12+
- Angular CLI 17+ (for frontend development)

## 🛠️ Setup Instructions

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create database:**
   ```bash
   mysql -u root -p < db/mysql-init.sql
   ```
   Or for PostgreSQL, create a database named `product_management_system`.

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Create `.env` file in the backend directory (copy from `.env.example`):**
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` with your database configuration:
   ```env
   DB_NAME=product_management_system
   DB_USER=root
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=3306
   ```
   
   **Optional environment variables** (the app will use defaults if not set):
   - `PORT=4000` - Server port
   - `JWT_SECRET=your_secret_key` - JWT signing secret (recommended for production)
   - `CORS_ORIGIN=http://localhost:4200` - CORS allowed origin
   - `MAX_UPLOAD_MB=50` - Maximum file upload size
   - `DB_DIALECT=mysql` - Database dialect (use `postgres` for PostgreSQL)

5. **Start the backend server:**
   ```bash
   npm run dev
   ```
   
   The server will run on `http://localhost:4000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Update API base URL** (if needed) in `src/app/services/env.ts`:
   ```typescript
   export const environment = {
     apiBaseUrl: 'http://localhost:4000'
   };
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```
   
   The application will open in your browser at `http://localhost:4200`

## 📡 API Documentation

### Authentication
- `POST /auth/register` - Register a new user
  ```json
  {
    "email": "user@example.com",
    "password": "Password123!"
  }
  ```
- `POST /auth/login` - Login and get JWT token
  ```json
  {
    "email": "user@example.com",
    "password": "Password123!"
  }
  ```

### Users
- `GET /users` - List all users (paginated)
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Categories
- `POST /categories` - Create a category
  ```json
  {
    "name": "Electronics"
  }
  ```
- `GET /categories` - List all categories
- `GET /categories/:id` - Get category by ID
- `PATCH /categories/:id` - Update category
- `DELETE /categories/:id` - Delete category

### Products
- `POST /products` - Create a product
  ```json
  {
    "name": "Laptop",
    "image": "https://example.com/laptop.jpg",
    "price": 999.99,
    "categoryId": 1
  }
  ```
- `GET /products` - List products (supports pagination, search, filtering)
  - Query params: `page`, `limit`, `order` (asc/desc), `search`, `category`
  - Example: `GET /products?page=1&limit=20&order=asc&search=laptop&category=1`
- `GET /products/:id` - Get product by ID
- `PATCH /products/:id` - Update product
- `DELETE /products/:id` - Delete product

### Bulk Upload
- `POST /bulk/products` - Upload CSV/XLSX file with products
  - Content-Type: `multipart/form-data`
  - Form field: `file` (CSV or XLSX file)
  - CSV format: `name,image,price,categoryName`
  - Returns: `{ jobId: "uuid" }`
- `GET /bulk/jobs/:id` - Check bulk upload job status
  - Returns: `{ status: "pending|processing|completed|failed", progress?: number }`

### Reports
- `POST /reports/products` - Generate product report (CSV/XLSX)
  - Query params: `format` (csv|xlsx), `search`, `category`, `order`
  - Returns: `{ jobId: "uuid" }`
- `GET /reports/jobs/:id` - Check report generation status
  - Returns: `{ status: "pending|processing|completed|failed", downloadUrl?: string }`
- `GET /reports/download/:id` - Download generated report

**Note:** All authenticated endpoints require `Authorization: Bearer <token>` header.

A Postman collection is available in `backend/postman_collection.json` for testing the API.

## 📁 Project Structure

```
product_management_system/
├── backend/
│   ├── db/                 # Database initialization scripts
│   ├── routes/             # Express route handlers
│   │   ├── auth.js         # Authentication routes
│   │   ├── users.js        # User management routes
│   │   ├── categories.js   # Category management routes
│   │   ├── products.js     # Product management routes
│   │   ├── bulk.js         # Bulk upload routes
│   │   └── reports.js      # Report generation routes
│   ├── tmp/                # Temporary upload/report files
│   ├── index.js            # Main server file
│   ├── models.js           # Sequelize models
│   ├── jobQueue.js         # Background job processing
│   ├── utils.js            # Utility functions
│   └── postman_collection.json  # API testing collection
├── frontend/
│   └── src/
│       └── app/
│           ├── pages/      # Angular components
│           │   ├── login.component.ts
│           │   ├── register.component.ts
│           │   ├── home.component.ts
│           │   ├── users.component.ts
│           │   ├── categories.component.ts
│           │   ├── products.component.ts
│           │   ├── bulk-upload.component.ts
│           │   └── reports.component.ts
│           ├── services/   # API service layer
│           │   ├── auth.service.ts
│           │   ├── users.service.ts
│           │   ├── categories.service.ts
│           │   ├── products.service.ts
│           │   └── env.ts
│           └── auth.guard.ts  # Route protection
└── README.md               # This file
```

## 🔒 Security Features

- JWT-based authentication with secure token handling
- Password hashing with bcrypt
- Helmet.js for HTTP security headers
- Rate limiting (300 requests/minute)
- CORS protection
- Input validation and sanitization
- File upload size limits

## 🧪 Testing

Test CSV files are included in the root directory:
- `bulk-upload-test-2000-products.csv`
- `bulk-upload-test-10000-products.csv`

Use these for testing bulk upload functionality.

## 📝 Notes

- Bulk upload and report generation run asynchronously to handle large datasets
- CSV files should have headers: `name`, `image`, `price`, `categoryName`
- XLSX files use the first worksheet with the first row as headers
- Default pagination: `page=1`, `limit=20`, sorted by price
- Temporary files are stored in `backend/tmp/` and can be cleaned periodically

## 🛠️ Tech Stack

**Backend:**
- Express.js - Web framework
- Sequelize ORM - Database abstraction
- MySQL/PostgreSQL - Database
- JWT (jsonwebtoken) - Authentication
- Multer - File uploads
- ExcelJS - Excel processing
- CSV-Parse - CSV processing
- Helmet - Security headers
- Express Rate Limit - Rate limiting

**Frontend:**
- Angular 17 - Frontend framework
- Angular Material - UI components
- RxJS - Reactive programming
- TypeScript - Type safety

## 🚀 Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Ensure database is accessible
3. Run `npm install --production`
4. Start with `npm start` or use PM2: `pm2 start index.js`

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist/` folder to a static hosting service (Netlify, Vercel, etc.)
3. Update `apiBaseUrl` in `env.ts` to point to your production backend
