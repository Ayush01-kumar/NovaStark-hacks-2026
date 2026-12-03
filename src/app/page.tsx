import { AppShell } from "@/components/app-shell";
import { PoolCommandRoom } from "@/components/pool-command-room";

export default function Home() {
  return (
    <AppShell active="pools" breadcrumb="Winter break to Delhi">
      <PoolCommandRoom />
    </AppShell>
  );
}
