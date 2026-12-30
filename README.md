# UniConnect

A university campus web app built with **React**, **Vite**, and **Supabase** that brings Lost & Found, Student Marketplace, Notes Sharing, and Campus Complaints into one dashboard.

## Core Features (Sprint 2)
- **Authentication & RBAC:** Sign up / Sign in, persistent sessions, logout, protected routes, and role-based access (`student` and `admin`).
- **User Profile (`/profile`):** View and edit student details (`roll_no`, `department`, `semester`, `bio`, `phone`) with avatar upload & removal via Supabase Storage (`avatars` bucket).
- **4 Campus Modules (Full CRUD):** Create, view, edit (modal), update status, and delete records in:
  - Lost & Found (`lost_found_items`)
  - Marketplace (`marketplace_items`)
  - Notes (`notes`)
  - Complaints (`complaints`)
- **Search & Filters:** Live keyword search, Status / Semester filter, and Owner filter (`All posts` / `My posts`).
- **Live Dashboard:** Real-time record counts fetched directly from Supabase, recent activity feed, and notifications popover.
- **Validation & Safety:** Empty/invalid field checks, clear loading/error/success banners, and delete confirmation prompts.

## Project Structure
```text
├── client/      # React + Vite frontend
├── database/    # Supabase SQL schema & seed scripts
├── server/      # Backend files
└── README.md
```

## Tech Stack
- **Frontend:** React, Vite, React Router
- **Backend / Database / Auth / Storage:** Supabase (PostgreSQL + RLS)

## How to Run Locally

1. **Clone the repository**
   ```bash
   git clone [https://github.com/geeky-zee/YOUR_REPO_NAME.git](https://github.com/geeky-zee/YOUR_REPO_NAME.git)
   cd YOUR_REPO_NAME
   ```

2. **Install dependencies**
   ```bash
   cd client
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file inside the `client/` folder and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up Supabase**
   - Create the tables (`users`, `lost_found_items`, `marketplace_items`, `notes`, `complaints`) and enable RLS policies.
   - Create a public Storage bucket named `avatars`.
   - Run the seed SQL script from the `database/` folder to populate 10+ sample records in each main table.

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Build for production**
   ```bash
   npm run build
   ```

## Team & Contributions
- **Muhammad Zeshan:** Supabase schema, RLS policies & RBAC (`student`/`admin`), Profile & Storage, Dashboard live counts, validation, notifications & final PR merges.
- **Kanzul Eman:** React/Vite frontend UI, Marketplace module, and search & filters.
- **Member 3:** Lost & Found module.
- **Member 4:** Notes & Complaints modules.
