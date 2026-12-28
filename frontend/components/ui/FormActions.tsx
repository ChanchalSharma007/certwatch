import { Button } from "@/components/ui/Button";
import { CANCEL_LABEL } from "@/components/ui/ui-messages";

export function FormActions({
  isSaving,
  saveLabel,
  onCancel,
  saveDisabled = false,
  className = "pt-2",
}: {
  isSaving: boolean;
  saveLabel: string;
  onCancel: () => void;
  saveDisabled?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex justify-end gap-2 ${className}`.trim()}>
      <Button variant="ghost" onClick={onCancel}>
        {CANCEL_LABEL}
      </Button>
      <Button type="submit" disabled={saveDisabled || isSaving}>
        {saveLabel}
      </Button>
    </div>
  );
}
