'use client';

import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Typography,
  Box,
  Badge,
  Divider,
} from "@mui/material";
import { Notification } from "../api/notificationApi";

interface NotificationCardProps {
  notification: Notification;
  isRead: boolean;
  onMarkAsRead: (id: string) => void;
}

const getTypeColor = (type: string): "success" | "info" | "warning" => {
  switch (type) {
    case "Placement":
      return "success";
    case "Result":
      return "info";
    case "Event":
      return "warning";
    default:
      return "info";
  }
};

const getTimeAgo = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  return `${Math.floor(seconds / 86400)} days ago`;
};

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  isRead,
  onMarkAsRead,
}) => {
  return (
    <Card
      onClick={() => onMarkAsRead(notification.ID)}
      sx={{
        mb: 2,
        cursor: "pointer",
        backgroundColor: isRead ? "#f5f5f5" : "#ffffff",
        border: isRead ? "1px solid #e0e0e0" : "2px solid #1976d2",
        transition: "all 0.3s ease",
        "&:hover": {
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        },
      }}
    >
      <CardHeader
        title={
          <Box display="flex" alignItems="center" gap={1}>
            <Badge
              invisible={isRead}
              color="primary"
              variant="dot"
              sx={{ mr: 1 }}
            />
            <Typography variant="h6" noWrap>
              {notification.Message.substring(0, 60)}...
            </Typography>
          </Box>
        }
        subheader={getTimeAgo(notification.Timestamp)}
        action={
          <Chip
            label={notification.Type}
            color={getTypeColor(notification.Type)}
            variant="outlined"
            size="small"
          />
        }
      />
      <Divider />
      <CardContent>
        <Typography variant="body2" color="textSecondary">
          {notification.Message}
        </Typography>
        {notification.score && (
          <Box mt={2}>
            <Chip
              label={`Priority Score: ${notification.score.toFixed(2)}`}
              size="small"
              variant="filled"
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
