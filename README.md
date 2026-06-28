# SubsFlow — SaaS Subscription Management Platform

A production-ready multi-tenant SaaS platform for subscription management with **double-entry bookkeeping** built in.

## 🏗️ Architecture

```
saas-subscription/
├── backend/                    # Django REST API
│   ├── apps/
│   │   ├── tenants/            # Multi-tenancy: models, middleware, permissions
│   │   ├── users/              # Custom User model + JWT auth
│   │   ├── customers/          # Customer CRUD (tenant-scoped)
│   │   ├── subscriptions/      # Plans + Subscriptions CRUD
│   │   ├── billing/            # Invoice generation engine
│   │   ├── payments/           # Payment recording
│   │   ├── accounting/         # Double-entry bookkeeping engine
│   │   └── reports/            # Income Statement + Balance Sheet
│   └── core/                   # Django settings + URL routing
└── frontend/                   # React (Vite) SPA
    └── src/
        ├── api/                # Axios client + all endpoint functions
        ├── context/            # AuthContext (JWT storage + refresh)
        ├── components/         # Layout, DataTable, PageHeader
        ├── hooks/              # useApi hook
        └── pages/              # One folder per module
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+, PostgreSQL 14+, Node.js 18+

### Backend Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# 4. Create database
createdb saas_db

# 5. Run migrations
python manage.py migrate

# 6. Seed demo data (creates superuser + demo tenant + sample records)
python manage.py seed_demo

# 7. Start server
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# VITE_API_BASE_URL=http://localhost:8000

# 3. Start dev server
npm run dev
# → http://localhost:5173
```

### Demo Login
| Role | Email | Password |
|------|-------|----------|
| Superuser (platform admin) | admin@example.com | admin123 |
| Tenant Admin (Acme Corp) | acme@example.com | acme1234 |

---

## 🔐 Multi-Tenancy Architecture

Every database table includes a `tenant_id` foreign key. Isolation is enforced at three layers:

1. **Middleware** (`TenantMiddleware`): Reads `request.user.tenant` on every request and sets `request.tenant`
2. **Querysets**: Every ViewSet filters by `tenant=request.tenant` — cross-tenant access is impossible
3. **Serializers**: Validate that related objects (customer, plan) belong to the same tenant

On tenant creation, the system automatically:
- Creates the Tenant record
- Creates an admin User linked to that tenant
- Seeds the default Chart of Accounts (Cash, AR, Deferred Revenue, Subscription Revenue)

---

## 📊 Double-Entry Bookkeeping

### The Golden Rule
> **Every transaction must have equal debits and credits.**

This is enforced programmatically — `JournalEntry.is_balanced()` is asserted after every entry.

### Chart of Accounts

| Account | Code | Type | Normal Balance |
|---------|------|------|---------------|
| Cash | CASH | Asset | Debit |
| Accounts Receivable | AR | Asset | Debit |
| Deferred Revenue | DEFERRED_REV | Liability | Credit |
| Subscription Revenue | SUB_REV | Revenue | Credit |

### Transaction Flows

#### 1. Invoice Created (Monthly Billing)
```
DR  Accounts Receivable    $99.99   ← customer owes us
    CR  Deferred Revenue   $99.99   ← not earned yet (service not delivered)
```
*Why Deferred Revenue?* The subscription period hasn't happened yet. We've billed the customer but haven't earned the revenue.

#### 2. Payment Received
```
DR  Cash                   $99.99   ← money in bank
    CR  Accounts Receivable $99.99  ← customer no longer owes us
```
*The receivable clears; cash increases.*

#### 3. Revenue Recognition (Month-End)
```
DR  Deferred Revenue       $99.99   ← we've now delivered the service
    CR  Subscription Revenue $99.99 ← move to earned revenue
```
*Now the revenue appears on the Income Statement.*

### Why This Matters
- **Deferred Revenue** is a liability (we owe the service to customers)
- Revenue only hits the Income Statement **after** the service period passes
- This complies with GAAP/IFRS revenue recognition principles (ASC 606)

---

## 🌐 API Documentation

### Authentication
All endpoints require: `Authorization: Bearer <access_token>`

### Auth Endpoints
```
POST /api/auth/login/          → { access, refresh, user, tenant }
POST /api/auth/refresh/        → { access }
GET  /api/auth/users/me/       → current user info
```

### Tenant Management (Superuser only)
```
GET    /api/tenants/           → list all tenants
POST   /api/tenants/           → create tenant + admin user + chart of accounts
GET    /api/tenants/current/   → current user's tenant
```

### Customers
```
GET    /api/customers/         → list (tenant-scoped)
POST   /api/customers/         → create
PATCH  /api/customers/{id}/    → update
DELETE /api/customers/{id}/    → delete
```

### Subscription Plans
```
GET    /api/subscriptions/plans/        → list plans
POST   /api/subscriptions/plans/        → create plan
PATCH  /api/subscriptions/plans/{id}/   → update
DELETE /api/subscriptions/plans/{id}/   → delete
```

### Subscriptions
```
GET    /api/subscriptions/      → list (filter: ?status=active)
POST   /api/subscriptions/      → create { customer, plan, start_date }
PATCH  /api/subscriptions/{id}/ → update status
```

### Billing
```
GET  /api/billing/invoices/              → list invoices (filter: ?status=sent)
POST /api/billing/invoices/run-monthly/  → generate invoices for all active subs
```

### Payments
```
GET  /api/payments/   → list payments
POST /api/payments/   → record payment { invoice, amount, payment_date, method }
```

### Accounting
```
GET  /api/accounting/accounts/                              → chart of accounts with balances
GET  /api/accounting/journal-entries/                       → all journal entries
POST /api/accounting/journal-entries/recognize-revenue/     → month-end revenue recognition
```

### Reports
```
GET /api/reports/income-statement/   → recognized revenue
GET /api/reports/balance-sheet/      → assets, liabilities, equity
GET /api/reports/dashboard/          → summary metrics
```

---

## 🚀 Deployment

### Backend (Render / Railway)

**Environment Variables:**
```env
SECRET_KEY=<generate with: python -c "import secrets; print(secrets.token_hex(50))">
DEBUG=False
ALLOWED_HOSTS=your-backend-domain.onrender.com
DB_NAME=your_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=your_db_host
DB_PORT=5432
CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app
```

**Build Command:** `./build.sh`  
**Start Command:** `gunicorn core.wsgi:application --bind 0.0.0.0:$PORT`

### Frontend (Vercel)

**Environment Variables:**
```env
VITE_API_BASE_URL=https://your-backend.onrender.com
```

**Build Command:** `npm run build`  
**Output Directory:** `dist`

---

## ✅ End-to-End Workflow Test

```bash
# 1. Create tenant (as superuser)
POST /api/tenants/
{ "name": "Test Co", "slug": "test-co", "email": "test@co.com",
  "admin_email": "admin@test.co", "admin_password": "pass1234" }

# 2. Login as tenant admin
POST /api/auth/login/
{ "email": "admin@test.co", "password": "pass1234" }
→ save access token

# 3. Create a plan
POST /api/subscriptions/plans/
{ "name": "Basic", "price": "49.99", "billing_cycle": "monthly" }

# 4. Create a customer
POST /api/customers/
{ "name": "Jane Doe", "email": "jane@example.com" }

# 5. Create subscription
POST /api/subscriptions/
{ "customer": 1, "plan": 1, "start_date": "2025-01-01" }

# 6. Run monthly billing (generates invoice + DR AR / CR Deferred Revenue)
POST /api/billing/invoices/run-monthly/

# 7. Record payment (DR Cash / CR AR)
POST /api/payments/
{ "invoice": 1, "amount": "49.99", "payment_date": "2025-01-15", "method": "bank_transfer" }

# 8. Recognize revenue (DR Deferred Revenue / CR Subscription Revenue)
POST /api/accounting/journal-entries/recognize-revenue/

# 9. View reports
GET /api/reports/income-statement/   → shows $49.99 subscription revenue
GET /api/reports/balance-sheet/      → shows $49.99 cash, $0 AR, $0 deferred
```

### Vercel deployment (get direct link)

If you deploy the `frontend/` project to Vercel, the platform provides a direct URL. Use the Vercel CLI to list deployments or to publish and get the production URL:

```bash
# install (one-time)
npm i -g vercel

# login (interactive)
vercel login

# from the `frontend` folder: deploy (production)
cd frontend
vercel --prod --confirm

# or list latest deployments for your account
vercel ls

# after deployment the CLI prints the production URL, for example:
# https://your-project.vercel.app
```

If you'd rather use the Vercel web UI: open https://vercel.com → select the frontend project → Deployments → open the latest deployment and click "Visit" to get the direct URL.

Also ensure `VITE_API_BASE_URL` is set in Vercel Environment Variables to your backend URL before (re)deploying.

