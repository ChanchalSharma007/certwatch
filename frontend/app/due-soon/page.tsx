import { redirect } from "next/navigation";
import { projectsHref } from "@/shared/domain/project-filters";

export default function DueSoonPage() {
  redirect(projectsHref("DUE_SOON"));
}
