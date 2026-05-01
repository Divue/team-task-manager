# Aura — Team Task Manager

> A production-grade, collaborative Project & Task Management SaaS built for modern engineering teams.

![Next.js](https://img.shields.io/badge/Next.js-16.x-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?logo=prisma)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Overview

**Aura** is a full-stack SaaS application that enables teams to plan, track, and deliver projects with clarity. It features secure JWT-based authentication, role-based access control (RBAC), real-time dashboard analytics, and a premium glassmorphism dark UI — all built on a modern Next.js App Router architecture.

---

## Screenshots

| Dashboard | Projects | Tasks |
|-----------|----------|-------|
| Live stats, productivity trend chart, upcoming tasks | Project cards with progress bars, deadlines & member avatars | Tabular task list with filters, priority badges & status updates |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Language** | TypeScript 5 |
| **Database** | PostgreSQL 15 |
| **ORM** | Prisma 6 |
| **Auth** | NextAuth.js v4 (JWT + Credentials) |
| **Styling** | Tailwind CSS v4 + Framer Motion |
| **Charts** | Recharts |
| **Icons** | Lucide React |
| **Forms** | React Hook Form + Zod validation |
| **State** | Zustand |

---

## Features

### Authentication & Security
- Credentials-based login with bcrypt password hashing
- JWT session strategy via NextAuth.js
- Protected routes via Next.js Middleware

### Role-Based Access Control (RBAC)
| Feature | Admin | Member |
|---------|-------|--------|
| View Dashboard | ✅ | ✅ |
| View Projects | ✅ All | ✅ Assigned only |
| Create / Edit / Delete Projects | ✅ | ❌ |
| Create / Delete Tasks | ✅ | ❌ |
| Update Task Status | ✅ | ✅ Own tasks |
| View all Tasks | ✅ | ✅ Assigned only |

### Project Management
- Create projects with name, description, priority (LOW/MEDIUM/HIGH), deadline & team members
- Track project status: **Active**, **On Hold**, **Completed**
- Visual progress bar calculated from task completion ratio
- Member avatar stack per project

### Task Management
- Create tasks linked to projects with assignee, priority, and due date
- Update task status: **TODO → IN PROGRESS → COMPLETED**
- Filter tasks by status with single-click tab filters
- Delete tasks (Admin only)

### Dashboard Analytics
- **4 live stat cards**: Total Projects, Active Projects, All/My Tasks, Completed Tasks
- **Productivity Trend chart**: Real task-completion data for the last 7 days
- **Upcoming Tasks panel**: Next 5 tasks by due date with status icons

### UI/UX
- Premium glassmorphism dark theme
- Smooth page/component animations via Framer Motion
- Responsive layout (sidebar collapses on mobile)
- Active sidebar navigation highlighting
- Animated modal dialogs for create flows

---

## Project Structure

```
team-task/
├── prisma/
│   └── schema.prisma          # Database models (User, Project, Task)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # NextAuth + Signup endpoints
│   │   │   ├── projects/      # CRUD for projects
│   │   │   ├── tasks/         # CRUD for tasks
│   │   │   └── users/         # User list endpoint
│   │   ├── dashboard/
│   │   │   ├── page.tsx       # Dashboard server component
│   │   │   ├── DashboardClient.tsx
│   │   │   ├── projects/      # Projects page
│   │   │   └── tasks/         # Tasks page
│   │   ├── login/             # Login page
│   │   └── signup/            # Signup page
│   ├── components/
│   │   ├── Sidebar.tsx        # Navigation sidebar
│   │   ├── Topbar.tsx         # Top header with user info
│   │   └── providers/         # NextAuth session provider
│   ├── lib/
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── prisma.ts          # Prisma client singleton
│   │   └── utils.ts           # Utility helpers
│   └── types/
│       └── next-auth.d.ts     # Extended session types
├── .env.example
├── next.config.ts
└── package.json
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- Docker (for local PostgreSQL) or an existing PostgreSQL 15 instance

### 1. Clone the repository

```bash
git clone https://github.com/Divue/team-task-manager.git
cd team-task-manager
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://admin:admin@localhost:5433/team_task?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
```

### 4. Start PostgreSQL with Docker

```bash
docker run -d \
  --name pg-team-task \
  -e POSTGRES_USER=admin \
  -e POSTGRES_PASSWORD=admin \
  -e POSTGRES_DB=team_task \
  -p 5433:5432 \
  postgres:15-alpine
```

### 5. Push the database schema

```bash
npx prisma db push
npx prisma generate
```

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@demo.com | admin123 |
| **Member** | member1@demo.com | member123 |
| **Member** | member2@demo.com | member123 |

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register new user |
| `POST` | `/api/auth/[...nextauth]` | NextAuth handler (login/logout) |

### Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/projects` | All | List projects (filtered by role) |
| `POST` | `/api/projects` | Admin | Create new project |
| `PATCH` | `/api/projects/[id]` | Admin | Update project status |
| `DELETE` | `/api/projects/[id]` | Admin | Delete project (cascades tasks) |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/tasks` | All | List tasks (filtered by role) |
| `POST` | `/api/tasks` | Admin | Create new task |
| `PATCH` | `/api/tasks/[id]` | Admin/Assignee | Update task status |
| `DELETE` | `/api/tasks/[id]` | Admin | Delete task |

### Users
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/users` | All | List all users (for member assignment) |

---

## Database Schema

```
User
├── id, name, email, password, role (ADMIN|MEMBER)
├── projects (many-to-many via ProjectMembers)
└── tasks    (one-to-many as assignee)

Project
├── id, name, description, priority, status, deadline
└── tasks (one-to-many)

Task
├── id, title, description, dueDate, priority, status
├── projectId (FK → Project)
└── assigneeId (FK → User, nullable)
```

---

## Known Limitations / Future Work

- [ ] Real-time updates via WebSockets or Server-Sent Events
- [ ] File attachments on tasks
- [ ] Email notifications on assignment
- [ ] Drag-and-drop Kanban board view
- [ ] Multi-tenant organization support

---

## License

MIT © 2026 Divya Anand
