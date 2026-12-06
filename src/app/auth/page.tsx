import { AuthPage } from "@/components/auth-page";

type AuthPageProps = {
  searchParams: Promise<{ mode?: string | string[]; next?: string | string[]; error?: string | string[]; stage?: string | string[] }>;
};

export default async function AuthenticationPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const requestedMode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const requestedNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const authError = Array.isArray(params.error) ? params.error[0] : params.error;
  const stage = Array.isArray(params.stage) ? params.stage[0] : params.stage;
  const redirectTo = requestedNext?.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/dashboard";
  const mode = requestedMode === "login" || requestedMode === "forgot" || requestedMode === "reset" ? requestedMode : "signup";
  return <AuthPage initialMode={mode} redirectTo={redirectTo} callbackError={authError === "callback" || authError === "confirmation"} resetStage={stage === "change"} />;
}
