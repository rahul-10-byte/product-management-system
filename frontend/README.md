# Product Management System - Frontend (Angular)

Angular 17 frontend application for the Product Management System.

## Prerequisites

- Node.js 18+
- Angular CLI 17+
- Backend server running on `http://localhost:4000`

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API base URL:**
   
   Update `src/app/services/env.ts` if your backend is running on a different URL:
   ```typescript
   export const environment = {
     apiBaseUrl: 'http://localhost:4000'
   };
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```
   
   The application will automatically open in your browser at `http://localhost:4200`

## Build for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Features

- **Authentication**: Login and registration pages
- **User Management**: View and manage users
- **Category Management**: CRUD operations for categories
- **Product Management**: 
  - List products with pagination
  - Search and filter products
  - Create, update, and delete products
- **Bulk Upload**: Upload products via CSV/XLSX files
- **Reports**: Generate and download product reports

## Project Structure

```
frontend/
├── src/
│   └── app/
│       ├── pages/              # Page components
│       │   ├── login.component.ts
│       │   ├── register.component.ts
│       │   ├── home.component.ts
│       │   ├── users.component.ts
│       │   ├── categories.component.ts
│       │   ├── products.component.ts
│       │   ├── bulk-upload.component.ts
│       │   └── reports.component.ts
│       ├── services/           # API services
│       │   ├── auth.service.ts
│       │   ├── users.service.ts
│       │   ├── categories.service.ts
│       │   ├── products.service.ts
│       │   └── env.ts
│       ├── auth.guard.ts       # Route protection
│       ├── app.component.ts    # Root component
│       └── app.routes.ts       # Route configuration
└── angular.json
```

## API Integration

All API calls are made through service classes in `src/app/services/`. The services handle:
- HTTP requests to the backend
- JWT token management
- Error handling
- Response transformation

## Authentication

The app uses JWT tokens for authentication. After successful login, the token is stored and included in all subsequent API requests via the `Authorization: Bearer <token>` header.

## Development

For development, the app uses:
- Angular 17 with standalone components
- Angular Material for UI components
- RxJS for reactive programming
- TypeScript for type safety

See the main [README.md](../README.md) for complete project documentation.
