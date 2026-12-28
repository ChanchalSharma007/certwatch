import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  DashboardIcon,
  DiamondIcon,
  PencilIcon,
  RenewIcon,
} from "@/shared/ui/icons/Icons";
import {
  AzureSyncSection,
  PANEL_CLASS,
  type SectionIcon,
} from "@/future-scope/azure-sync/components/AzureSyncSection";
import {
  FLOW_TITLE,
  SYNC_STEPS,
  type SyncStep,
  type SyncStepKind,
} from "@/future-scope/azure-sync/azure-sync-messages";

const FIRST_STEP_NUMBER = 1;

const STEP_ICONS: Record<SyncStepKind, SectionIcon> = {
  start: RenewIcon,
  environment: DashboardIcon,
  findVault: ClockIcon,
  listItems: DiamondIcon,
  readExpiry: CalendarIcon,
  updateAssets: PencilIcon,
  summary: CheckIcon,
};

export function SyncFlowSection() {
  return (
    <AzureSyncSection title={FLOW_TITLE} icon={RenewIcon}>
      <ol className="grid xl:grid-cols-7 xl:gap-3">
        {SYNC_STEPS.map((step, index) => (
          <SyncStepItem
            key={step.kind}
            step={step}
            stepNumber={index + FIRST_STEP_NUMBER}
          />
        ))}
      </ol>
    </AzureSyncSection>
  );
}

function SyncStepItem({ step, stepNumber }: { step: SyncStep; stepNumber: number }) {
  return (
    <li className="group relative flex gap-3 pb-4 last:pb-0 xl:flex-col xl:items-stretch xl:pb-0">
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-4 top-8 w-0.5 -translate-x-1/2 bg-disabled group-last:hidden xl:-right-3 xl:bottom-auto xl:left-8 xl:top-4 xl:h-0.5 xl:w-auto xl:translate-x-0 xl:-translate-y-1/2"
      />
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
        {stepNumber}
      </span>
      <SyncStepCard step={step} />
    </li>
  );
}

function SyncStepCard({ step }: { step: SyncStep }) {
  const Icon = STEP_ICONS[step.kind];

  return (
    <div className={`${PANEL_CLASS} min-w-0 flex-1 p-3`}>
      <p className="flex items-start gap-1.5 text-sm font-semibold text-ink">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
        {step.title}
      </p>
      <p className="mt-1 text-sm text-muted">{step.detail}</p>
      {step.example ? (
        <p className="mt-2 w-fit rounded-xl bg-ok-soft px-2 py-1 text-xs font-medium text-ok">
          {step.example}
        </p>
      ) : null}
    </div>
  );
}
