import {
  DUE_SOON_RING_FILL,
  DUE_SOON_RING_SIZE_PERCENT,
  EXPIRED_RING_FILL,
  EXPIRED_RING_SIZE_PERCENT,
  RING_BORDER,
  RING_BOX_SIZING,
  RING_LABEL_DUE_SOON_COLOR,
  RING_LABEL_EXPIRED_COLOR,
  RING_LABEL_PILL_FILL,
  RING_LABEL_PILL_PADDING,
  RING_LABEL_PILL_RADIUS,
  RING_LABEL_PILL_SHADOW,
  RING_LABEL_SAFE_COLOR,
  RING_LABEL_TOP_INSET_PX,
  RING_RADIUS,
  RING_SHADOW,
  SAFE_RING_FILL,
  SAFE_RING_SIZE_PERCENT,
  discInsetPercent,
} from "@/components/dashboard/orbit-ring-styles";
import {
  DUE_SOON_RING_LABEL,
  EXPIRED_RING_LABEL,
  SAFE_RING_LABEL,
} from "@/components/dashboard/dashboard-messages";

export function OrbitRings() {
  return (
    <>
      <RingDisc sizePercent={SAFE_RING_SIZE_PERCENT} fill={SAFE_RING_FILL} />
      <RingDisc
        sizePercent={DUE_SOON_RING_SIZE_PERCENT}
        fill={DUE_SOON_RING_FILL}
      />
      <RingDisc
        sizePercent={EXPIRED_RING_SIZE_PERCENT}
        fill={EXPIRED_RING_FILL}
      />
      <TopRingLabel
        text={SAFE_RING_LABEL}
        color={RING_LABEL_SAFE_COLOR}
        sizePercent={SAFE_RING_SIZE_PERCENT}
      />
      <TopRingLabel
        text={DUE_SOON_RING_LABEL}
        color={RING_LABEL_DUE_SOON_COLOR}
        sizePercent={DUE_SOON_RING_SIZE_PERCENT}
      />
      <TopRingLabel
        text={EXPIRED_RING_LABEL}
        color={RING_LABEL_EXPIRED_COLOR}
        sizePercent={EXPIRED_RING_SIZE_PERCENT}
      />
    </>
  );
}

function RingDisc({
  sizePercent,
  fill,
}: {
  sizePercent: number;
  fill: string;
}) {
  const insetPercent = discInsetPercent(sizePercent);

  return (
    <div
      className="absolute"
      style={{
        width: `${sizePercent}%`,
        height: `${sizePercent}%`,
        left: `${insetPercent}%`,
        top: `${insetPercent}%`,
        background: fill,
        borderRadius: RING_RADIUS,
        border: RING_BORDER,
        boxSizing: RING_BOX_SIZING,
        boxShadow: RING_SHADOW,
      }}
      aria-hidden="true"
    />
  );
}

function TopRingLabel({
  text,
  color,
  sizePercent,
}: {
  text: string;
  color: string;
  sizePercent: number;
}) {
  return (
    <RingLabel
      text={text}
      color={color}
      top={`calc(${discInsetPercent(sizePercent)}% + ${RING_LABEL_TOP_INSET_PX}px)`}
    />
  );
}

function RingLabel({
  text,
  color,
  top,
}: {
  text: string;
  color: string;
  top: string;
}) {
  return (
    <p
      className="absolute left-1/2 z-[1] -translate-x-1/2 text-xs font-medium"
      style={{
        top,
        color,
        background: RING_LABEL_PILL_FILL,
        borderRadius: RING_LABEL_PILL_RADIUS,
        padding: RING_LABEL_PILL_PADDING,
        boxShadow: RING_LABEL_PILL_SHADOW,
      }}
    >
      {text}
    </p>
  );
}
