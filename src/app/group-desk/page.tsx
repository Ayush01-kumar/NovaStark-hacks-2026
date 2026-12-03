import { AppShell } from "@/components/app-shell";
import { GroupDesk } from "@/components/group-desk";

export default function GroupDeskPage() {
  return <AppShell active="desk" breadcrumb="Pool overview"><GroupDesk /></AppShell>;
}
