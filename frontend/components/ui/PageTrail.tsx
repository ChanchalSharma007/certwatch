import Link from "next/link";
import { BackIcon } from "@/components/icons/NavIcons";

export type TrailCrumb = {
  href?: string;
  label: string;
};

export function PageTrail({
  backHref,
  backLabel,
  crumbs,
}: {
  backHref: string;
  backLabel: string;
  crumbs: TrailCrumb[];
}) {
  return (
    <p className="mb-2 flex flex-wrap items-center gap-2 text-sm text-brand">
      <Link
        href={backHref}
        aria-label={backLabel}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/70"
      >
        <BackIcon className="h-4 w-4" />
      </Link>
      {crumbs.map((crumb, index) => (
        <TrailCrumbLabel
          key={`${crumb.label}-${index}`}
          crumb={crumb}
          showSeparator={index > 0}
        />
      ))}
    </p>
  );
}

function TrailCrumbLabel({
  crumb,
  showSeparator,
}: {
  crumb: TrailCrumb;
  showSeparator: boolean;
}) {
  return (
    <>
      {showSeparator ? <span aria-hidden="true">/</span> : null}
      {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
    </>
  );
}
