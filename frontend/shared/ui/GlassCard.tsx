import type { ReactNode } from "react";

type GlassCardTag = "section" | "div" | "article" | "aside";

export function GlassCard({
  children,
  className = "",
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: GlassCardTag;
}) {
  return <Tag className={`glass-card ${className}`}>{children}</Tag>;
}
