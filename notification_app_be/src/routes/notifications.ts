import { Router, Request, Response } from "express";
import { getTopNNotifications, filterNotificationsByType, Notification } from "../services/priorityService";

const router = Router();

// Mock in-memory storage (replace with actual API calls)
let cachedNotifications: Notification[] = [];

// Helper function to fetch notifications from Affordmed API
async function fetchFromAffordmedAPI(
  limit?: number,
  page?: number,
  notification_type?: string
): Promise<Notification[]> {
  try {
    const token = process.env.AUTH_TOKEN;
    if (!token) {
      console.error("[NotificationRoute] AUTH_TOKEN not available");
      return [];
    }

    const params = new URLSearchParams();
    if (limit) params.append("limit", limit.toString());
    if (page) params.append("page", page.toString());
    if (notification_type) params.append("notification_type", notification_type);

    const response = await fetch(
      `http://20.207.122.201/evaluation-service/notifications?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      console.error(`[NotificationRoute] API error: HTTP ${response.status}`);
      return [];
    }

    const data = (await response.json()) as { notifications?: Notification[] };
    return data.notifications || [];
  } catch (error) {
    console.error("[NotificationRoute] Failed to fetch from API:", error);
    return [];
  }
}

// GET /api/notifications/all - Fetch all notifications with optional filters
router.get("/all", async (req: Request, res: Response) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const notificationType = req.query.notification_type as string | undefined;

    cachedNotifications = await fetchFromAffordmedAPI(limit, page, notificationType);

    res.json({
      success: true,
      data: cachedNotifications,
      count: cachedNotifications.length,
    });
  } catch (error) {
    console.error("[NotificationRoute] Error in /all:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch notifications",
    });
  }
});

// GET /api/notifications/priority - Fetch top N notifications by priority
router.get("/priority", async (req: Request, res: Response) => {
  try {
    const n = req.query.n ? parseInt(req.query.n as string) : 10;

    if (!cachedNotifications.length) {
      cachedNotifications = await fetchFromAffordmedAPI(100);
    }

    const topNotifications = await getTopNNotifications(cachedNotifications, n);

    res.json({
      success: true,
      data: topNotifications,
      count: topNotifications.length,
      topN: n,
    });
  } catch (error) {
    console.error("[NotificationRoute] Error in /priority:", error);
    res.status(500).json({
      success: false,
      error: "Failed to compute priority notifications",
    });
  }
});

export default router;
