"use client";
import { useEffect, useState } from "react";
import { localToday } from "./domain";

/** Today's local date; refreshes when the tab becomes visible again (e.g. the next morning). */
export function useToday(): string {
  const [today, setToday] = useState(localToday);
  useEffect(() => {
    const refresh = () => setToday(localToday());
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);
  return today;
}
