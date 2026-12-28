import type { ReactNode } from "react";
import type { Environment, ExpiryStatus } from "@/shared/types/certwatch";
import {
  ENVIRONMENT_LABELS,
  EXPIRY_STATUS_LABELS,
  LIFECYCLE_LABEL,
} from "@/shared/domain/labels";

type BadgeTone =
  | "overdue"
  | "dueSoon"
  | "ok"
  | "prod"
  | "qa"
  | "dev"
  | "active";

const TONE_CLASS: Record<BadgeTone, string> = {
  overdue: "bg-danger-soft text-danger",
  dueSoon: "bg-amber-soft text-amber",
  ok: "bg-ok-soft text-ok",
  prod: "bg-prod text-white",
  qa: "bg-qa-soft text-qa",
  dev: "bg-dev-soft text-dev",
  active: "bg-ok-soft text-ok",
};

const EXPIRY_BADGE_TONE: Record<ExpiryStatus, BadgeTone> = {
  OVERDUE: "overdue",
  DUE_SOON: "dueSoon",
  OK: "ok",
};

export function Badge({
  tone,
  children,
}: {
  tone: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${TONE_CLASS[tone]}`}
    >
      {children}
    </span>
  );
}

export function ExpiryBadge({ status }: { status: ExpiryStatus }) {
  return (
    <Badge tone={EXPIRY_BADGE_TONE[status]}>{EXPIRY_STATUS_LABELS[status]}</Badge>
  );
}

export function EnvironmentBadge({ environment }: { environment: Environment }) {
  return <Badge tone={environment}>{ENVIRONMENT_LABELS[environment]}</Badge>;
}

export function LifecycleBadge() {
  return <Badge tone="active">{LIFECYCLE_LABEL}</Badge>;
}
