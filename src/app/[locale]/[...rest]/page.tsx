import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Same head as `[locale]/not-found.tsx`: without it the 404 for an unmatched
// path would carry the layout's home title.
export const metadata: Metadata = {
  title: "Page Not Found",
  robots: null,
  alternates: null,
};

// Any path under a locale that no route matches lands here, so it gets the
// site's own 404 (`[locale]/not-found.tsx`, inside the layout) rather than the
// framework's bare one.
export default function CatchAll() {
  notFound();
}
