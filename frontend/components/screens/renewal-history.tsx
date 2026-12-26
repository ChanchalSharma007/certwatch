import {
  EXPIRY_RENEWED,
  NO_RENEWALS,
  RENEWAL_DATE_SEPARATOR,
  RENEWAL_HISTORY,
} from "@/components/screens/asset-detail-messages";
import type { Renewal } from "@/types/certwatch";

export function RenewalHistory({ renewals }: { renewals: Renewal[] }) {
  return (
    <section className="glass-card p-4">
      <h2 className="mb-3 text-sm font-semibold">{RENEWAL_HISTORY}</h2>
      {renewals.length === 0 ? (
        <p className="text-sm text-muted">{NO_RENEWALS}</p>
      ) : (
        <ol className="space-y-4">
          {renewals.map((renewal) => (
            <RenewalItem key={renewal.id} renewal={renewal} />
          ))}
        </ol>
      )}
    </section>
  );
}

function RenewalItem({ renewal }: { renewal: Renewal }) {
  return (
    <li className="relative border-l-2 border-brand pl-4">
      <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-brand" />
      <p className="text-sm font-medium">{EXPIRY_RENEWED}</p>
      <p className="text-xs text-muted">{renewal.renewed_on}</p>
      <p className="text-sm">
        {renewal.old_expiry_date}
        {RENEWAL_DATE_SEPARATOR}
        {renewal.new_expiry_date}
      </p>
      {renewal.note ? <p className="text-sm text-muted">{renewal.note}</p> : null}
    </li>
  );
}
