import Link from "next/link";
import { BACK_TO_PROJECTS } from "@/features/assets/asset-messages";
import { ASSET_DETAIL, ASSET_NOT_FOUND } from "@/features/assets/asset-detail-messages";
import { NAV_PROJECTS } from "@/shared/config/shell-messages";
import { Banner } from "@/shared/ui/Banner";
import { Button } from "@/shared/ui/Button";
import { PageTrail } from "@/shared/ui/PageTrail";
import { PAGE_TITLE_CLASS } from "@/shared/ui/styles";
import { ROUTES } from "@/shared/config/routes";

export function AssetNotFound({ body }: { body: string }) {
  return (
    <div>
      <PageTrail
        backHref={ROUTES.projects}
        backLabel={BACK_TO_PROJECTS}
        crumbs={[
          { href: ROUTES.projects, label: NAV_PROJECTS },
          { label: ASSET_DETAIL },
        ]}
      />
      <h1 className={`mb-4 ${PAGE_TITLE_CLASS}`}>{ASSET_DETAIL}</h1>
      <Banner
        tone="danger"
        title={ASSET_NOT_FOUND}
        body={body}
        action={
          <Link href={ROUTES.projects}>
            <Button variant="secondary">{BACK_TO_PROJECTS}</Button>
          </Link>
        }
      />
    </div>
  );
}
