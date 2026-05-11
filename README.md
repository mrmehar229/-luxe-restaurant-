# 🍽️ Luxe Bistro — Premium Restaurant Ordering System

> A production-grade, full-stack restaurant ordering website built with Next.js 14, TypeScript, Tailwind CSS, Framer Motion, Supabase, and WhatsApp integration.

![Luxe Bistro](https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&h=400&fit=crop)

---

## ✨ Features

### 🎨 Design
- Dark luxury aesthetic with orange/red brand accents
- Glassmorphism UI cards and components
- Smooth Framer Motion animations throughout
- Fully responsive — mobile-first design
- Premium typography (Cormorant Garamond + DM Sans)
- Cinematic parallax hero section

### 🛒 Ordering System
- Dynamic menu with categories, search, and filters
- Product customization (size, doneness, add-ons)
- Real-time cart with Zustand + localStorage persistence
- Coupon/offer validation at checkout
- GPS location capture for delivery
- Auto-generated WhatsApp message on order placement

### 📱 WhatsApp Integration
- Automatic deep-link after checkout
- Formatted order summary with Google Maps link
- Customer details, items, and totals included

### 🔧 Admin Dashboard
- Real-time order management with status updates
- Products CRUD with image upload to Supabase Storage
- Revenue analytics with Recharts
- Customer management
- Offers/coupon management
- Live order feed with Supabase Realtime

### 🔒 Security
- Supabase Row Level Security (RLS)
- Protected admin routes via Next.js middleware
- Input validation with Zod schemas
- Rate limiting on order creation
- Content Security Policy headers
- HTTPS-ready configuration

### 🔍 SEO
- Next.js 14 Metadata API
- Open Graph and Twitter card tags
- Auto-generated sitemap.xml
- Robots.txt configuration
- Structured data ready
- Web App Manifest (PWA)

---

## 🗂️ Project Structure

```
luxe-restaurant/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── page.tsx                  # Homepage
│   │   ├── menu/
│   │   │   ├── page.tsx              # Menu listing
│   │   │   └── [slug]/page.tsx       # Product detail
│   │   ├── cart/page.tsx             # Cart (redirects to checkout)
│   │   ├── checkout/page.tsx         # Checkout with GPS
│   │   ├── order-success/page.tsx    # Order confirmation + confetti
│   │   ├── track-order/page.tsx      # Live order tracking
│   │   ├── about/page.tsx            # About restaurant
│   │   ├── contact/page.tsx          # Contact form
│   │   ├── offers/page.tsx           # Deals & coupons
│   │   ├── auth/
│   │   │   ├── login/page.tsx        # Login
│   │   │   └── register/page.tsx     # Registration
│   │   ├── admin/
│   │   │   ├── dashboard/page.tsx    # Admin home
│   │   │   ├── orders/page.tsx       # Order management
│   │   │   ├── products/page.tsx     # Product CRUD
│   │   │   ├── analytics/page.tsx    # Charts & KPIs
│   │   │   └── ...                   # Other admin pages
│   │   ├── api/
│   │   │   ├── orders/route.ts       # Order creation API
│   │   │   ├── products/route.ts     # Products API
│   │   │   ├── contact/route.ts      # Contact form API
│   │   │   ├── newsletter/route.ts   # Newsletter API
│   │   │   └── offers/validate/      # Coupon validation
│   │   ├── layout.tsx                # Root layout with fonts
│   │   ├── globals.css               # Global styles + design tokens
│   │   ├── providers.tsx             # React Query provider
│   │   ├── sitemap.ts                # Auto SEO sitemap
│   │   └── robots.ts                 # Search engine rules
│   ├── components/
│   │   ├── ui/index.tsx              # Reusable UI components
│   │   ├── layout/
│   │   │   ├── Navbar.tsx            # Animated navbar
│   │   │   └── Footer.tsx            # Footer with newsletter
│   │   └── cart/
│   │       └── CartDrawer.tsx        # Sliding cart panel
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # Browser Supabase client
│   │   │   └── server.ts             # Server + Admin clients
│   │   └── utils/index.ts            # Utilities + WhatsApp builder
│   ├── store/
│   │   └── cart.ts                   # Zustand cart store
│   ├── types/index.ts                # TypeScript definitions
│   └── middleware.ts                 # Admin route protection
├── docs/
│   └── schema.sql                    # Complete Supabase schema
├── public/
│   └── site.webmanifest              # PWA manifest
├── .env.example                      # Environment variables template
├── next.config.mjs                   # Next.js configuration
├── tailwind.config.ts                # Tailwind + design tokens
└── tsconfig.json                     # TypeScript configuration
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18.17+ 
- npm or yarn
- A Supabase account (free tier works)
- A WhatsApp number for the restaurant

### 1. Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/luxe-restaurant.git
cd luxe-restaurant

# Install dependencies
npm install
```

### 2. Environment Variables

```bash
# Copy the example env file
cp .env.example .env.local

# Open and fill in your values
nano .env.local
```

Required variables:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_RESTAURANT_WHATSAPP=+923001234567
NEXT_PUBLIC_RESTAURANT_NAME="Luxe Bistro"
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Navigate to **SQL Editor** in your Supabase dashboard
3. Copy the contents of `docs/schema.sql`
4. Paste and run in the SQL Editor
5. Enable **Realtime** for orders table: Database → Replication → enable `orders` and `order_status_history`
6. Enable **Storage**: the SQL schema creates the necessary buckets automatically

### 4. Create Admin User

1. Go to Supabase → Authentication → Users
2. Click "Add User" and create your admin account
3. Go to SQL Editor and run:
```sql
UPDATE public.profiles 
SET role = 'admin' 
WHERE id = 'your-user-uuid-here';
```

### 5. Run Development Server

```bash
npm run dev
# Open http://localhost:3000
```

---

## 📦 Production Deployment (Vercel)

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Luxe Bistro restaurant system"
git branch -M main
git remote add origin https://github.com/yourusername/luxe-restaurant.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project" → Import from GitHub
3. Select your `luxe-restaurant` repository
4. **Framework Preset**: Next.js (auto-detected)
5. **Root Directory**: `./` (leave default)
6. **Build Command**: `npm run build` (auto-detected)

### Step 3: Environment Variables on Vercel

In Vercel project settings → Environment Variables, add ALL variables from your `.env.local`:

| Variable | Environment |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | All |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | All |
| `SUPABASE_SERVICE_ROLE_KEY` | Production, Preview |
| `NEXT_PUBLIC_RESTAURANT_WHATSAPP` | All |
| `NEXT_PUBLIC_RESTAURANT_NAME` | All |
| `NEXT_PUBLIC_SITE_URL` | Production: your-domain.com |
| ... | All others |

### Step 4: Custom Domain (Optional)

1. Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_SITE_URL` to your domain

### Step 5: Update Supabase Allowed URLs

In Supabase → Authentication → URL Configuration:
- **Site URL**: `https://your-domain.com`
- **Redirect URLs**: `https://your-domain.com/auth/callback`

---

## 🗄️ Supabase Configuration Details

### Database Tables
| Table | Purpose |
|-------|---------|
| `profiles` | User accounts (extends auth.users) |
| `categories` | Menu categories |
| `products` | Menu items with customizations |
| `reviews` | Product ratings and reviews |
| `offers` | Discount codes and promotions |
| `addresses` | Saved delivery addresses |
| `orders` | Customer orders with full details |
| `order_status_history` | Status change audit trail |
| `newsletter_subscribers` | Email list |
| `contact_messages` | Contact form submissions |
| `settings` | Site configuration |

### Storage Buckets
- `product-images` — Product photos (public)
- `category-images` — Category banners (public)
- `offer-banners` — Promotion images (public)
- `avatars` — User profile pictures (private)

### Realtime Tables
- `orders` — Live order updates for tracking and admin
- `order_status_history` — Status change notifications
- `products` — Inventory/availability changes

---

## 📲 WhatsApp Integration

The WhatsApp integration uses the **click-to-chat** API — no business account needed.

**How it works:**
1. Customer completes checkout form
2. Order is saved to Supabase with GPS coordinates
3. Google Maps link is generated from coordinates
4. Formatted WhatsApp message is built with all order details
5. WhatsApp deep-link opens automatically
6. Customer sends the pre-filled message to confirm

**Message format:**
```
🍽️ NEW ORDER — Luxe Bistro
━━━━━━━━━━━━━━━━━━━━━━
📋 Order #LB-20241201-0001

👤 Customer Details
Name: Muhammad Ali
Phone: +92 300 1234567
Address: House 5, Street 4, F-7/1
📍 Live Location: https://maps.google.com/?q=33.7,73.1

🛒 Order Summary
• Truffle Wagyu Burger × 1 — ₨3,200
• Lobster Risotto × 2 — ₨9,600

━━━━━━━━━━━━━━━━━━━━━━
💰 TOTAL: ₨12,800
💳 Payment: CASH ON DELIVERY
```

---

## 🔧 Customization Guide

### Change Restaurant Name/Info
Update `.env.local`:
```bash
NEXT_PUBLIC_RESTAURANT_NAME="Your Restaurant Name"
NEXT_PUBLIC_RESTAURANT_PHONE="+92 XXX XXXXXXX"
NEXT_PUBLIC_RESTAURANT_ADDRESS="Your Address"
NEXT_PUBLIC_RESTAURANT_WHATSAPP="+92XXXXXXXXXX"
```

### Change Brand Colors
In `tailwind.config.ts`, update the `brand` color palette:
```typescript
brand: {
  500: '#f94f14',  // Primary accent — change to your color
  600: '#ea340a',  // Darker shade
  // ...
}
```

### Add New Menu Categories
In Supabase SQL Editor:
```sql
INSERT INTO public.categories (name, slug, emoji, sort_order)
VALUES ('Your Category', 'your-category', '🍕', 9);
```

### Add Products via Admin
Navigate to `/admin/products` → Click "Add Product" → Fill the form.

---

## 🛡️ Security Checklist

- [x] Supabase Row Level Security enabled on all tables
- [x] Admin routes protected via Next.js middleware
- [x] Service Role key only used server-side
- [x] Input validation with Zod on all API routes
- [x] Rate limiting on order creation (5 orders/min/IP)
- [x] Content Security Policy headers configured
- [x] X-Frame-Options: DENY
- [x] Referrer-Policy configured
- [x] Environment variables never exposed client-side (except `NEXT_PUBLIC_*`)
- [x] No SQL injection (Supabase parameterised queries)
- [x] XSS protection headers

---

## 📊 Performance Optimizations

- Next.js Image component for automatic WebP conversion
- Font subsetting with `next/font`
- React Query for caching API responses
- Zustand with localStorage persistence for cart
- Lazy loading with `loading="lazy"` on non-critical images
- Static pages where possible
- API routes with proper cache headers

---

## 🧪 Available Scripts

```bash
npm run dev          # Development server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run type-check   # TypeScript check (no emit)
npm run format       # Prettier format all files
```

---

## 📱 Pages Reference

| Route | Page | Auth Required |
|-------|------|---------------|
| `/` | Homepage | No |
| `/menu` | Full menu with filters | No |
| `/menu/[slug]` | Product detail | No |
| `/checkout` | Checkout with GPS | No |
| `/order-success` | Confirmation + WhatsApp | No |
| `/track-order` | Live order tracking | No |
| `/offers` | Deals & coupons | No |
| `/about` | Restaurant story | No |
| `/contact` | Contact form | No |
| `/auth/login` | Sign in | No |
| `/auth/register` | Create account | No |
| `/admin/dashboard` | Admin home | **Admin** |
| `/admin/orders` | Order management | **Admin** |
| `/admin/products` | Product CRUD | **Admin** |
| `/admin/analytics` | Charts & KPIs | **Admin** |

---

## 🤝 Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 14.2 | React framework + App Router |
| TypeScript | 5.5 | Type safety |
| Tailwind CSS | 3.4 | Utility-first styling |
| Framer Motion | 11 | Animations |
| Supabase | 2.45 | Database, Auth, Storage, Realtime |
| Zustand | 4.5 | Cart state management |
| React Query | 5.51 | Server state + caching |
| React Hook Form | 7.52 | Form management |
| Zod | 3.23 | Schema validation |
| Recharts | 2.12 | Admin charts |
| Lucide React | 0.414 | Icons |
| React Hot Toast | 2.4 | Notifications |

---

## 📄 License

MIT License — free to use for personal and commercial projects.

---

## 🙋 Support

- Open an issue on GitHub for bugs
- WhatsApp: check `.env.example` for support contact
- Supabase docs: [supabase.com/docs](https://supabase.com/docs)
- Next.js docs: [nextjs.org/docs](https://nextjs.org/docs)

---

*Built with ❤️ for the Pakistani food industry*
