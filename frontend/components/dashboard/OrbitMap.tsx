"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ORBIT_BUBBLE_FLOAT_CLASS,
  ORBIT_BUBBLE_SLOT_CLASS,
  bubbleFloatStyle,
} from "@/lib/orbit-bubble-motion";
import { EXPIRY_TONE_FILL, EXPIRY_TONE_TEXT } from "@/lib/expiry-tone";
import { OrbitRings } from "@/components/dashboard/OrbitRings";
import type { OrbitMark, OrbitRing } from "@/lib/orbit-map";
import { projectAssetsHref, projectsHref } from "@/lib/project-filters";
import { projectActionText } from "@/lib/radar-copy";
import {
  DUE_SOON_RING_LABEL,
  EXPIRED_RING_LABEL,
  SAFE_RING_LABEL,
} from "@/components/dashboard/dashboard-messages";

const OVERFLOW_HREF: Record<OrbitRing, string> = {
  expired: projectsHref("OVERDUE"),
  dueSoon: projectsHref("DUE_SOON"),
  safe: projectsHref("OK"),
};

const RING_LABEL: Record<OrbitRing, string> = {
  expired: EXPIRED_RING_LABEL,
  dueSoon: DUE_SOON_RING_LABEL,
  safe: SAFE_RING_LABEL,
};

const FOCUS_CLASS =
  "focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-ink";

export function OrbitMap({ marks }: { marks: OrbitMark[] }) {
  const [activeKey, setActiveKey] = useState<string | null>(null);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      <OrbitRings />
      {marks.map((mark) => (
        <OrbitBubble
          key={mark.key}
          mark={mark}
          isActive={activeKey === mark.key}
          onActive={() => setActiveKey(mark.key)}
          onInactive={() =>
            setActiveKey((current) => (current === mark.key ? null : current))
          }
        />
      ))}
    </div>
  );
}

function OrbitBubble({
  mark,
  isActive,
  onActive,
  onInactive,
}: {
  mark: OrbitMark;
  isActive: boolean;
  onActive: () => void;
  onInactive: () => void;
}) {
  const toneFill = EXPIRY_TONE_FILL[mark.ring];
  const interaction = {
    onMouseEnter: onActive,
    onMouseLeave: onInactive,
    onFocus: onActive,
    onBlur: onInactive,
  };

  if (mark.kind === "count") {
    return (
      <BubbleSlot mark={mark}>
        <Link
          href={projectsHref("OVERDUE")}
          className={`flex size-full items-center justify-center rounded-full text-sm font-semibold text-white shadow-lg ${FOCUS_CLASS} ${toneFill}`}
          aria-label={`${mark.count} ${EXPIRED_RING_LABEL}`}
          {...interaction}
        >
          {mark.count}
        </Link>
      </BubbleSlot>
    );
  }

  if (mark.kind === "overflow") {
    return (
      <BubbleSlot mark={mark}>
        <Link
          href={OVERFLOW_HREF[mark.ring]}
          className={`flex size-full items-center justify-center rounded-full text-xs font-semibold text-ink shadow-lg ${FOCUS_CLASS} ${toneFill}`}
          aria-label={`${mark.overflowCount} more ${RING_LABEL[mark.ring]} projects`}
          {...interaction}
        >
          +{mark.overflowCount}
          <BubbleTooltip
            title={`+${mark.overflowCount}`}
            detail={RING_LABEL[mark.ring]}
            isVisible={isActive}
          />
        </Link>
      </BubbleSlot>
    );
  }

  return (
    <BubbleSlot mark={mark}>
      <Link
        href={projectAssetsHref(mark.project.id, mark.project.action_status)}
        className={`relative block size-full rounded-full shadow-[inset_-6px_-8px_14px_rgb(37_38_63/0.12),inset_6px_8px_12px_rgb(255_255_255/0.55)] ${FOCUS_CLASS} ${toneFill}`}
        aria-label={`${mark.project.name}, ${projectActionText(mark.project)}`}
        {...interaction}
      >
        <BubbleTooltip
          title={mark.project.name}
          detail={projectActionText(mark.project)}
          toneClass={EXPIRY_TONE_TEXT[mark.ring]}
          isVisible={isActive}
        />
      </Link>
    </BubbleSlot>
  );
}

function BubbleSlot({
  mark,
  children,
}: {
  mark: OrbitMark;
  children: ReactNode;
}) {
  const sizePercent = `${mark.size * 100}%`;
  return (
    <div
      className={`${ORBIT_BUBBLE_SLOT_CLASS} absolute z-10 -translate-x-1/2 -translate-y-1/2`}
      style={{
        left: `${mark.x * 100}%`,
        top: `${mark.y * 100}%`,
        width: sizePercent,
        height: sizePercent,
      }}
    >
      <div
        className={`${ORBIT_BUBBLE_FLOAT_CLASS} size-full`}
        style={bubbleFloatStyle(mark.key)}
      >
        {children}
      </div>
    </div>
  );
}

function BubbleTooltip({
  title,
  detail,
  toneClass = "text-muted",
  isVisible,
}: {
  title: string;
  detail: string;
  toneClass?: string;
  isVisible: boolean;
}) {
  return (
    <span
      className={`pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 w-max max-w-48 -translate-x-1/2 rounded-2xl border border-white bg-white/90 px-3 py-2 text-left shadow-lg ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="block text-xs font-medium text-ink">{title}</span>
      <span className={`block text-xs ${toneClass}`}>{detail}</span>
    </span>
  );
}
