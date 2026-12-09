import clsx from "clsx";

export const studioUrl = "https://pzza.works";
export const copyrightYear = 2026;

/**
 * pzzaworks studio logo. The SVG is used as a mask so the logo takes the
 * surrounding text color in light and dark themes. Size it with a height class;
 * the width follows the logo's 1986:792 aspect ratio.
 */
export function PzzaworksLogo({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "block aspect-[1986/792] bg-current [mask-image:url(/pzzaworks-logo.svg)] mask-contain mask-no-repeat mask-center",
        className,
      )}
    />
  );
}

/**
 * Compact copyright line with the pzzaworks logo for the fixed desktop corner
 * and the mobile footer row; the same in every locale, so it is not translated.
 */
export function Copyright() {
  return (
    <span className="inline-flex items-center gap-2 align-middle">
      <span>© {copyrightYear}</span>
      <a
        href={studioUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="pzza.works"
        className="inline-flex"
      >
        <PzzaworksLogo className="h-8" />
      </a>
    </span>
  );
}
