import Link from "next/link";
import { BACK_TO_PROJECTS } from "@/components/assets/asset-messages";
import { ASSET_DETAIL, ASSET_NOT_FOUND } from "@/components/screens/asset-detail-messages";
import { NAV_PROJECTS } from "@/components/shell/shell-messages";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { PageTrail } from "@/components/ui/PageTrail";
import { PAGE_TITLE_CLASS } from "@/components/ui/ui-messages";
import { PROJECTS_HREF } from "@/lib/project-filters";

export function AssetNotFound({ body }: { body: string }) {
  return (
    <div>
      <PageTrail
        backHref={PROJECTS_HREF}
        backLabel={BACK_TO_PROJECTS}
        crumbs={[
          { href: PROJECTS_HREF, label: NAV_PROJECTS },
          { label: ASSET_DETAIL },
        ]}
      />
      <h1 className={`mb-4 ${PAGE_TITLE_CLASS}`}>{ASSET_DETAIL}</h1>
      <Banner
        tone="danger"
        title={ASSET_NOT_FOUND}
        body={body}
        action={
          <Link href={PROJECTS_HREF}>
            <Button variant="secondary">{BACK_TO_PROJECTS}</Button>
          </Link>
        }
      />
    </div>
  );
}
