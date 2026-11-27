import type { Metadata } from "next";
import { CoursesView } from "./CoursesView";

export const metadata: Metadata = { title: "Mata kuliah" };

export default function Page() {
  return <CoursesView />;
}
