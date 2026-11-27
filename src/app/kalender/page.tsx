import type { Metadata } from "next";
import { CalendarView } from "./CalendarView";

export const metadata: Metadata = { title: "Kalender" };

export default function Page() {
  return <CalendarView />;
}
