import { redirect } from "next/navigation";
import { projectsHref } from "@/lib/project-filters";

export default function DueSoonPage() {
  redirect(projectsHref("DUE_SOON"));
}
