"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { categoryHubs } from "@/lib/hubs";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { GeometricBackground } from "@/components/geometric-background";
import { ThemeToggle } from "@/components/theme-toggle";

interface LayoutShellProps {
  children: React.ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  const pathname = usePathname();
  const locale = useLocale();
  // The home page, tool pages and category hubs render their own header and
  // footer. A hub path in a locale without that hub is a 404 page instead.
  const isHubPage = categoryHubs.some((hub) => hub.path === pathname && hub.locales.includes(locale));
  const isHomePage = pathname === "/" || pathname.startsWith("/tools/") || isHubPage;

  if (isHomePage) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  return (
    <>
      <GeometricBackground />
      <div className="relative z-10 min-h-screen w-full">
        <Header />
        <main className="min-h-screen w-full">{children}</main>
        <Footer />
      </div>
      <ScrollToTop />
      <ThemeToggle />
    </>
  );
}
