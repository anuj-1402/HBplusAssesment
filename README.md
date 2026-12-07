# HB+ Access Portal — Cross-Platform Google OAuth & Domain-Restricted App

# LIVE DEMO (strictly for `@hbplus.fit domain`) - (https://hbplusassesment.netlify.app)

# Current Version : Works Strictly for `@hbplus.fit` domains

# ANDROID DEMO - https://drive.google.com/drive/folders/1PytmI0dvef-03kR2RiBFHJRBf5cy58c1?usp=drive_link



# NOTE  (Regarding ANDROID in GOOGLE DRIVE VIDEO):  I've used the `@tcetmumbai.in` domain only for testing purposes in ANDROID  because I don't have access to an `@hbplus.fit` account. Otherwise, the app works strictly for `@hbplus.fit` only and blocks all other domains. To allow additional domains, append them to the `ALLOWED_DOMAINS` array in [`hb-auth-app/src/constants/auth.ts`](hb-auth-app/src/constants/auth.ts) (and update the domain list in [`hb-auth-app/supabase/schema.sql`](hb-auth-app/supabase/schema.sql))



A cross-platform **React Native + React Native for Web** (Expo SDK 52) application implementing **Google OAuth 2.0** via **Supabase**, strictly restricting access to verified **`@hbplus.fit`** email accounts with protected routing, database user storage, and role-based access control (RBAC).

> **Android Demo (Google Drive):** [https://drive.google.com/drive/folders/1PytmI0dvef-03kR2RiBFHJRBf5cy58c1?usp=drive_link](https://drive.google.com/drive/folders/1PytmI0dvef-03kR2RiBFHJRBf5cy58c1?usp=drive_link)

> **Live Web Deployment (Netlify):** [https://hbplusassesment.netlify.app](https://hbplusassesment.netlify.app)

---

## Features Implemented

- **Cross-Platform Single Codebase:** Runs on **Web** (`react-native-web` + Metro SPA export) and **Mobile** (Android & iOS via Expo).
- **Google OAuth 2.0 Login:** Clean **"Login with Google"** flow using PKCE across both Web and Mobile.
- **Strict Domain Restriction (`@hbplus.fit`):** Blocks all external domains (e.g., `@gmail.com`) and displays:
  > `"Access restricted. Please login using your official domain email."`
- **Protected Routes:** Unauthenticated users cannot access `/dashboard` directly via URL and are redirected to `/login`; authenticated users visiting `/login` are redirected to `/dashboard`.
- **Loading & Error States:** Initial session hydration screen (`LoadingScreen`), button-level OAuth spinner, logout spinner, and dismissible error alert banner.
- **Bonus — Database User Storage & RBAC (`Admin` / `User`):**
  - Authenticated users are automatically stored in PostgreSQL (`public.profiles`) with a default `user` role.
  - `admin` users unlock an **Admin Panel — Organization Directory** enforced by Supabase Row Level Security (RLS).
- **Secure Token Handling:** Uses `expo-secure-store` (chunked for large OAuth tokens) on Mobile, `localStorage` on Web, PKCE flow, and automatic token refresh.

---

## Tech Stack

- **Frontend:** React Native (`0.76`), Expo (`~52.0`), Expo Router (`~4.0`), React Native for Web, NativeWind v4 (Tailwind CSS)
- **Authentication & Database:** Supabase (`@supabase/supabase-js`) — Google OAuth 2.0, PostgreSQL, Row Level Security (RLS), and Auth Hooks
- **Mobile Auth & Secure Storage:** `expo-web-browser`, `expo-linking`, `expo-secure-store`
- **Testing:** Jest (`jest-expo`)

---

## Project Structure

```text
HB-Assesment/
├── README.md
├── netlify.toml                        # Netlify build & SPA redirect config
└── hb-auth-app/
    ├── app/
    │   ├── _layout.tsx                 # Root layout (NativeWind CSS + AuthProvider)
    │   ├── index.tsx                   # Entry redirect (/dashboard or /login)
    │   ├── (auth)/
    │   │   └── login.tsx               # Public Login Page
    │   └── (app)/
    │       ├── _layout.tsx             # Protected route guard
    │       └── dashboard.tsx           # Protected Dashboard + RBAC Admin Panel
    ├── src/
    │   ├── components/
    │   │   ├── GoogleSignInButton.tsx  # Google Sign-In button with loading state
    │   │   ├── LoadingScreen.tsx       # Full-screen auth loading state
    │   │   └── RoleBadge.tsx           # Admin / User role badge
    │   ├── constants/
    │   │   └── auth.ts                 # ALLOWED_DOMAIN, ALLOWED_DOMAINS, DOMAIN_ERROR_MESSAGE
    │   ├── context/
    │   │   └── AuthContext.tsx         # Global auth state, OAuth flow, session & profile sync
    │   ├── lib/
    │   │   ├── domainValidator.ts      # Strict email domain validation helper
    │   │   ├── supabase.ts             # Cross-platform Supabase client (PKCE + SecureStore)
    │   │   └── __tests__/
    │   │       └── domainValidator.test.ts
    │   └── types/
    │       └── auth.ts                 # UserRole & UserProfile interfaces
    ├── supabase/
    │   └── schema.sql                  # Profiles table, RLS policies, trigger & Auth Hook
    ├── .env.example                    # Environment variable template
    └── app.json                        # Expo config (scheme: hbplusapp, web.output: single)
```

---

## Setup Instructions

### 1. Prerequisites
- Node.js 18+ and npm
- A [Supabase](https://supabase.com) project
- A [Google Cloud Console](https://console.cloud.google.com) project with OAuth 2.0 credentials
- *(Optional for Mobile)* Android device/emulator with USB Debugging or Expo Development Build

### 2. Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd HB-Assesment/hb-auth-app
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` inside `hb-auth-app/` and fill in your Supabase credentials:
```bash
cp .env.example .env
```
```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

### 4. Configure Google OAuth 2.0 (Google Cloud Console)
1. Configure the **OAuth Consent Screen** (User Type: **External**, publish app or add test users).
2. Create an **OAuth 2.0 Client ID** (**Web application**):
   - **Authorized JavaScript origins:**
     - `http://localhost:8081`
     - `https://your-site.netlify.app` *(after deploying)*
   - **Authorized redirect URIs:**
     - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
3. Copy the **Client ID** and **Client Secret**.

### 5. Configure Supabase (Auth, Database & Domain Hook)
1. Go to **Authentication → Sign In / Providers → Google**, enable it, and paste your Google **Client ID** and **Client Secret**.
2. Go to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:8081` *(or your Netlify URL in production)*
   - **Redirect URLs:**
     - `http://localhost:8081/**`
     - `https://your-site.netlify.app/**`
     - `hbplusapp://**`
3. Open **SQL Editor**, paste the contents of [`hb-auth-app/supabase/schema.sql`](hb-auth-app/supabase/schema.sql), and click **Run**.
4. Go to **Authentication → Auth Hooks → Before User Created**, enable it, choose **Postgres**, and select **`public.restrict_email_domain`**.

### 6. Run Locally

- **Web (Browser):**
  ```bash
  npx expo start --web -c
  ```
  Opens at `http://localhost:8081`.

- **Mobile (Android device/emulator):**
  ```bash
  npx expo run:android
  ```
  *(On Linux with newer JDKs, set `JAVA_HOME=/usr/lib/jvm/java-17-openjdk` if needed. For subsequent runs without native changes, use `npx expo start --dev-client`.)*

### 7. Testing RBAC (`Admin` vs `User`)
New users default to `role = 'user'` in `public.profiles`. To test the Admin view:
1. Open **Supabase → Table Editor → `profiles`** (or SQL Editor).
2. Update the user's `role` column from `'user'` to `'admin'`.
3. Refresh `/dashboard` to see the **`ADMIN`** badge and the **Admin Panel — Organization Directory**.

### 8. Deploy Web to Netlify
`netlify.toml` is pre-configured at the repository root (`base = "hb-auth-app"`, `command = "npx expo export -p web"`, `publish = "dist"`, and `/* -> /index.html 200` SPA rewrite):
1. Import the repository on Netlify (build settings are read automatically from `netlify.toml`).
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in Netlify Environment Variables, then add the live Netlify URL to Google Cloud Authorized JavaScript origins and Supabase Redirect URLs.

---

## Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant App as Expo App (Web / Mobile)
    participant Google as Google OAuth 2.0
    participant Supa as Supabase Auth + Hook
    participant DB as Postgres (profiles + RLS)

    User->>App: Clicks "Login with Google"
    App->>Google: Redirects via PKCE (signInWithOAuth)
    User->>Google: Selects Google account
    Google->>Supa: Returns verified id_token / auth code
    Supa->>Supa: Runs Before User Created Hook (restrict_email_domain)

    alt Email domain != @hbplus.fit
        Supa-->>App: Aborts signup & returns 403 error redirect
        App->>App: Clears any session & shows restriction error on /login
    else Email domain == @hbplus.fit
        Supa->>DB: Creates auth user & trigger inserts public.profiles (role='user')
        Supa-->>App: Returns PKCE code -> exchanged for session JWT
        App->>App: Client guard isAllowedDomain() verifies email
        App->>DB: Fetches user profile & role (enforced by RLS)
        App-->>User: Navigates to protected /dashboard
    end
```

1. **Initiation:**
   - **Web:** `supabase.auth.signInWithOAuth` redirects to Google with `redirectTo: window.location.origin`.
   - **Mobile:** `supabase.auth.signInWithOAuth` uses `skipBrowserRedirect: true` with `Linking.createURL('login', { scheme: 'hbplusapp' })`, opens an in-app browser via `WebBrowser.openAuthSessionAsync`, and exchanges the returned PKCE `code` via `supabase.auth.exchangeCodeForSession(code)`.
2. **Session & Route Guarding:**
   - `AuthContext` subscribes to `supabase.auth.onAuthStateChange` and hydrates the session on launch.
   - `app/(app)/_layout.tsx` blocks unauthenticated or invalid-domain access to `/dashboard` and redirects to `/login`.
3. **Logout:**
   - Calls `supabase.auth.signOut()`, clears local/secure session storage, resets `session` and `profile` state, and redirects to `/login`.

---

## How Domain Restriction Works (Defense in Depth)

Domain restriction is enforced across **three independent layers** so it cannot be bypassed by modifying frontend state or calling APIs directly:

1. **Layer 1 — Server-Side Auth Gate (Supabase `Before User Created` Hook):**
   - `public.restrict_email_domain(event jsonb)` extracts `lower(split_part(event -> 'user' ->> 'email', '@', 2))` from the Google-verified user payload *before* any user record or JWT is issued.
   - Any domain other than `hbplus.fit` returns `{ error: { http_code: 403, message: 'Access restricted. Please login using your official domain email.' } }`, aborting user creation.
2. **Layer 2 — Database Access Control (PostgreSQL RLS):**
   - Policies on `public.profiles` verify `lower(split_part(auth.jwt() ->> 'email', '@', 2)) = 'hbplus.fit'`, blocking unauthorized JWTs from reading database rows even if queried directly.
3. **Layer 3 — Client-Side Validation & Error Handling:**
   - `extractWebAuthError()` / `parseMobileCallbackUrl()` catch OAuth hook rejections and display `"Access restricted. Please login using your official domain email."` on `/login`.
   - As a fallback guard inside `AuthContext.applySession()` and `app/(app)/_layout.tsx`, `isAllowedDomain()` parses the normalized email (`parts.length === 2 && parts[0].length > 0 && parts[1] === 'hbplus.fit'`), rejecting subdomain/lookalike spoofing (e.g., `user@sub.hbplus.fit`, `user@hbplus.fit.evil.com`), and immediately triggers `supabase.auth.signOut()` if invalid.

---

## Testing & Verification

- **Unit Tests (`isAllowedDomain`):**
  ```bash
  cd hb-auth-app
  npx jest src/lib/__tests__/domainValidator.test.ts
  ```
  Covers valid `@hbplus.fit` emails (case/whitespace normalization), `@gmail.com` rejection, subdomain/lookalike spoofing attempts, malformed inputs, and the exact error constant.
- **End-to-End Verification Note:**
  Because I do not hold an `@hbplus.fit` Google Workspace account, end-to-end Google OAuth login, `profiles` creation, RBAC (`admin`/`user`), and mobile deep-link redirects were verified during development using a temporary organization Google Workspace domain (`@tcetmumbai.in`) alongside `@gmail.com` rejection on both Web and a physical Android device, and then locked strictly back to `@hbplus.fit` in both `src/constants/auth.ts` and `supabase/schema.sql` prior to submission.

---

> **NOTE:** I've used the `@tcetmumbai.in` domain only for testing purposes because I don't have access to an `@hbplus.fit` account. Otherwise, the app works strictly for `@hbplus.fit` only and blocks all other domains. To allow additional domains, append them to the `ALLOWED_DOMAINS` array in [`hb-auth-app/src/constants/auth.ts`](hb-auth-app/src/constants/auth.ts) (and update the domain list in [`hb-auth-app/supabase/schema.sql`](hb-auth-app/supabase/schema.sql)).
