export interface LogPayload {
  stack: "backend" | "frontend";
  level: "info" | "warn" | "error" | "fatal" | "debug";
  package: string;
  message: string;
}

export async function Log(
  stack: LogPayload["stack"],
  level: LogPayload["level"],
  pkg: LogPayload["package"],
  message: LogPayload["message"]
): Promise<void> {
  try {
    const token = process.env.AUTH_TOKEN;
    if (!token) {
      console.warn("[Logger] AUTH_TOKEN not set, skipping remote log");
      return;
    }

    const response = await fetch("http://20.207.122.201/evaluation-service/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        stack,
        level,
        package: pkg,
        message,
      }),
    });

    if (!response.ok) {
      console.error(`[Logger] Failed to send log: HTTP ${response.status}`);
    }
  } catch (err) {
    console.error("[Logger] Failed to send log:", err);
  }
}
