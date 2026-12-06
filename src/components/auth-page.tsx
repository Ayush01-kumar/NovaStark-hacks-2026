"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Eye,
  EyeOff,
  Luggage,
  Plane,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "signup" | "login";

function AuthBrand() {
  return <Link className="public-brand" href="/" aria-label="Back to FarePool home"><span className="brand-mark"><Plane size={16} strokeWidth={2.4} /></span><span className="public-brand-copy"><strong>farepool<span>.</span></strong><small>GROUP TRAVEL</small></span></Link>;
}

export function AuthPage({ initialMode, redirectTo = "/dashboard", callbackError = false }: { initialMode: AuthMode; redirectTo?: string; callbackError?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState(callbackError ? "Email confirmation could not be completed. Please try signing in again." : "");
  const [noticeType, setNoticeType] = useState<"error" | "success">(callbackError ? "error" : "success");
  const [submitting, setSubmitting] = useState(false);
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const studentEmail = /\.(edu|ac\.in)$/i.test(email.trim().split("@").at(-1) ?? "");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const client = createClient();
    if (!client) {
      setNotice("Supabase is not configured yet. Add the project URL and publishable key to .env.local, then restart the app.");
      setNoticeType("error");
      return;
    }
    setSubmitting(true);
    setNotice("");
    setCanResendConfirmation(false);
    try {
      if (mode === "signup") {
        const confirmationReturn = new URL(redirectTo, window.location.origin);
        const { data, error } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: String(formData.get("name") ?? "").trim(), phone: String(formData.get("mobile") ?? "").trim() },
            emailRedirectTo: confirmationReturn.toString(),
          },
        });
        if (error) throw error;
        if (data.session) {
          router.replace(redirectTo);
          router.refresh();
        } else {
          setNotice("Your account was created in Supabase. Check your email and confirm the address before logging in.");
          setNoticeType("success");
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
          if (error.message.toLowerCase().includes("invalid login credentials")) {
            setNotice("We couldn’t sign you in. Check your email and password, and make sure you completed email confirmation.");
            setNoticeType("error");
            setCanResendConfirmation(true);
            return;
          }
          throw error;
        }
        router.replace(redirectTo);
        router.refresh();
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "We couldn’t complete that request. Please try again.");
      setNoticeType("error");
    } finally {
      setSubmitting(false);
    }
  }

  async function resendConfirmation() {
    const client = createClient();
    if (!client || !email.trim()) return;
    setSubmitting(true);
    setNotice("");
    try {
      const { error } = await client.auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: new URL(redirectTo, window.location.origin).toString() },
      });
      if (error) throw error;
      setNotice("If this address still needs confirmation, Supabase has sent a fresh email. Open its link in this same browser.");
      setNoticeType("success");
      setCanResendConfirmation(false);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "We couldn’t resend the confirmation email.");
      setNoticeType("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
    <main className="auth-page">
      <section className="auth-story-panel">
        <header className="auth-public-header"><AuthBrand /><Link href="/" className="auth-back-link"><ArrowLeft size={14} /> Back to home</Link></header>
        <div className="auth-story-content">
          <div className="landing-kicker"><span className="kicker-mark"><Users size={13} /></span> A SHARED PLAN FOR THE WAY THERE</div>
          <h1>Travel better<br /><span>when you plan together.</span></h1>
          <p>Bring your group around one itinerary, then review the real terms before anyone books.</p>
          <div className="auth-value-list">
            <div><span><Check size={13} /></span><div><strong>Find people on your route</strong><small>Explore group interest around your travel dates.</small></div></div>
            <div><span><Check size={13} /></span><div><strong>Coordinate the details</strong><small>Keep preferences and baggage plans together.</small></div></div>
            <div><span><Check size={13} /></span><div><strong>Review offers with care</strong><small>Airline pricing and benefits are confirmed by the provider.</small></div></div>
          </div>
          <div className="auth-story-card"><div className="auth-story-card-icon"><Luggage size={17} /></div><div><span>TRAVEL, COORDINATED</span><strong>One route. Shared preferences.<br />Clear next steps.</strong></div><div className="auth-story-route"><span>PAT</span><i /><Plane size={14} /><i /><span>DEL</span></div></div>
        </div>
        <div className="auth-story-footer"><ShieldCheck size={14} /><span>No airline perks or group rates are promised before provider confirmation.</span></div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-card">
          <div className="auth-mode-switch" role="tablist" aria-label="Account access">
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "selected" : ""} onClick={() => { setMode("signup"); setNotice(""); }}>Create account</button>
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "selected" : ""} onClick={() => { setMode("login"); setNotice(""); }}>Log in</button>
          </div>
          <div className="auth-form-heading"><div className="eyebrow">YOUR FAREPOOL ACCOUNT</div><h2>{mode === "signup" ? "Create your account" : "Welcome back"}</h2><p>{mode === "signup" ? "Start organizing your next group trip." : "Log in to pick up where your group left off."}</p></div>
          <form className="auth-fields" onSubmit={submit}>
            {mode === "signup" && <label>Full name<input name="name" type="text" autoComplete="name" placeholder="Name as on your travel document" required /></label>}
            {mode === "signup" && <label>Mobile number <span className="auth-optional">OPTIONAL</span><input name="mobile" type="tel" autoComplete="tel" placeholder="+91 98765 43210" /></label>}
            <label>Email address<div className="auth-email-wrap"><input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />{mode === "signup" && studentEmail && <span className="student-email-badge"><BadgeCheck size={12} /> Academic domain</span>}</div></label>
            <label>Password<div className="auth-password-wrap"><input name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"} minLength={mode === "signup" ? 8 : undefined} required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div></label>
            <button className="auth-submit-button" type="submit" disabled={submitting}>{submitting ? "Connecting…" : mode === "signup" ? "Create account" : "Log in"}<ArrowRight size={15} /></button>
            <p className={`auth-connection-note ${notice ? `notice-${noticeType}` : ""}`} role="status">{notice || (isSupabaseConfigured ? "Your account is handled by Supabase Auth." : "Add your Supabase project settings to enable real sign-up and login.")}</p>
            {canResendConfirmation && <button className="auth-resend-link" type="button" disabled={submitting || !email.trim()} onClick={resendConfirmation}>{submitting ? "Sending…" : "Resend confirmation email"}</button>}
          </form>
          <div className="auth-form-divider"><span /> <small>SECURE ACCOUNT ACCESS</small> <span /></div>
          <div className="auth-security-note"><ShieldCheck size={15} /><p>Your password is sent securely to Supabase Auth over HTTPS and is never stored by FarePool.</p></div>
          <p className="auth-mode-footer">{mode === "signup" ? "Already have an account?" : "New to FarePool?"} <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setNotice(""); }}>{mode === "signup" ? "Log in" : "Create an account"}</button></p>
        </div>
        <footer className="auth-legal-footer"><Link href="/">FarePool</Link><span>Group travel coordination</span><span>© 2026</span></footer>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
