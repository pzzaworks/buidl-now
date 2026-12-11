interface LayoutShellProps {
  children: React.ReactNode;
}

/**
 * Every page draws its own chrome: the home and tool pages their bar and
 * footer, the 404 the same bar on the yellow ground.
 */
export function LayoutShell({ children }: LayoutShellProps) {
  return <main className="min-h-screen w-full">{children}</main>;
}
