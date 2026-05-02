# 👨‍💻 DEVELOPER GUIDE

## 🎯 Quick Reference

| Task | Command | Location |
|------|---------|----------|
| **Start App** | `START.bat` | Root folder |
| **Install Dependencies** | `npm install` | Each subdirectory |
| **Build Backend** | `npm run build` | `notification_app_be/` |
| **Build Frontend** | `npm run build` | `notification_app_fe/` |
| **Start Backend (Dev)** | `npm run dev` | `notification_app_be/` |
| **Start Frontend (Dev)** | `npm run dev` | `notification_app_fe/` |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────┐
│     Browser (http://localhost:3000) │
│  ┌──────────────────────────────┐   │
│  │  Next.js Frontend (React)    │   │
│  │  - All Notifications Page    │   │
│  │  - Priority Inbox Page       │   │
│  │  - Filtering & Pagination    │   │
│  └──────────────────────────────┘   │
└───────────────┬──────────────────────┘
                │ HTTP Requests
                ▼
┌─────────────────────────────────────┐
│  Express.js Backend (Port 8080)     │
│  ┌──────────────────────────────┐   │
│  │  Priority Service            │   │
│  │  - Min-Heap Algorithm        │   │
│  │  - Weighted Scoring          │   │
│  │  - Notification Ranking      │   │
│  └──────────────────────────────┘   │
│  ┌──────────────────────────────┐   │
│  │  API Routes                  │   │
│  │  - /api/notifications/all    │   │
│  │  - /api/notifications/priority│  │
│  └──────────────────────────────┘   │
└───────────────┬──────────────────────┘
                │ HTTP Requests (with token)
                ▼
         ┌──────────────┐
         │ Affordmed API│
         │ - Register   │
         │ - Auth       │
         │ - Logs       │
         └──────────────┘
```

---

## 📁 File Organization

### Backend Structure
```
notification_app_be/
├── src/
│   ├── index.ts                 # Server entry point, starts Express
│   ├── services/
│   │   └── priorityService.ts   # Priority algorithm using min-heap
│   ├── utils/
│   │   └── minHeap.ts           # Generic min-heap implementation
│   └── routes/
│       └── notifications.ts     # API endpoint handlers
├── dist/                        # Compiled JavaScript (generated)
├── package.json                 # Dependencies & scripts
├── tsconfig.json                # TypeScript configuration
└── .env                         # Environment variables (not committed)
```

### Frontend Structure
```
notification_app_fe/
├── src/
│   ├── pages/
│   │   ├── _app.tsx             # App wrapper with navigation
│   │   ├── index.tsx            # All Notifications page
│   │   └── priority.tsx         # Priority Inbox page
│   ├── components/
│   │   ├── NotificationCard.tsx # Individual notification display
│   │   └── FilterBar.tsx        # Type filter component
│   ├── api/
│   │   └── notificationApi.ts   # API client functions
│   └── styles/
│       └── theme.ts             # Material-UI theme
├── .next/                       # Next.js build output (generated)
├── package.json                 # Dependencies & scripts
├── next.config.js               # Next.js configuration
├── tsconfig.json                # TypeScript configuration
└── .env.local                   # Environment variables (not committed)
```

### Logging Middleware
```
logging_middleware/
├── src/
│   ├── logger.ts                # Core logger implementation
│   └── index.ts                 # Exports
├── dist/                        # Compiled JavaScript (generated)
├── package.json                 # Dependencies
└── tsconfig.json                # TypeScript configuration
```

---

## 🔧 Configuration Files

### Backend .env
```ini
PORT=8080
AUTH_TOKEN=your_bearer_token_here
```

### Frontend .env.local
```ini
NEXT_PUBLIC_API_BASE=http://localhost:8080
NEXT_PUBLIC_AUTH_TOKEN=your_bearer_token_here
```

**⚠️ Never commit .env or .env.local files!**

---

## 🚀 Development Workflow

### 1. Setup (One-time)
```bash
cd "c:\Users\anand\OneDrive\Desktop\AFFORD MEDICALS\notification_app_be"
npm install

cd "..\notification_app_fe"
npm install
```

### 2. Development Mode

**Backend (Auto-reload on file changes):**
```bash
cd notification_app_be
npm run dev
```

**Frontend (Auto-reload on file changes):**
```bash
cd notification_app_fe
npm run dev
```

### 3. Production Build
```bash
# Backend
cd notification_app_be
npm run build
npm start

# Frontend
cd notification_app_fe
npm run build
npm start
```

---

## 🔄 API Integration Flow

```
1. Frontend loads → calls API
   ↓
2. Backend receives request
   ↓
3. Backend fetches from Affordmed API (requires AUTH_TOKEN)
   ↓
4. Backend processes with priority algorithm
   ↓
5. Backend sends back ranked results
   ↓
6. Frontend displays with filtering & pagination
   ↓
7. User interacts (filter, mark read, paginate)
```

---

## 📊 Priority Algorithm Details

### Min-Heap Implementation

```typescript
class MinHeap<T> {
  push(value: T): void        // Add element → O(log k)
  pop(): T                    // Remove min → O(log k)
  peek(): T                   // Get min → O(1)
}
```

### Scoring Calculation

```typescript
function computeScore(notification): number {
  const typeWeight = TYPE_WEIGHT[notification.Type] * 1000;
  const minutesOld = (Date.now() - new Date(notification.Timestamp)) / 60000;
  const recency = Math.max(0, 1000 - minutesOld);
  return typeWeight + recency;
}
```

### Top-N Selection

```typescript
// O(n log k) complexity
for (each notification) {
  if (heap.size() < n) {
    heap.push(notification);      // Add first n
  } else if (notification.score > heap.peek().score) {
    heap.pop();                   // Remove weakest
    heap.push(notification);      // Add stronger
  }
}
```

---

## 🎨 Frontend Components

### NotificationCard
Displays a single notification with:
- Badge for unread status
- Type chip (color-coded)
- Message preview
- Timestamp (relative, e.g., "5 minutes ago")
- Click to mark as read

### FilterBar
Allows filtering by type:
- All (default)
- Placement
- Result
- Event

### Pages

**`/` — All Notifications**
- List of all notifications
- Paginated (10 per page)
- Filterable by type
- Read/unread tracking

**`/priority` — Priority Inbox**
- Top N notifications
- Slider/input for N (5-50)
- Ranked display with scores
- Same filtering as All page

---

## 🧪 Testing APIs

### Using PowerShell
```powershell
# Health check
Invoke-WebRequest -Uri "http://localhost:8080/health" -Method GET -UseBasicParsing

# All notifications
Invoke-WebRequest -Uri "http://localhost:8080/api/notifications/all?limit=10" -Method GET -UseBasicParsing

# Priority notifications (top 10)
Invoke-WebRequest -Uri "http://localhost:8080/api/notifications/priority?n=10" -Method GET -UseBasicParsing
```

### Using curl (if installed)
```bash
curl http://localhost:8080/health
curl http://localhost:8080/api/notifications/all?limit=10
curl http://localhost:8080/api/notifications/priority?n=10
```

---

## 🐛 Debugging Tips

### Backend Debugging
- Check console output in terminal running `npm start`
- Look for `[Server]`, `[PriorityService]`, `[NotificationRoute]` prefixes
- Errors typically include timestamp and error details

### Frontend Debugging
- Open DevTools: `F12` → Console tab
- Check Network tab for API requests
- Look for JavaScript errors in Console
- Check localStorage: `localStorage.getItem("readIds")`

### Common Errors

**Backend fails to start:**
```
Check if port 8080 is already in use
Try: npm run build first, then npm start
```

**Frontend won't load:**
```
Make sure backend is running on 8080
Check .env.local has correct API_BASE
Clear Next.js cache: delete .next folder
```

**Notifications don't appear:**
```
Verify AUTH_TOKEN is set correctly
Check network tab for failed requests to Affordmed API
Ensure Affordmed API is accessible
```

---

## 📚 Code Examples

### Adding a New API Endpoint

1. **Create route handler in `routes/notifications.ts`:**
```typescript
router.get("/custom-endpoint", async (req: Request, res: Response) => {
  try {
    // Your logic here
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});
```

2. **Rebuild backend:**
```bash
npm run build
npm start
```

### Adding a New Frontend Component

1. **Create component in `src/components/MyComponent.tsx`:**
```typescript
'use client';

import React from "react";
import { Box, Typography } from "@mui/material";

export const MyComponent: React.FC = () => {
  return (
    <Box>
      <Typography>My Component</Typography>
    </Box>
  );
};
```

2. **Use in a page:**
```typescript
import { MyComponent } from "@/components/MyComponent";

export default function Page() {
  return <MyComponent />;
}
```

3. **Rebuild frontend:**
```bash
npm run build
npm start
```

---

## 🚀 Deployment Checklist

- [ ] Update AUTH_TOKEN with real Affordmed credentials
- [ ] Test all API endpoints with real data
- [ ] Verify priority algorithm works correctly
- [ ] Test filtering and pagination
- [ ] Check responsive design on mobile
- [ ] Run production build: `npm run build`
- [ ] Test production build locally: `npm start`
- [ ] Deploy backend to Render/Railway
- [ ] Deploy frontend to Vercel
- [ ] Set environment variables on each platform
- [ ] Test deployed URLs
- [ ] Monitor for errors in production

---

## 📖 Additional Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Material-UI Docs:** https://mui.com/material-ui/getting-started/
- **Express.js Docs:** https://expressjs.com/
- **TypeScript Handbook:** https://www.typescriptlang.org/docs/
- **React Hooks:** https://react.dev/reference/react

---

## 🎯 Summary

Your complete microservice includes:
- ✅ Fully functional backend with priority algorithm
- ✅ Production-ready frontend with Material-UI
- ✅ Reusable logging middleware
- ✅ Comprehensive documentation
- ✅ Ready for Affordmed API integration
- ✅ Deployment-ready code

All you need to do is:
1. Run `START.bat` to start the servers
2. Open http://localhost:3000 in browser
3. Add Affordmed credentials when ready

Good luck! 🚀
