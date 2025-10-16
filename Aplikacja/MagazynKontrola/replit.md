# Magazyn BT Stal

## Overview
Professional warehouse management system with user authentication, simplified operations tracking, and Excel export capabilities. Built with React, TypeScript, Express, and Passport.js authentication.

## Tech Stack
- **Frontend**: React 18, TypeScript, Wouter (routing), TanStack Query, Shadcn UI, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Storage**: In-memory storage (MemStorage) for MVP
- **Styling**: Tailwind CSS with custom design tokens, Inter font family
- **State Management**: TanStack Query for server state

## Features
1. **User Authentication**: Login system with admin and worker roles using Passport.js
2. **User Management**: Admin can create and delete user accounts
3. **Simplified Operations**: Quick product name + quantity + description entry (no SKU lookup required)
4. **Dashboard**: Overview with key metrics and quick operation buttons
5. **Product Management**: Add, edit, delete products with SKU codes and minimum quantity thresholds
6. **Operation History**: Complete timeline with user tracking and Excel export
7. **Excel Export**: Export operation history to Excel spreadsheet
8. **Search & Filter**: Real-time search across products and history
9. **Visual Alerts**: Color-coded stock status (green=in stock, yellow=low, red=out)
10. **Dark/Light Mode**: Complete theme switching support
11. **Responsive Design**: Mobile-friendly layouts

## Project Structure
```
client/
  src/
    components/
      ui/              - Shadcn UI components
      app-sidebar.tsx  - Main navigation sidebar
      product-dialog.tsx - Add/edit product form
      stock-operation-dialog.tsx - Receipt/issue operations
      delete-product-dialog.tsx - Delete confirmation
      theme-provider.tsx - Theme context
      theme-toggle.tsx - Theme switcher
    pages/
      dashboard.tsx    - Main dashboard with metrics
      products.tsx     - Product list and management
      history.tsx      - Operation history timeline
      not-found.tsx    - 404 page
    App.tsx           - Main app with routing
    index.css         - Global styles and design tokens

server/
  routes.ts          - API endpoints
  storage.ts         - In-memory storage interface
  
shared/
  schema.ts          - Data models and validation schemas
```

## Data Models

### User
- `id`: UUID (auto-generated)
- `username`: Unique username
- `password`: Hashed password
- `fullName`: Full name
- `role`: "admin" or "worker"

### Product
- `id`: UUID (auto-generated)
- `name`: Product name
- `sku`: Stock Keeping Unit code (unique)
- `quantity`: Current stock level
- `minQuantity`: Minimum threshold for low stock alerts

### Inventory Operation (Simplified)
- `id`: UUID (auto-generated)
- `productName`: Direct product name input (no product lookup)
- `type`: "receipt" (incoming) or "issue" (outgoing)
- `quantity`: Number of units
- `description`: Operation description/notes
- `userId`: User who performed the operation
- `createdAt`: Timestamp

## API Endpoints

### Authentication
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user
- `POST /api/register` - Register new user (first time setup)

### User Management (Admin only)
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `DELETE /api/users/:id` - Delete user

### Products (Authenticated)
- `GET /api/products` - List all products
- `POST /api/products` - Create new product
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Operations (Authenticated)
- `GET /api/operations` - Get all operations with user names
- `GET /api/operations/recent` - Get recent operations for dashboard
- `POST /api/operations` - Create new operation (productName, quantity, description)

## Design System
- **Primary Color**: Professional blue (210 100% 50/60%)
- **Success**: Green for in-stock items (142 76% 45%)
- **Warning**: Yellow for low stock (38 92% 50%)
- **Error**: Red for out of stock (0 84% 60%)
- **Typography**: Inter font family
- **Spacing**: Consistent 4/6/8/12 unit scale
- **Components**: Shadcn UI with custom theming

## Running the Project
```bash
npm run dev
```
This starts both the Express backend and Vite frontend on the same port (5000).

## Default Credentials
- **Username**: admin
- **Password**: admin123
- **Role**: Administrator

(Created automatically on first startup if no users exist)

## Recent Changes
- Added Passport.js authentication with session management
- Implemented user management system (admin can create workers)
- Simplified operation entry (product name + quantity + description)
- Added Excel export for operation history using xlsx library
- Removed product-based operations (operations now standalone with product names)
- Changed application name to "Magazyn BT Stal"
- All operations track which user performed them
- Added user menu with logout functionality

## User Preferences
- Language: Polish (Polish UI text and date formatting)
- Default Theme: Dark mode
- Design: Professional, data-focused warehouse management aesthetic
- Authentication: Required for all warehouse operations
- Roles: Admin (full access) and Worker (operations only)
