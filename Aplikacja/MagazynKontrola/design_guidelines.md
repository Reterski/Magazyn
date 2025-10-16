# Design Guidelines: Warehouse Management System

## Design Approach
**Selected Approach:** Design System (Material Design + Dashboard Best Practices)
**Justification:** Utility-focused inventory management requiring efficient data display, clear hierarchy, and consistent patterns for daily operational use.

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 222 15% 10% (deep charcoal)
- Surface: 222 15% 14% (elevated surface)
- Primary: 210 100% 60% (professional blue)
- Success: 142 76% 45% (stock available)
- Warning: 38 92% 50% (low stock alert)
- Error: 0 84% 60% (out of stock)
- Text Primary: 210 20% 98%
- Text Secondary: 210 15% 70%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 210 100% 50%
- Borders: 214 15% 88%

### B. Typography
- **Primary Font:** Inter (via Google Fonts CDN)
- **Headers:** font-semibold, text-2xl to text-sm
- **Body:** font-normal, text-base
- **Data/Numbers:** font-mono for SKU codes and quantities
- **Hierarchy:** Consistent sizing scale (text-3xl, text-2xl, text-xl, text-lg, text-base, text-sm)

### C. Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, and 12
- Component padding: p-4 to p-6
- Section spacing: gap-6 to gap-8
- Card margins: m-4
- Dashboard grid: gap-4

**Grid Structure:**
- Dashboard: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 for stats
- Product list: Single column table with responsive horizontal scroll
- Forms: max-w-2xl centered with proper field spacing

### D. Component Library

**Navigation:**
- Sidebar navigation (fixed left, w-64) with icon + label
- Top bar with search, user menu, notifications
- Breadcrumb navigation for context

**Data Display:**
- Product table with alternating row backgrounds
- Status badges with color coding (green=in stock, yellow=low, red=out)
- Metric cards for dashboard (total products, low stock alerts, recent operations)
- Timeline view for operation history

**Forms:**
- Clean input fields with floating labels
- Number inputs with +/- controls for quantity adjustments
- Dropdown selects for categories/warehouses
- Date pickers for operation tracking
- Clear primary CTAs (Add Product, Record Receipt, Record Issue)

**Feedback Elements:**
- Toast notifications for operations (success/error)
- Empty states with illustrations for no data
- Loading skeletons for async data
- Confirmation modals for delete operations

**Tables:**
- Sortable column headers with arrow indicators
- Row hover states (bg-surface-hover)
- Inline action buttons (edit, delete, view history)
- Sticky table headers on scroll
- Pagination with page number display

### E. Key Interactions

**Stock Management:**
- Quick action buttons on each product row (+/- stock)
- Modal overlay for detailed stock operations
- Real-time stock level updates with smooth transitions
- Search with instant filtering (debounced)

**Visual Hierarchy:**
- Dashboard metrics at top with large numbers
- Color-coded stock status throughout
- Critical alerts prominently displayed
- Secondary actions in overflow menus

**Functional Patterns:**
- Click product row → detailed view modal
- Double-click quantity → inline edit mode
- Filter panel (collapsible sidebar on mobile)
- Bulk selection with checkboxes for batch operations

## Design Priorities

1. **Data Clarity:** Large, readable numbers and clear labels
2. **Quick Actions:** One-click access to frequent operations
3. **Status at Glance:** Color-coded inventory levels visible immediately
4. **Efficient Navigation:** Minimal clicks to reach any function
5. **Error Prevention:** Confirmations for destructive actions, validation on all inputs

**No Marketing Elements:** This is a utility application - no hero sections, no gradients, no decorative animations. Focus entirely on operational efficiency and data presentation.