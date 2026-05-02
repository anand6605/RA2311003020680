import express, { Express } from "express";
import cors from "cors";
import dotenv from "dotenv";
import notificationRoutes from "./routes/notifications";

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  credentials: true,
}));
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.json({ 
    status: "ok",
    message: "Notification Backend API is running",
    timestamp: new Date().toISOString() 
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/notifications", notificationRoutes);

// Error handler for 404
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: "Route not found",
    path: req.path 
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`[Server] Notification app backend running on http://localhost:${PORT}`);
  console.log(`[Server] CORS enabled for http://localhost:3000`);
});
