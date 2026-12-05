import { AppShell } from "@/components/app-shell";
import { AccountVault } from "@/components/account-vault";

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  return <AppShell active="account" breadcrumb="My profile & account vault"><AccountVault initialTab={tab} /></AppShell>;
}
