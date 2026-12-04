import { AppShell } from "@/components/app-shell";
import { DemoWallet } from "@/components/demo-wallet";

export default function WalletPage() {
  return (
    <AppShell active="wallet" breadcrumb="Wallet & checkout">
      <DemoWallet />
    </AppShell>
  );
}
