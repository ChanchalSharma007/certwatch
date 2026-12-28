import type { ReactNode } from "react";
import { EnvironmentBadge } from "@/shared/ui/Badge";
import { CheckIcon, DashboardIcon } from "@/shared/ui/icons/Icons";
import {
  AzureSyncSection,
  PANEL_CLASS,
} from "@/future-scope/azure-sync/components/AzureSyncSection";
import { FlowArrow } from "@/future-scope/azure-sync/components/FlowArrow";
import {
  EXAMPLE_MAPPING_TITLE,
  EXAMPLE_VAULT_MAPPINGS,
  KEY_VAULT_READER_ROLE,
  MAPPING_SOURCE_LABEL,
  MAPPING_VAULT_LABEL,
  SETUP_ROLE_AFTER,
  SETUP_ROLE_BEFORE,
  SETUP_STEPS,
  SETUP_TITLE,
  type VaultMapping,
} from "@/future-scope/azure-sync/azure-sync-messages";

export function VaultSetupSection() {
  return (
    <AzureSyncSection title={SETUP_TITLE} icon={DashboardIcon}>
      <div className="grid gap-5 lg:grid-cols-2">
        <ol className="space-y-3">
          {SETUP_STEPS.map((step) => (
            <SetupStep key={step}>{step}</SetupStep>
          ))}
          <SetupStep>
            {SETUP_ROLE_BEFORE}
            <strong className="font-semibold">{KEY_VAULT_READER_ROLE}</strong>
            {SETUP_ROLE_AFTER}
          </SetupStep>
        </ol>
        <VaultMappingExample />
      </div>
    </AzureSyncSection>
  );
}

function SetupStep({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm text-ink">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
      <span>{children}</span>
    </li>
  );
}

function VaultMappingExample() {
  return (
    <div className={`${PANEL_CLASS} p-4`}>
      <h3 className="text-sm font-semibold text-ink">{EXAMPLE_MAPPING_TITLE}</h3>
      <div className="mt-2 hidden justify-between text-xs text-muted sm:flex">
        <span>{MAPPING_SOURCE_LABEL}</span>
        <span>{MAPPING_VAULT_LABEL}</span>
      </div>
      <ul className="mt-2 space-y-3 sm:space-y-2">
        {EXAMPLE_VAULT_MAPPINGS.map((mapping) => (
          <VaultMappingRow key={mapping.vaultName} mapping={mapping} />
        ))}
      </ul>
    </div>
  );
}

function VaultMappingRow({ mapping }: { mapping: VaultMapping }) {
  return (
    <li className="flex flex-col items-start gap-1 text-sm sm:flex-row sm:items-center sm:gap-3">
      <span className="flex items-center gap-2 font-medium text-ink sm:w-36 sm:shrink-0">
        {mapping.projectName}
        <EnvironmentBadge environment={mapping.environment} />
      </span>
      <span className="flex items-center gap-1 sm:flex-1">
        <span aria-hidden="true" className="hidden h-px flex-1 bg-disabled sm:block" />
        <FlowArrow className="max-sm:rotate-180" />
        <code className="rounded-lg bg-canvas px-2 py-1 text-xs text-ink sm:ml-2 sm:w-36">
          {mapping.vaultName}
        </code>
      </span>
    </li>
  );
}
