'use client';

import React from "react";
import { Box, Button, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";

interface FilterBarProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedType,
  onTypeChange,
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mb: 3,
        p: 2,
        backgroundColor: "#f5f5f5",
        borderRadius: "8px",
      }}
    >
      <Typography variant="h6" fontWeight="bold">
        Filter by Type
      </Typography>
      <ToggleButtonGroup
        value={selectedType}
        exclusive
        onChange={(e, newType) => {
          if (newType !== null) {
            onTypeChange(newType);
          }
        }}
        aria-label="notification type"
      >
        <ToggleButton value="All" aria-label="all">
          All
        </ToggleButton>
        <ToggleButton value="Placement" aria-label="placement">
          Placement
        </ToggleButton>
        <ToggleButton value="Result" aria-label="result">
          Result
        </ToggleButton>
        <ToggleButton value="Event" aria-label="event">
          Event
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
  );
};
