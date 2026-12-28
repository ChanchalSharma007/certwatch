import { CLOSE_LABEL, CLOSE_MARK } from "@/components/ui/ui-messages";

export function ModalHeader({
  title,
  subtitle,
  onClose,
  className = "",
  as: Tag = "div",
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  className?: string;
  as?: "div" | "header";
}) {
  return (
    <Tag className={`flex items-start justify-between ${className}`.trim()}>
      <div>
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      <button
        type="button"
        className="text-xl leading-none text-muted"
        onClick={onClose}
        aria-label={CLOSE_LABEL}
      >
        {CLOSE_MARK}
      </button>
    </Tag>
  );
}
