import type { Metadata } from "next";
import { HomeView } from "./HomeView";

export const metadata: Metadata = { robots: { index: true, follow: true } };

export default function Page() {
  return <HomeView />;
}
