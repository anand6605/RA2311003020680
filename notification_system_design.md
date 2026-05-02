# Campus Notifications Microservice — System Design

## Overview

A real-time platform for delivering campus notifications (Placements, Events, Results) to students with intelligent priority ranking and a polished responsive frontend.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Affordmed Evaluation API                 │
│        (Registration, Auth, Notifications, Logs)            │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌──────────────────┐         ┌──────────────────┐
│  Backend Service │         │ Logging Middleware
│  (Node.js/TS)    │         │ (TypeScript)      │
│  - Min-Heap      │         └──────────────────┘
│  - Priority Algo │
│  - Express API   │
└──────────────────┘
        │
        │ HTTP
        │
        ▼
┌──────────────────────────────┐
│  Frontend (Next.js + MUI)    │
│  ✓ All Notifications Page    │
│  ✓ Priority Inbox Page       │
│  ✓ Filter by Type            │
│  ✓ Read/Unread State         │
└──────────────────────────────┘
```

---

## Stage 1: Priority Inbox Algorithm

### Problem Statement

Students receive dozens of notifications daily. Many miss critical announcements (Placements, Results) buried in a flood of events. A priority algorithm is needed to surface the most important notifications.

### Solution: Weighted Score + Min-Heap

#### Scoring Formula

```
Score = (TypeWeight × 1000) + RecencyScore

TypeWeight (by importance):
  Placement = 3  (Career opportunities)
  Result    = 2  (Academic performance)
  Event     = 1  (General information)

RecencyScore = max(0, 1000 - minutesSinceNotification)
```

**Example:**
- Placement notification posted 5 minutes ago:
  - Score = (3 × 1000) + max(0, 1000 - 5) = 3000 + 995 = **3995**
  
- Event notification posted 50 minutes ago:
  - Score = (1 × 1000) + max(0, 1000 - 50) = 1000 + 950 = **1950**

Despite being older, the Placement is ranked higher due to its type weight.

### Algorithm: Min-Heap (O(n log k))

Why min-heap? Compare two approaches:

| Approach | Time | Space | Best For |
|----------|------|-------|----------|
| **Sort** | O(n log n) | O(n) | Small datasets, one-off queries |
| **Min-Heap** | O(n log k) | O(k) | Large datasets, streaming updates |

**Min-Heap Advantage:**
- For 10,000 notifications, top 10:
  - Sort: 10,000 × log(10,000) ≈ 132,877 ops
  - Min-Heap: 10,000 × log(10) ≈ 33,219 ops ✓ **4x faster**

#### How It Works

1. **Maintain a min-heap of size k** (top N notifications)
2. **For each notification:**
   - If heap has < k items, push it
   - Else if notification.score > heap.peek().score:
     - Pop the minimum (weakest)
     - Push the new notification
3. **Extract all elements** in reverse order (ascending heap property → descending score)

#### Handling Incoming Notifications

When new notifications arrive in real-time:
- Compare against heap's minimum: **O(1)**
- Insert if higher: **O(log k)**
- No full re-sort needed

This enables efficient live updates to the priority inbox.

---

## Stage 2: Frontend Implementation

### Tech Stack
- **Next.js 14** (App Router, production-ready)
- **Material-UI v5** (professional, accessible components)
- **TypeScript** (strict mode, no `any` types)
- **localStorage** (read/unread state — no backend persistence needed)

### Pages

#### 1. All Notifications (`/`)

**Features:**
- Paginated list of ALL notifications (10 per page)
- Filter by type: Event | Result | Placement
- Visual "NEW" badge for unread (tracked via localStorage)
- Click to mark as read
- Responsive grid (mobile, tablet, desktop)
- Color-coded chips by type

**UI Components:**
- `NotificationCard`: Individual notification display
- `FilterBar`: Type filter toggle buttons
- `Pagination`: Page navigation

#### 2. Priority Inbox (`/priority`)

**Features:**
- Slider to select N (5, 10, 15, ..., 50)
- Custom input field for arbitrary N
- Displays top N notifications ranked by priority score
- Shows priority rank and score for each
- Color-coded type badges
- Relative timestamps ("5 minutes ago")
- Animated card entrance

**UI Components:**
- `NotificationCard`: Same as All Notifications page
- Slider control with marks
- Score display

### Read/Unread State Management

```typescript
// localStorage key: "readIds" → Array of notification IDs marked as read
const readIds = new Set(JSON.parse(localStorage.getItem("readIds") || "[]"));

// On click:
readIds.add(notificationID);
localStorage.setItem("readIds", JSON.stringify(Array.from(readIds)));

// Visual feedback:
isRead ? backgroundColor="#f5f5f5" : backgroundColor="#ffffff" with blue border
```

### Material-UI Theme

```typescript
Primary: #1976d2 (Blue) — Links, buttons, highlights
Success: #2e7d32 (Green) — Placement chips
Info: #0288d1 (Cyan) — Result chips
Warning: #f57c00 (Orange) — Event chips
```

---

## Logging Middleware

A reusable TypeScript package wrapping the Affordmed Log API. Integrated at:
- Backend services (priority computation, API calls)
- Frontend components (page renders, errors)
- Middleware (authentication, request handling)

**Log Levels:**
- `info`: Successful operations
- `warn`: Unexpected conditions
- `error`: Recoverable failures
- `fatal`: System-critical failures
- `debug`: Diagnostic information

**Packages (Categories):**
- Backend: service, handler, route, middleware, cache, repository, db, controller
- Frontend: component, auth, config, utils, api

---

## API Endpoints

### Backend (Running on `localhost:8080`)

**GET `/api/notifications/all`**
- Fetch all notifications with optional filters
- Query params: `limit`, `page`, `notification_type`
- Returns: `{ success, data: Notification[], count }`

**GET `/api/notifications/priority?n=10`**
- Fetch top N notifications ranked by priority
- Query param: `n` (default: 10)
- Returns: `{ success, data: Notification[], count, topN }`

### Affordmed Evaluation API

**Register:** `POST http://20.207.122.201/evaluation-service/register`  
**Auth:** `POST http://20.207.122.201/evaluation-service/auth`  
**Notifications:** `GET http://20.207.122.201/evaluation-service/notifications`  
**Logs:** `POST http://20.207.122.201/evaluation-service/logs`

---

## Data Models

```typescript
interface Notification {
  ID: string;              // Unique identifier
  Type: "Placement" | "Result" | "Event";
  Message: string;         // Notification content
  Timestamp: string;       // ISO 8601 datetime
  score?: number;          // Computed priority score
}

interface LogPayload {
  stack: "backend" | "frontend";
  level: "info" | "warn" | "error" | "fatal" | "debug";
  package: string;         // Component/service name
  message: string;         // Log message
}
```

---

## Deployment

### Backend (Node.js)
- **Platform:** Render.com or Railway
- **Build:** `npm install && npm run build`
- **Start:** `node dist/index.js`
- **Env Vars:** `AUTH_TOKEN`, `PORT=8080`

### Frontend (Next.js)
- **Platform:** Vercel
- **Build:** Auto-detected (zero config)
- **Env Vars:** `NEXT_PUBLIC_API_BASE`, `NEXT_PUBLIC_AUTH_TOKEN`

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Min-Heap over Sort | **4x faster** for top-N queries on large datasets |
| Next.js over React | Built-in routing, SSR, server components |
| Material-UI | Production-grade, accessibility-first components |
| localStorage for Read State | No backend persistence needed; instant, offline-friendly |
| TypeScript Strict Mode | Catch bugs at compile time; production quality |
| Separate Logging Middleware | Reusable across frontend & backend; API compliance |

---

## Future Enhancements

1. **Real-time Updates:** WebSocket integration for live priority updates
2. **User Preferences:** Customize notification types & frequencies
3. **Email Digest:** Background job to send daily summaries
4. **Push Notifications:** Browser notifications for critical alerts
5. **Analytics:** Track which notifications are most engaged
6. **Advanced Filtering:** Search, date range, keyword filters

---

*Generated for: Gottupalli Anand Prakash | RA2311003020680 | ga0502@srmist.edu.in*
