"use client";

import { useEffect, useState } from "react";
import { StorageService, STORAGE_KEYS } from "@/lib/utils/storage";

export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Initialize dark mode after mount (prevents hydration issues)
  useEffect(() => {
    setMounted(true);

    const savedMode = StorageService.getItem<boolean>(STORAGE_KEYS.DARK_MODE);
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    const initialDarkMode = savedMode !== null ? savedMode : prefersDark;
    setDarkMode(initialDarkMode);

    // Apply immediately on mount
    if (initialDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    console.log("🌓 Dark mode initialized:", initialDarkMode);
  }, []);

  // Apply dark mode whenever it changes
  useEffect(() => {
    if (!mounted) return;

    console.log("🌓 Dark mode changed to:", darkMode);

    if (darkMode) {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");
    }

    // Save to localStorage
    StorageService.setItem(STORAGE_KEYS.DARK_MODE, darkMode);
  }, [darkMode, mounted]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  return { darkMode, toggleDarkMode, mounted };
}
