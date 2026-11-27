import type { Metadata } from "next";
import { TimelineView } from "./TimelineView";

export const metadata: Metadata = { title: "Timeline" };

export default function Page() {
  return <TimelineView />;
}
