# QueryBridge Architecture & Design Specifications

QueryBridge is built as a highly secure, modern multi-source analytics SaaS playground. This document details the architectural patterns, folder hierarchy, database relations, Role-Based Access Control (RBAC), and API designs.

---

## 1. High-Level Architecture

QueryBridge utilizes a **three-tier architecture** built on Next.js 15:

1. **Client Tier (Next.js 15 + Tailwind CSS v4 + React 19):**
   - Implements CodeMirror 6 with dynamic language syntax parsers.
   - Leverages Recharts for live dynamic visualization rendering.
   - Incorporates a premium grid system featuring glassmorphic sidebar visual states.
   
2. **Secure Controller Tier (Next.js API Routes + Custom SQL Parser Engine):**
   - Validates SQL syntax to block destructive queries (`DROP`, `DELETE`, `UPDATE`, `ALTER`, etc.).
   - Utilizes custom cryptographic functions to encrypt/decrypt dynamic target connection configurations.
   - Dynamic Connection pooling using dynamic PG, MySQL, and SQLite connection drivers.
   
3. **Storage Tier (PostgreSQL + Prisma ORM):**
   - Tracks saved queries, logs performance metrics, users credentials, widgets, and dynamic layouts.

---

## 2. Folder Structure

```
D:\ProjectsPM\QueryBridge\
├── prisma/
│   └── schema.prisma           # Prisma PostgreSQL database schema
├── src/
│   ├── app/                    # Next.js 15 App Router Pages
│   │   ├── api/                # Core API Routing
│   │   │   ├── auth/           # NextAuth login and session handling
│   │   │   ├── execute/        # SECURE SQL execution, validation and runtime logging
│   │   │   ├── datasources/    # Connection CRUD & testing endpoints
│   │   │   ├── queries/        # Saved query folders, tags, favorites
│   │   │   ├── dashboards/     # Interactive dashboard widgets layout saves
│   │   │   └── ai/             # Rules-based SQL helper endpoint
│   │   ├── login/              # Premium Custom Dark Auth Page
│   │   ├── editor/             # Live CodeMirror execution workspace page
│   │   ├── dashboards/         # Dashboards listing, builder, and public share routes
│   │   ├── queries/            # Folder-based queries manager
│   │   ├── datasources/        # Connections form, credentials tester
│   │   ├── settings/           # Role configuration controls
│   │   ├── layout.tsx          # Collapsible sidebar main wrapper layout
│   │   └── page.tsx            # Main Analytics Dashboard (KPI stats cards, logs)
│   ├── components/             # Reusable UI Controls
│   │   ├── sidebar.tsx         # Collapsible responsive glassmorphic nav sidebar
│   │   ├── data-grid.tsx       # Searchable pagination table grid with CSV download
│   │   ├── chart-render.tsx    # Responsive Recharts adapter
│   │   ├── query-editor-client.tsx # Dynamic SQL CodeMirror wrapper
│   │   └── dashboard-grid.tsx  # KPI Cards and widget layouts builder
│   ├── lib/                    # Server Helpers & Utilities
│   │   ├── crypto.ts           # Credentials AES-256-GCM encryption/decryption
│   │   ├── db-adapters.ts      # Multi-database driver pool query execution wrappers
│   │   ├── sql-validator.ts    # Secure SQL query AST parser validator
│   │   └── prisma.ts           # Prisma client singleton
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   └── styles/
│       └── globals.css         # Tailwind v4 standard style directives
```

---

## 3. Database Relationships

The database system is organized with robust structural constraints:
- **User -> DataSource** (1-to-Many): A user manages custom data sources. If the User is deleted, data sources are cascade deleted.
- **User -> Query** (1-to-Many): If the user is removed, dynamic queries are cascade deleted.
- **User -> Dashboard** (1-to-Many): Dashboards are cascade deleted with the User.
- **Query -> Chart** (1-to-Many): A query can generate multiple visual chart configs. Deleting a query cascade deletes its charts.
- **Dashboard -> DashboardWidget** (1-to-Many): Widgets belong to a dashboard and are cascade deleted.
- **Chart -> DashboardWidget** (1-to-Many): A widget displays a chart. If the chart is deleted, the widget reference is set to `null` (`onDelete: SetNull`).
- **Query -> DashboardWidget** (1-to-Many): A widget can directly display raw tables. Deleting a query sets the widget's query reference to `null`.
- **Query -> QueryLog** (1-to-Many): Logs retain executed queries' performance stats. Deleting a query retains the performance logs with query reference set to `null`.

---

## 4. Role-Based Access Control (RBAC) Design

QueryBridge enforces 3 user roles:
1. **ADMIN:** Absolute access (Connect data sources, manage system logs, assign roles, create, edit, view, delete all items).
2. **ANALYST:** Full builder access (Write SQL, execute queries on connected data sources, design charts, build dashboards, export CSV, public link sharing). Cannot create/edit connection credentials.
3. **VIEWER:** Read-only access (View dashboards, read saved queries, look at results grids, download CSV exports). Cannot edit queries, run arbitrary SQL, or modify dashboards.

### RBAC Permission Matrix

| Feature | ADMIN | ANALYST | VIEWER |
| :--- | :---: | :---: | :---: |
| Run Arbitrary SQL | Yes | Yes | No |
| Save Queries / Charts | Yes | Yes | No |
| Connect/Test Data Sources | Yes | No | No |
| Design Dashboards | Yes | Yes | No |
| View Shared Dashboards | Yes | Yes | Yes (Public allowed) |
| Export results to CSV | Yes | Yes | Yes |
| Modify User Roles | Yes | No | No |

---

## 5. API Spec & Contracts

### `/api/execute`
- **Method:** `POST`
- **Body:** `{ queryId?: string, sql: string, datasourceId: string }`
- **Description:** Runs SQL validation, executes it on the specified data source, profiles query runtime, counts rows, records execution metrics, and logs the outcome.

### `/api/datasources`
- **Method:** `GET`, `POST`, `PUT`, `DELETE`
- **Description:** Manage connections. Connections config are encrypted inside the application database using AES-256-GCM.

### `/api/datasources/test`
- **Method:** `POST`
- **Body:** `{ type: 'POSTGRESQL'|'MYSQL'|'SQLITE', config: ConnectionConfig }`
- **Description:** Tests the dynamic adapter credentials dynamically without saving.

### `/api/queries`
- **Method:** `GET`, `POST`, `PUT`, `DELETE`
- **Description:** Manage saved SQL queries, organizes by folders, favorites status, and tags.

### `/api/dashboards`
- **Method:** `GET`, `POST`, `PUT`, `DELETE`
- **Description:** Save dynamic dashboard titles, details, list of widgets, layouts, and public share toggles.
