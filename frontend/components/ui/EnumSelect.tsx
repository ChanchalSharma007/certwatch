import { SelectInput } from "@/components/ui/Field";

export function EnumSelect<T extends string>({
  values,
  labels,
  value,
  onChange,
  allLabel,
  className,
  ariaLabel,
}: {
  values: readonly T[];
  labels: Record<T, string>;
  value: T | "all";
  onChange: (value: string) => void;
  allLabel?: string;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <SelectInput
      aria-label={ariaLabel}
      value={value}
      className={className}
      onChange={(event) => onChange(event.target.value)}
    >
      {allLabel ? <option value="all">{allLabel}</option> : null}
      {values.map((item) => (
        <option key={item} value={item}>
          {labels[item]}
        </option>
      ))}
    </SelectInput>
  );
}
