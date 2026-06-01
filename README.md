# QueryBridge – Multi-Source Analytics Playground

QueryBridge is an enterprise-grade, secure, multi-source analytics playground inspired by Metabase, Power BI, and Grafana. It enables analytical teams to connect to databases (PostgreSQL, MySQL, SQLite), execute SQL queries safely, visualize outputs with live Recharts configurations, organize saved query folders, design interactive dashboards (featuring raw tables, KPI cards, and visual components), and generate public unauthenticated share links.

---

## 🚀 Architectural Tech Stack

- **Frontend Framework:** Next.js 15 App Router + React 19 + TypeScript
- **Styling Core:** Tailwind CSS v4 + Premium Glassmorphism visual tokens
- **Authentication Gateway:** Auth.js (NextAuth v5) using a database Prisma Adapter with credential roles bypass
- **SQL Code Editor:** CodeMirror 6 with dynamic syntax highlighting, indentation, and comment filters
- **Relational Storage ORM:** PostgreSQL + Prisma ORM
- **Visual Visualizer Engine:** Recharts (Bar, Line, Area, Pie, Scatter)
- **Data Caching layer:** TanStack React Query v5

---

## 🔒 Security & Safe Queries Policies

QueryBridge is engineered to maintain high-integrity read-only access to user databases:
1. **SELECT-Only AST Engine (`src/lib/sql-validator.ts`):** Enforces write blocking and syntax sanitization on both client and server layers. All SQL statements are stripped of comments and strictly restricted to verbs starting with `SELECT` or `WITH` (for read-only CTE calculations). Structural mutations (`DROP`, `DELETE`, `UPDATE`, `ALTER`, `TRUNCATE`, `INSERT`, etc.) are completely prohibited.
2. **Encrypted Credentials Store (`src/lib/crypto.ts`):** Connection properties and database passwords are encrypted inside PostgreSQL tables using AES-256-CBC, preventing leaks even if database files are compromised.
3. **RBAC Permission Matrix (`src/lib/rbac.ts`):**
   - **ADMIN:** Absolute control (Connect data sources, change system configurations, modify user role levels).
   - **ANALYST:** Builder control (Write SQL queries, save statements, generate charts, compile dashboards, and share public links). Cannot modify datasource credentials.
   - **VIEWER:** View-only access (Look at dashboards, review query grids, export CSV files). Cannot modify SQL files or create dashboard components.

---

## 🛠️ Step-by-Step Installation & Local Setup

### 1. Clone & Set Environment Variables
Create a `.env` file at the project root `D:\ProjectsPM\QueryBridge\.env` and configure:

```env
# Application Database URL (Primary PostgreSQL)
DATABASE_URL="postgresql://username:password@localhost:5432/querybridge?schema=public"

# NextAuth Authentication Config
AUTH_SECRET="your_32_chars_long_next_auth_secret_key"
NEXTAUTH_URL="http://localhost:3000"

# Cryptographic Credentials Encryption Key
ENCRYPTION_KEY="your_32_chars_long_aes_secret_key"

# External OAuth Login Configs (Optional templates)
GOOGLE_CLIENT_ID="google_oauth_client_id"
GOOGLE_CLIENT_SECRET="google_oauth_client_secret"
```

### 2. Deploy Database Schema & Migrations
Synchronize your PostgreSQL database using the prepared Prisma structures:
```bash
npx prisma migrate dev --name init
```

### 3. Generate Prisma client libraries
```bash
npx prisma generate
```

### 4. Boot Dev Server
Launch your local workspace environment:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 💡 Developer Local Bypasses (Authentication)

For rapid mock auditing without OAuth or SMTP keys setup, use the custom login card at `/login` and select a bypass option:
- **👑 Admin Flow:** Input `admin@querybridge.com` (Auto-creates User model with `ADMIN` role).
- **🚀 Analyst Flow:** Input `analyst@querybridge.com` (Auto-creates User model with `ANALYST` role).
- **👁️ Viewer Flow:** Input `viewer@querybridge.com` (Auto-creates User model with `VIEWER` role).
Password is set by default to `password123`.

---

## 📊 Power BI Export Integration

QueryBridge contains a dedicated CSV compiler formatted explicitly to comply with Power BI Desktop's ingestion requirements:
1. In the **SQL Editor**, click **Power BI Export**.
2. The grid automatically compiles and triggers a CSV file download (`power_bi_bridge_export_*.csv`).
3. In **Power BI Desktop**, click **Get Data** -> **Text/CSV**, choose the downloaded file, and start mapping visual components!
