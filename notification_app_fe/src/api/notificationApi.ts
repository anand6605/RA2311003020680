const BASE_URL = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080";

console.log("[API] Base URL configured as:", BASE_URL);

export interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
  score?: number;
}

// Health check to verify backend is running
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/health`);
    const isHealthy = response.ok;
    console.log("[API] Backend health check:", isHealthy ? "✓ OK" : "✗ FAILED");
    return isHealthy;
  } catch (error) {
    console.error("[API] Backend health check failed:", error);
    return false;
  }
}

export async function fetchAllNotifications(params?: {
  limit?: number;
  page?: number;
  notification_type?: string;
}): Promise<Notification[]> {
  try {
    const query = new URLSearchParams();
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.page) query.append("page", params.page.toString());
    if (params?.notification_type) query.append("notification_type", params.notification_type);

    const url = `${BASE_URL}/api/notifications/all?${query.toString()}`;
    console.log("[API] Fetching all notifications from:", url);
    
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`[API] HTTP Error ${response.status}:`, response.statusText);
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log("[API] Received notifications:", data.count || 0, "items");
    return data.data || [];
  } catch (error) {
    console.error("[API] Error fetching all notifications:", error);
    return [];
  }
}

export async function fetchPriorityNotifications(n: number = 10): Promise<Notification[]> {
  try {
    const url = `${BASE_URL}/api/notifications/priority?n=${n}`;
    console.log("[API] Fetching priority notifications from:", url);
    
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`[API] HTTP Error ${response.status}:`, response.statusText);
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log("[API] Received priority notifications:", data.count || 0, "items");
    return data.data || [];
  } catch (error) {
    console.error("[API] Error fetching priority notifications:", error);
    return [];
  }
}
