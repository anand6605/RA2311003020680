import { MinHeap } from "../utils/minHeap";

export interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
  score?: number;
}

const TYPE_WEIGHT: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function computeScore(n: Notification): number {
  const typeWeight = TYPE_WEIGHT[n.Type] * 1000;
  const minutesOld = (Date.now() - new Date(n.Timestamp).getTime()) / 60000;
  const recency = Math.max(0, 1000 - minutesOld);
  return typeWeight + recency;
}

export async function getTopNNotifications(
  notifications: Notification[],
  n: number = 10
): Promise<Notification[]> {
  console.log(
    `[PriorityService] Computing top ${n} notifications from ${notifications.length} total`
  );

  const scored = notifications.map((notif) => ({
    ...notif,
    score: computeScore(notif),
  }));

  // Min-heap of size n for O(n log k) efficiency
  const heap = new MinHeap<Notification & { score: number }>(
    (a, b) => a.score - b.score
  );

  for (const notif of scored) {
    if (heap.size() < n) {
      heap.push(notif);
    } else if (notif.score > heap.peek()!.score) {
      heap.pop();
      heap.push(notif);
    }
  }

  const result = [];
  while (heap.size() > 0) {
    result.unshift(heap.pop()!);
  }

  console.log(`[PriorityService] Top ${n} notifications computed successfully`);
  return result;
}

export function filterNotificationsByType(
  notifications: Notification[],
  type?: "Placement" | "Result" | "Event"
): Notification[] {
  if (!type) return notifications;
  return notifications.filter((n) => n.Type === type);
}
