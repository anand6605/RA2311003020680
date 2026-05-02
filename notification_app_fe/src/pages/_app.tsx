'use client';

import React from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AppBar, Toolbar, Typography, Container, Box, Button } from "@mui/material";
import Link from "next/link";
import { theme } from "@/styles/theme";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="sticky" sx={{ mb: 4 }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Campus Notifications
          </Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Link href="/" passHref legacyBehavior>
              <Button color="inherit">All Notifications</Button>
            </Link>
            <Link href="/priority" passHref legacyBehavior>
              <Button color="inherit">Priority Inbox</Button>
            </Link>
          </Box>
        </Toolbar>
      </AppBar>
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
