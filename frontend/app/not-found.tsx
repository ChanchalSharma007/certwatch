import Link from "next/link";
import { Button } from "@/shared/ui/Button";
import { Banner } from "@/shared/ui/Banner";
import { ROUTES } from "@/shared/config/routes";
import { PAGE_TITLE_CLASS } from "@/shared/ui/styles";
import {
  BACK_TO_DASHBOARD,
  PAGE_NOT_FOUND,
  PAGE_NOT_FOUND_BODY,
} from "../shared/config/not-found-messages";

export default function NotFound() {
  return (
    <div>
      <h1 className={`mb-4 ${PAGE_TITLE_CLASS}`}>{PAGE_NOT_FOUND}</h1>
      <Banner
        tone="danger"
        title={PAGE_NOT_FOUND}
        body={PAGE_NOT_FOUND_BODY}
        action={
          <Link href={ROUTES.radar}>
            <Button variant="secondary">{BACK_TO_DASHBOARD}</Button>
          </Link>
        }
      />
    </div>
  );
}
