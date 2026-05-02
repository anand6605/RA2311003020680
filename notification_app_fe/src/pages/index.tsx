'use client';

import React, { useEffect, useState } from "react";
import { Container, CircularProgress, Box, Typography, Pagination, Alert } from "@mui/material";
import { fetchAllNotifications, checkBackendHealth, Notification } from "@/api/notificationApi";
import { NotificationCard } from "@/components/NotificationCard";
import { FilterBar } from "@/components/FilterBar";

const ITEMS_PER_PAGE = 10;

export default function AllNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>("All");
  const [currentPage, setCurrentPage] = useState(1);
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
      setError(null);
      
      // Check if backend is available
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        setError("Backend server is not running. Make sure http://localhost:8080 is accessible.");
        setLoading(false);
        return;
      }
      
      const data = await fetchAllNotifications({ limit: 100 });
      
      if (data.length === 0) {
        setError("No notifications available or backend returned empty data.");
      }
      
      setNotifications(data);
      setLoading(false);
    };

    loadNotifications();
  }, []);

  useEffect(() => {
    let filtered = notifications;
    if (selectedType !== "All") {
      filtered = notifications.filter((n) => n.Type === selectedType);
    }
    setFilteredNotifications(filtered);
    setCurrentPage(1);
  }, [notifications, selectedType]);

  const handleMarkAsRead = (id: string) => {
    const newReadIds = new Set(readIds);
    newReadIds.add(id);
    setReadIds(newReadIds);
    localStorage.setItem("readIds", JSON.stringify(Array.from(newReadIds)));
  };

  const totalPages = Math.ceil(filteredNotifications.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedNotifications = filteredNotifications.slice(
    startIdx,
    startIdx + ITEMS_PER_PAGE
  );

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        All Notifications
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <FilterBar selectedType={selectedType} onTypeChange={setSelectedType} />

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : paginatedNotifications.length > 0 ? (
        <>
          {paginatedNotifications.map((notif) => (
            <NotificationCard
              key={notif.ID}
              notification={notif}
              isRead={readIds.has(notif.ID)}
              onMarkAsRead={handleMarkAsRead}
            />
          ))}
          <Box display="flex" justifyContent="center" mt={4}>
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={(e, page) => setCurrentPage(page)}
            />
          </Box>
        </>
      ) : (
        <Typography variant="body1" color="textSecondary" align="center" py={4}>
          No notifications found
        </Typography>
      )}
    </Container>
  );
}
