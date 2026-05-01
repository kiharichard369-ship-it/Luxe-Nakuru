

# Luxe Nakuru — Premium Fashion Boutique

A luxury online fashion boutique based in Nakuru, Kenya. Dark, rich, gold-accented aesthetic — "Versace meets Nairobi street elegance." Fully responsive for mobile and desktop with extravagant visual design.

---

## Phase 1 — Foundation & Visual Identity

### 1. Project Scaffold & Brand System
- Set up CSS custom properties: gold (#C9A84C), black (#0D0D0D), cream (#FAF6EE), etc.
- Load Google Fonts: Playfair Display (headings), Cormorant Garamond (elegant accents), DM Sans (body/UI)
- Custom scrollbar (gold thumb on dark track), gold text selection, smooth scroll
- Supabase client setup with environment variables
- Full routing structure: 7 public routes, 2 auth routes, 8 admin routes
- AuthContext with session, profile, isAdmin detection
- AdminRoute guard component
- Placeholder pages for all routes

### 2. Navbar & Footer
- Fixed navbar: gold brand text, centered nav links with gold hover underlines, cart icon with badge, user icon
- Mobile: hamburger → full-height slide-in drawer with gold decorative line
- Footer: 3-column layout with brand, navigation links, social icons
- Fetches settings from Supabase (social URLs, tagline, WhatsApp, email)

### 3. Homepage (The Showstopper)
- **Hero**: Full viewport, black background with gold radial gradient glow, grain texture overlay, **plus a stunning fashion background image** (semi-transparent) for grandeur
- Animated headline: "Dressed for the bold." with decorative "LUXE" watermark
- **New Arrivals** section: 4-column grid / horizontal scroll mobile, fetched from Supabase
- **Shop by Collection** grid: gold gradient borders, Roman numerals, hover glow
- Request Item banner: gold CTA strip

### 4. Product Catalogue (Shop All + Collection Pages)
- Dark header with breadcrumb and decorative gold line
- Sticky filter/sort bar: collection chips, tag filters, price ranges, sort dropdown
- Product grid (4/3/2 columns responsive) with gold shimmer loading skeletons
- ProductCard: sharp luxury edges, 3:4 aspect images, gold badges, hover scale

### 5. Product Detail Page
- Editorial fashion spread layout: 2-column split
- Image gallery with thumbnail strip, zoom on hover, fade transitions
- Size selector chips, quantity controls, stock status indicators
- Elegant accordion for details, delivery info, payment options
- "You May Also Like" section

---

## Phase 2 — Commerce Engine

### 6. Cart System & Sidebar
- CartContext: localStorage session ID, Supabase sync, guest + logged-in support
- Slide-in sidebar (420px desktop, full-width mobile) with product rows, quantity controls
- Sticky subtotal section with checkout CTA
- Animated cart badge pulse on add

### 7. Auth Pages (Login & Signup)
- **Split-screen layout**: left half dark with massive "LUXE" watermark **and a luxury fashion background image**, right half cream with form
- Login: email/password, admin redirect logic, guest cart migration
- Signup: name, phone (M-Pesa), email, password with strength indicator
- Mobile: form-only with brand logo top

### 8. Checkout & Order Confirmation
- 2-column: customer details form + sticky order summary
- M-Pesa-friendly: phone validation, informational payment note
- Order insertion to Supabase with notification trigger
- Confirmation page: animated gold checkmark, WhatsApp link, social follow CTA

### 9. Request an Item Page
- Dark header, centered form (name, phone, description)
- Success state with gold checkmark animation + WhatsApp link
- Popular category tag chips linking to filtered shop

---

## Phase 3 — Admin Intelligence

### 10. Admin Layout & Dashboard
- Completely separate dark UI shell: fixed sidebar (240px) + top bar
- Notification bell with real-time Supabase subscription
- Dashboard: 4 stat cards (orders today, pending, revenue, new requests) + recent orders table

### 11. Admin Orders Management
- Orders list with status/search/date filters, real-time updates
- Order detail: customer card, items table, status timeline
- Admin controls: payment mode radio, M-Pesa STK Push button, delivery ETA, status stepper, admin notes

### 12. Admin Product Manager
- Grid/table view toggle with collection filters
- Product form: all fields + Cloudinary image upload with drag-to-reorder thumbnails
- Active/inactive toggle, delete with confirmation

### 13. Admin Analytics, Requests & Settings
- Analytics: most-carted products table, order stats cards, CSS bar chart by status
- Item Requests inbox: filter by status, mark sourced/dismissed, WhatsApp links
- Settings: social links, shop tagline, delivery fee, password change

---

## Phase 4 — Polish & Go-Live

### 14. Toast System, Loading States & Micro-interactions
- Branded toasts (gold/black) for every user action
- Gold shimmer skeleton loading states everywhere
- Page transitions: fade + slide on route change
- Micro-interactions: button checkmarks, nav underline slides, badge scale, bell shake
- Respects prefers-reduced-motion

### 15. SEO, PWA & Final Integration
- react-helmet-async with per-page meta tags + JSON-LD for products
- PWA manifest (gold "LN" monogram icons, standalone display)
- Custom 404 page with massive gold "404" watermark
- Error boundaries, cart persistence verification, mobile responsiveness audit

### 16. Background Images & Extravagance Touches
- **AI-generated luxury fashion imagery** placed strategically:
  - Hero section: dramatic fashion/runway background
  - Auth pages: editorial fashion photography on the left panel
  - Collection headers: collection-themed atmospheric backgrounds
  - 404 page: moody, artistic background
- Gold particle effects or subtle animated accents where appropriate
- All images optimized and responsive

---

## Technical Notes
- Supabase tables referenced: profiles, products, cart, orders, order_status_history, notifications, item_requests, admin_settings, mpesa_transactions, cart_analytics (view)
- Supabase schema assumed to already exist — frontend wiring only
- M-Pesa STK Push: frontend call to Edge Function (deployed separately)
- Cloudinary for product image uploads (unsigned preset)
- All pages tested at 375px mobile width

