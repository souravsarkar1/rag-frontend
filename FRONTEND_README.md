# ViralLens Document AI Frontend

A production-quality Next.js 16 frontend for the ViralLens document intelligence application.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **State Management**: Redux Toolkit + React Redux
- **API Client**: Axios with interceptors
- **Forms**: React Hook Form + Zod validation
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Markdown**: React Markdown

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### Build

```bash
npm run build
npm run start
```

### Linting

```bash
npm run lint
```

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   └── dashboard/         # Protected dashboard routes
│       ├── layout.tsx     # Dashboard layout with sidebar
│       ├── page.tsx       # Overview dashboard
│       ├── documents/     # Document management
│       ├── chat/          # AI chat interface
│       └── settings/      # User settings
├── components/
│   ├── ui/                # Reusable UI components
│   ├── layout/            # Layout components (Navbar, Sidebar)
│   ├── auth/              # Authentication forms
│   ├── dashboard/         # Dashboard-specific components
│   ├── documents/         # Document components
│   └── chat/              # Chat components
├── store/
│   ├── index.ts           # Redux store configuration
│   ├── provider.tsx       # Redux Provider
│   ├── hooks.ts           # Typed Redux hooks
│   └── slices/
│       ├── authSlice.ts   # Authentication state
│       ├── documentSlice.ts # Document state
│       └── chatSlice.ts   # Chat state
├── services/
│   ├── auth.service.ts    # Auth API calls
│   ├── document.service.ts # Document API calls
│   ├── chat.service.ts    # Chat API calls
│   └── user.service.ts    # User API calls
├── lib/
│   ├── axios.ts           # Axios instance with interceptors
│   └── utils.ts           # Utility functions
├── hooks/
│   └── redux.ts           # Typed Redux hooks
├── schemas/
│   └── auth.schema.ts     # Zod validation schemas
├── types/
│   ├── api.types.ts       # Generic API types
│   ├── auth.types.ts      # Authentication types
│   ├── document.types.ts  # Document types
│   └── chat.types.ts      # Chat types
└── providers/
    └── AuthProvider.tsx   # Auth initialization provider
```

## Redux Architecture

### Slices

1. **authSlice** - Authentication state
   - `user`, `accessToken`, `isAuthenticated`, `loading`, `error`
   - Actions: `setCredentials`, `logout`, `setUser`
   - Thunks: `initializeAuth`, `loginUser`, `signupUser`, `logoutUser`

2. **documentSlice** - Document management
   - `documents`, `total`, `loading`, `error`, `uploadProgress`, `selectedDocument`
   - Actions: `setUploadProgress`, `clearUploadProgress`, `setSelectedDocument`
   - Thunks: `fetchDocuments`, `uploadDocument`, `deleteDocument`, `replaceDocument`

3. **chatSlice** - Chat conversations
   - `conversations`, `currentConversation`, `messages`, `loading`, `error`, `totalConversations`
   - Actions: `setCurrentConversation`, `addMessage`, `setMessages`, `clearMessages`
   - Thunks: `fetchConversations`, `fetchConversation`, `sendMessage`, `deleteConversation`

### Typed Hooks

Use `useAppDispatch` and `useAppSelector` from `@/hooks/redux` for type-safe Redux access.

## Axios Configuration

Located at `src/lib/axios.ts`:

- Base URL from `NEXT_PUBLIC_API_URL`
- Request interceptor attaches `Authorization: Bearer <token>` header
- Response interceptor handles 401 errors with token refresh attempt
- Prevents infinite refresh loops
- Normalizes error responses

**Important**: Tokens are stored in `localStorage` for development. For production, use HttpOnly cookies with a backend that supports secure cookie-based authentication.

## Expected Backend API Contracts

### Authentication

```
POST   /api/auth/signup       # { fullName, email, password, confirmPassword } -> { user, accessToken }
POST   /api/auth/login        # { email, password, rememberMe? } -> { user, accessToken }
POST   /api/auth/logout       # -> void
GET    /api/auth/me           # -> User
POST   /api/auth/refresh      # -> { accessToken } (optional, for token refresh)
POST   /api/auth/change-password # { currentPassword, newPassword, confirmNewPassword } -> void
PATCH  /api/users/me          # { fullName?, email? } -> User
```

### Documents

```
POST   /api/documents/upload          # multipart/form-data (file) -> { document, message }
GET    /api/documents                 # ?search=&status=&page=&pageSize= -> { documents[], total }
GET    /api/documents/:id             # -> Document
DELETE /api/documents/:id             # -> void
POST   /api/documents/:id/replace     # multipart/form-data (file) -> { document, message }
```

### Chat

```
POST   /api/chat                      # { message, conversationId?, documentId? } -> { message, conversation }
GET    /api/chat/conversations        # ?page=&pageSize= -> { conversations[], total }
GET    /api/chat/conversations/:id    # -> { conversation, messages[] }
DELETE /api/chat/conversations/:id    # -> void
```

### Response Format

All responses follow:
```typescript
interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}
```

Errors:
```typescript
interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, string[]>;
  statusCode: number;
}
```

## Authentication Assumptions

1. **Token Storage**: Currently uses `localStorage` for access token. Backend should implement HttpOnly cookies for production.
2. **Token Refresh**: Axios interceptor attempts refresh on 401. Backend must provide `/api/auth/refresh` endpoint.
3. **Session Handling**: On refresh failure, user is redirected to `/login`.
4. **Protected Routes**: Client-side protection via `AuthProvider` and dashboard layout. Backend must validate all API requests.
5. **No SSR Auth**: Authentication is client-side only. For SSR protection, implement middleware.

## Key Features Implemented

- ✅ Landing page with hero, features, how-it-works, CTA
- ✅ Signup/Login with validation, password visibility, OAuth buttons (UI only)
- ✅ Dashboard with sidebar navigation, stats, recent documents
- ✅ Document management: list, search, filter, upload, delete, replace
- ✅ Drag-and-drop file upload with progress, validation
- ✅ Chat interface with conversations sidebar, markdown rendering, citations
- ✅ Settings: profile, password change, account info, logout
- ✅ Redux Toolkit with typed hooks
- ✅ Axios interceptors for auth and error handling
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Loading, empty, error states
- ✅ Toast notifications
- ✅ TypeScript strict mode
- ✅ ESLint configuration

## Backend Dependencies

The following backend endpoints must be implemented:

1. Authentication endpoints (signup, login, logout, me, refresh, change-password)
2. Document CRUD endpoints (upload, list, get, delete, replace)
3. Chat endpoints (send message, list conversations, get conversation, delete conversation)
4. User profile endpoint (get, update)

The frontend expects JSON responses matching the types defined in `src/types/`.

## Deployment

1. Set `NEXT_PUBLIC_API_URL` to your production API URL
2. Run `npm run build`
3. Deploy the `.next` output to your hosting platform (Vercel, Netlify, etc.)
4. Ensure backend CORS allows your frontend domain

## License

MIT