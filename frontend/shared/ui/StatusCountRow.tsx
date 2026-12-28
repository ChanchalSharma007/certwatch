import { EXPIRY_TONE_TEXT, type ExpiryTone } from "@/shared/domain/expiry-tone";

export function StatusCountRow({
  count,
  label,
  tone,
}: {
  count: number;
  label: string;
  tone: ExpiryTone;
}) {
  return (
    <p className="flex items-baseline gap-3 text-lg">
      <span className={`min-w-6 text-2xl font-semibold ${EXPIRY_TONE_TEXT[tone]}`}>
        {count}
      </span>
      <span className="text-muted">{label}</span>
    </p>
  );
}
