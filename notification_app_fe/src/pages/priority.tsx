'use client';

import React, { useEffect, useState } from "react";
import {
  Container,
  CircularProgress,
  Box,
  Typography,
  Slider,
  Card,
  CardContent,
  TextField,
} from "@mui/material";
import { fetchPriorityNotifications, Notification } from "@/api/notificationApi";
import { NotificationCard } from "@/components/NotificationCard";

export default function PriorityInboxPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [n, setN] = useState(10);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load read notifications from localStorage
    const saved = localStorage.getItem("readIds");
    if (saved) {
      setReadIds(new Set(JSON.parse(saved)));
    }
  }, []);

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      const data = await fetchPriorityNotifications(n);
      setNotifications(data);
      setLoading(false);
    };

    loadNotifications();
  }, [n]);

  const handleMarkAsRead = (id: string) => {
    const newReadIds = new Set(readIds);
    newReadIds.add(id);
    setReadIds(newReadIds);
    localStorage.setItem("readIds", JSON.stringify(Array.from(newReadIds)));
  };

  const handleSliderChange = (e: Event, newValue: number | number[]) => {
    setN(newValue as number);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        Priority Inbox
      </Typography>

      <Card sx={{ mb: 4, p: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Select Top N Notifications (Current: {n})
          </Typography>
          <Box sx={{ px: 2 }}>
            <Slider
              value={n}
              onChange={handleSliderChange}
              min={5}
              max={50}
              step={5}
              marks={[
                { value: 5, label: "5" },
                { value: 10, label: "10" },
                { value: 20, label: "20" },
                { value: 50, label: "50" },
              ]}
              valueLabelDisplay="auto"
            />
          </Box>
          <TextField
            fullWidth
            type="number"
            label="Custom N value"
            value={n}
            onChange={(e) => setN(Math.min(100, Math.max(1, parseInt(e.target.value) || 10)))}
            inputProps={{ min: 1, max: 100 }}
            sx={{ mt: 2 }}
          />
        </CardContent>
      </Card>

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : notifications.length > 0 ? (
        <Box>
          <Typography variant="body2" color="textSecondary" mb={2}>
            Showing {notifications.length} notifications ranked by priority
          </Typography>
          {notifications.map((notif, index) => (
            <Box key={notif.ID} mb={2}>
              <Typography variant="caption" color="textSecondary">
                #{index + 1} • Score: {notif.score?.toFixed(2)}
              </Typography>
              <NotificationCard
                notification={notif}
                isRead={readIds.has(notif.ID)}
                onMarkAsRead={handleMarkAsRead}
              />
            </Box>
          ))}
        </Box>
      ) : (
        <Typography variant="body1" color="textSecondary" align="center" py={4}>
          No notifications available
        </Typography>
      )}
    </Container>
  );
}
