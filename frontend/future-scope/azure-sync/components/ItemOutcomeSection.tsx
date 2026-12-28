import { Banner } from "@/shared/ui/Banner";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  EyeOffIcon,
  RenewIcon,
} from "@/shared/ui/icons/Icons";
import {
  AzureSyncSection,
  PANEL_CLASS,
  type SectionIcon,
} from "@/future-scope/azure-sync/components/AzureSyncSection";
import { FlowArrow } from "@/future-scope/azure-sync/components/FlowArrow";
import {
  ITEM_OUTCOMES,
  OUTCOME_NOTE,
  OUTCOME_NOTE_TITLE,
  OUTCOMES_TITLE,
  type ItemOutcome,
  type ItemOutcomeKind,
} from "@/future-scope/azure-sync/azure-sync-messages";

type OutcomeStyle = {
  icon: SectionIcon;
  toneClass: string;
};

const OUTCOME_STYLES: Record<ItemOutcomeKind, OutcomeStyle> = {
  added: { icon: CheckIcon, toneClass: "bg-ok-soft text-ok" },
  renewed: { icon: RenewIcon, toneClass: "bg-ok-soft text-ok" },
  corrected: { icon: CalendarIcon, toneClass: "bg-amber-soft text-amber" },
  unchanged: { icon: ClockIcon, toneClass: "bg-qa-soft text-qa" },
  ignored: { icon: EyeOffIcon, toneClass: "bg-dev-soft text-dev" },
};

export function ItemOutcomeSection() {
  return (
    <AzureSyncSection title={OUTCOMES_TITLE} icon={CalendarIcon}>
      <ul className="space-y-4 sm:space-y-2">
        {ITEM_OUTCOMES.map((outcome) => (
          <ItemOutcomeRow key={outcome.kind} outcome={outcome} />
        ))}
      </ul>
      <div className="mt-4">
        <Banner tone="info" title={OUTCOME_NOTE_TITLE} body={OUTCOME_NOTE} />
      </div>
    </AzureSyncSection>
  );
}

function ItemOutcomeRow({ outcome }: { outcome: ItemOutcome }) {
  const { icon: Icon, toneClass } = OUTCOME_STYLES[outcome.kind];

  return (
    <li className="flex flex-col items-start gap-1 sm:flex-row sm:items-stretch sm:gap-3">
      <p
        className={`${PANEL_CLASS} flex w-full items-center px-3 py-2 text-sm text-ink sm:flex-1`}
      >
        {outcome.item}
      </p>
      <FlowArrow className="ml-3 sm:ml-0 sm:self-center" />
      <p
        className={`flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium sm:flex-1 ${toneClass}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {outcome.result}
      </p>
    </li>
  );
}
