import {
  EXPIRY_RENEWED,
  NO_RENEWALS,
  RENEWAL_DATE_SEPARATOR,
  RENEWAL_HISTORY,
  RENEWED_ON_LABEL,
} from "@/features/assets/asset-detail-messages";
import { formatDisplayDate, formatRenewedOn } from "@/features/assets/lib/display-date";
import type { Renewal } from "@/shared/types/certwatch";

const LATEST_RENEWAL_INDEX = 0;

type RenewalPlace = {
  isLatest: boolean;
  isLast: boolean;
};

export function RenewalHistory({ renewals }: { renewals: Renewal[] }) {
  const newestFirst = newestRenewalsFirst(renewals);
  return (
    <section className="glass-card p-4">
      <h2 className="mb-3 text-sm font-semibold">{RENEWAL_HISTORY}</h2>
      {newestFirst.length === 0 ? (
        <p className="text-sm text-muted">{NO_RENEWALS}</p>
      ) : (
        <ol>
          {newestFirst.map((renewal, index) => (
            <RenewalItem
              key={renewal.id}
              renewal={renewal}
              place={renewalPlace(index, newestFirst.length)}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

function newestRenewalsFirst(renewals: Renewal[]): Renewal[] {
  return [...renewals].reverse();
}

function renewalPlace(index: number, total: number): RenewalPlace {
  return {
    isLatest: index === LATEST_RENEWAL_INDEX,
    isLast: index === total - 1,
  };
}

function RenewalItem({
  renewal,
  place,
}: {
  renewal: Renewal;
  place: RenewalPlace;
}) {
  return (
    <li className="relative pb-5 pl-5 last:pb-0">
      <TimelineRail place={place} />
      <span
        className={`absolute left-0 top-1.5 h-2 w-2 rounded-full ${
          place.isLatest ? "bg-brand" : "bg-muted"
        }`}
      />
      {place.isLatest ? (
        <p className="text-sm font-medium text-ink">{EXPIRY_RENEWED}</p>
      ) : null}
      <p
        className={
          place.isLatest
            ? "text-sm font-semibold text-ink"
            : "text-sm font-medium text-muted"
        }
      >
        {formatDisplayDate(renewal.old_expiry_date)}
        {RENEWAL_DATE_SEPARATOR}
        {formatDisplayDate(renewal.new_expiry_date)}
      </p>
      <p className="text-xs text-muted">
        {RENEWED_ON_LABEL} {formatRenewedOn(renewal.renewed_on, renewal.renewed_at)}
      </p>
      {renewal.note ? <p className="text-sm text-muted">{renewal.note}</p> : null}
    </li>
  );
}

function TimelineRail({ place }: { place: RenewalPlace }) {
  if (place.isLatest && place.isLast) {
    return null;
  }
  return (
    <span
      className={`absolute left-[3px] w-0.5 bg-brand ${railSpanClass(place)}`}
    />
  );
}

function railSpanClass(place: RenewalPlace): string {
  if (place.isLatest) {
    return "top-2.5 bottom-0";
  }
  if (place.isLast) {
    return "top-0 h-2.5";
  }
  return "top-0 bottom-0";
}
