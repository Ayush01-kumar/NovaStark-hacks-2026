import { AuthPage } from "@/components/auth-page";

type AuthPageProps = {
  searchParams: Promise<{ mode?: string | string[] }>;
};

export default async function AuthenticationPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const requestedMode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  return <AuthPage initialMode={requestedMode === "login" ? "login" : "signup"} />;
}
