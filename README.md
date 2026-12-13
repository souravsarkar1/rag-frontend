# ViralLens Frontend

Next.js 16 (App Router) + React 19 + TypeScript web application for **ViralLens** — enabling users to authenticate, upload and replace PDF documents with live processing status updates, and chat with their document library with Markdown rendering and expandable page citations.

> For full-stack setup and product-level overview, see the [Root README](../README.md). For the API and RAG pipeline, see the [Backend README](../backend/README.md).

---

## Table of Contents

1. [How to Run It](#how-to-run-it)
2. [How It Works](#how-it-works)
3. [Decisions and Trade-offs](#decisions-and-trade-offs)
4. [What We Chose Not to Build (and Why)](#what-we-chose-not-to-build-and-why)
5. [Biggest Risks (Frontend)](#biggest-risks-frontend)

---

## How to Run It

### Prerequisites

- **Node.js 20+** and `npm`
- **ViralLens Backend** running at `http://localhost:8000` (see [Backend README](../backend/README.md))

### 1. Configure Environment Variables

```bash
cd frontend
cp .env.example .env.local
```

Set `NEXT_PUBLIC_API_URL` in `.env.local` to point at the backend's `/api/v1` prefix:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

> **Note:** `frontend/.env.example` currently lists `http://localhost:8000/api` (missing `/v1`), while `src/lib/axios.ts` falls back to `http://localhost:8000/api/v1` if the variable is unset. Always include `/api/v1` in `.env.local` to match the FastAPI router.

### 2. Install & Run Development Server

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

### 3. Production Build & Linting

```bash
cd frontend
npm run lint
npm run build
npm run start
```

---

## How It Works

### Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- **Styling:** Tailwind CSS 4 (`@tailwindcss/turbopack`) + custom UI primitives (`Button`, `Card`, `Badge`, `Input`, `Modal`, `Dropdown`, `Spinner`, `Textarea`)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) with typed `useAppDispatch` / `useAppSelector`
- **HTTP Client:** Axios singleton (`src/lib/axios.ts`) with `withCredentials: true`, request/response interceptors, and error normalization
- **Forms & Validation:** React Hook Form + Zod (`@hookform/resolvers`)
- **Upload & Rendering:** `react-dropzone` (PDF drag-and-drop), `react-markdown` (structured assistant replies), `lucide-react` (icons), `sonner` (toast notifications)

### Project Structure

```text
frontend/
├── app/
│   ├── layout.tsx                   # Root layout: Geist fonts, ReduxProvider, AuthProvider, Toaster
│   ├── page.tsx                     # Public marketing/landing page
│   ├── login/page.tsx               # Login screen
│   ├── signup/page.tsx              # Signup screen
│   └── dashboard/
│       ├── layout.tsx               # Responsive DashboardLayout (Navbar + collapsible Sidebar)
│       ├── page.tsx                 # Overview stats, recent docs, 2s status polling, quick actions
│       ├── documents/page.tsx       # Document library, search/status filter, upload & replace modals
│       ├── chat/page.tsx            # Auto-redirects to latest chat unless `?new=1`
│       ├── chat/[id]/page.tsx       # Active conversation view
│       └── settings/page.tsx        # Profile, Password, and Account tabs + logout
└── src/
    ├── components/
    │   ├── auth/AuthForm.tsx        # Shared Login/Signup form with Zod validation
    │   ├── chat/                    # ChatView, ChatMessage (+ CitationCard), ChatInput, ConversationSidebar
    │   ├── documents/               # DocumentList, DocumentCard, FileUpload (dropzone + progress)
    │   ├── layout/                  # DashboardLayout, Navbar, Sidebar
    │   └── ui/                      # Reusable design-system primitives
    ├── hooks/redux.ts               # Typed Redux hooks
    ├── lib/                         # axios.ts (singleton client), utils.ts (formatting, cn)
    ├── providers/AuthProvider.tsx   # Dispatches initializeAuth() on mount
    ├── schemas/auth.schema.ts       # Zod schemas for login, signup, profile, password
    ├── services/                    # API adapters mapping snake_case backend payloads to camelCase UI types
    ├── store/slices/                # authSlice, documentSlice, chatSlice
    └── types/                       # TypeScript contracts (api, auth, document, chat)
```

### Core Flows

1. **Authentication Initialization (`AuthProvider` + `authSlice` + `axios.ts`):**
   - On mount, `AuthProvider` dispatches `initializeAuth()`, which checks `localStorage.getItem('accessToken')` and calls `GET /api/v1/auth/me` with `withCredentials: true` (sending HttpOnly cookies alongside a Bearer header).
   - Login/Signup submit through `AuthForm` → `authService` → `authSlice`, storing state in Redux and routing to `/dashboard`.
   - On `401` responses, the Axios response interceptor attempts a single serialized token refresh (`POST /api/v1/auth/refresh`), retrying queued requests or clearing tokens and redirecting to `/login`.

2. **Document Upload, Versioning & Status Polling (`FileUpload` + `DocumentList` + `documentSlice`):**
   - `FileUpload` uses `react-dropzone` to validate PDF MIME/extension and `25 MB` max size client-side, supporting multi-file uploads (up to 5) with per-file Axios upload progress bars and retry buttons.
   - Replacing a document opens a modal embedding `FileUpload` in single-file mode calling `POST /api/v1/documents/{id}/replace`.
   - Both `DashboardPage` and `DocumentList` run a `setInterval` poller every **2 seconds** whenever any document has status `pending` or `processing`, automatically stopping once all documents settle to `processed` or `failed`. Failed cards display the backend `processingError`.

3. **RAG Chat & Citations (`ChatView` + `ChatInput` + `ChatMessage` + `chatSlice`):**
   - `ConversationSidebar` loads the user's conversation list once (`conversationsLoaded` guard prevents duplicate fetches) and supports switching or deleting threads.
   - Submitting a prompt (or clicking a quick-prompt chip on a new chat) optimistically appends a temporary user message to Redux, shows a `"Thinking..."` spinner while `POST /api/v1/chat` resolves, appends the assistant response, and replaces the URL to `/dashboard/chat/{conversationId}` for newly created threads.
   - `ChatMessage` renders assistant responses with `react-markdown` and provides a collapsible **Sources (N)** toggle displaying `CitationCard` items (document name, page badge, excerpt, and one-click copy).

4. **API Adaptation Layer (`src/services/*.ts`):**
   - `document.service.ts` and `chat.service.ts` explicitly translate snake_case backend responses (`original_filename`, `total_pages`, `conversation_id`, `sources`) into camelCase frontend models (`Document`, `Conversation`, `ChatMessage`, `Citation`), isolating UI components from backend wire formats.

---

## Decisions and Trade-offs

| Decision | Why We Made It | Trade-off Accepted |
|---|---|---|
| **Client-rendered dashboard + Redux Toolkit instead of RSC/Server Actions or TanStack Query** | Centralized, predictable client state across sidebar, dashboard stats, document list, and chat threads with zero prop drilling and straightforward optimistic updates. | Gives up Next.js Server Component data preloading, automatic cache invalidation/revalidation (which TanStack Query gives out of the box), and adds boilerplate via thunks/slices. |
| **2-second polling (`setInterval`) for document processing status** | Simple, stateless, works over standard REST without adding WebSockets or SSE infrastructure to FastAPI. | Generates periodic full-list `GET /documents` requests while jobs run; `fetchDocuments` refreshes the whole list rather than polling `GET /documents/{id}/status` for just active IDs. |
| **Client-side search & status filtering in `DocumentList`** | Instant filtering UX with zero network round-trips for small-to-medium document libraries. | Only filters the currently loaded page (`default page_size=20`); users with >20 documents won't see matches from page 2+ unless pagination/server-search is wired. |
| **Optimistic user message + full-response wait (no streaming)** | Matches the backend's atomic non-streaming `POST /api/v1/chat` endpoint and keeps Markdown + citation rendering deterministic. | Users stare at a `"Thinking..."` indicator for the entire local LLM generation time rather than seeing progressive tokens. |
| **Custom lightweight UI primitives + Tailwind CSS 4** | Keeps bundle size small, avoids heavy component-library lock-in, and gives full styling control. | Fewer built-in accessibility primitives (e.g., focus traps, keyboard navigation in custom `Modal`/`Dropdown`) compared to headless libraries like Radix UI. |
| **Dedicated service mappers (`mapBackendDocument`, `mapBackendMessage`)** | Decouples frontend TypeScript types from backend Python naming conventions. | Requires keeping mappers manually synchronized whenever backend schemas evolve (and currently `auth.service.ts` lacks a mapper for `TokenResponse` / `UserResponse` snake_case fields). |

---

## What We Chose Not to Build (and Why)

- **Streaming Token Renderer:** Deferred until the backend exposes an SSE/streaming chat endpoint.
- **Inline PDF Viewer & Citation Deep-Linking:** Clicking a citation currently lets you read and copy the 200-character excerpt rather than opening the PDF at that exact page. Deferred to avoid heavy PDF.js viewer integration in v1.
- **Per-Document Chat Selector:** `ChatInput` accepts an optional `documentId` prop in its signature, but `chatService.sendMessage` does not send it (matching backend scope) and no UI picker was built yet.
- **Next.js Server-Side Auth Middleware (`middleware.ts`):** Deferred to keep auth logic in one place (`AuthProvider` + `axios.ts`), accepting client-side redirect behavior for now.
- **Pagination Controls on Documents & Conversations:** Backend supports `page` and `page_size`, but UI pagination controls were deferred for initial simplicity.
- **Functional OAuth, Forgot Password & Settings Mutations:** OAuth buttons (Google/GitHub), `/forgot-password` link, and Settings profile/password forms were scaffolded as UI previews while backend endpoints remain out of scope.
- **Frontend Unit/E2E Test Suite (Vitest / Playwright):** Deferred during rapid UI iteration; only TypeScript compilation and ESLint are currently configured.

---

## Biggest Risks (Frontend)

1. **Auth Contract & Session Mismatches (Critical):**
   - **Refresh flow broken:** `axios.ts` posts `{}` to `/auth/refresh` and expects `{ accessToken }` (camelCase), while the backend expects `{ refresh_token }` in the body and returns `{ access_token, refresh_token }` (snake_case). Expired 30-minute access tokens will fail silent refresh and force-redirect users to `/login`.
   - **Login/Signup/Me field casing mismatch:** Backend returns `access_token` / `full_name` / `created_at` (snake_case), whereas `authSlice.ts` reads `response.accessToken` (storing `"undefined"` in `localStorage`) and `SettingsPage` reads `user.fullName` / `user.createdAt`.
   - **XSS exposure via `localStorage`:** Storing tokens in `localStorage` exposes them to any XSS vector; migrating purely to the backend's HttpOnly cookie flow (and removing `localStorage` token checks) eliminates this surface.
2. **Unauthenticated Route Flash (No SSR/Middleware Guard):**
   Because there is no Next.js `middleware.ts` checking the `access_token` cookie before rendering `/dashboard/*`, unauthenticated visitors briefly load the client dashboard bundle before client-side auth checks redirect them.
3. **Dead / Unwired UI Controls Eroding User Trust:**
   - **Settings page:** Profile update (`PATCH /api/v1/users/me`) and Password change (`POST /api/v1/auth/change-password`) call endpoints that do not exist on the backend and will fail with 404/405.
   - **AuthForm:** Google and GitHub OAuth buttons have no `onClick` handlers, and `"Forgot password?"` links to `/forgot-password`, which does not exist (404).
4. **Pagination & Polling Scalability Limits:**
   - `DocumentList` fetches only page 1 (20 items) and filters client-side; users with >20 documents cannot access older documents from the UI.
   - `DashboardPage` and `DocumentList` both poll `GET /documents` every 2s when jobs are active, and `DashboardPage` currently logs render state (`console.log`) on every render.
   - `chatSlice` permanently sets `conversationsLoaded = true` after the first fetch, so conversations created in another tab won't appear until a full reload.
5. **Environment Configuration Trap:**
   Copying `frontend/.env.example` verbatim sets `NEXT_PUBLIC_API_URL=http://localhost:8000/api` instead of `http://localhost:8000/api/v1`, causing every API request to 404 unless manually fixed.
6. **Zero Automated Frontend Test Coverage:**
   With no Jest/Vitest or Playwright suite, API contract drift (like snake_case vs. camelCase mismatches or broken refresh flows) isn't caught automatically during `npm run build` or `npm run lint`.
