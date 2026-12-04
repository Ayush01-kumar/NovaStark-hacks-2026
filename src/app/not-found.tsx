import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <section className="not-found-message">
        <span className="eyebrow">404 · ROUTE NOT FOUND</span>
        <h1>This page isn’t in the flight plan.</h1>
        <p>The address may have changed. Head back to FarePool and continue planning your trip.</p>
        <Link href="/" className="landing-primary-button"><ArrowLeft size={14} /> Back to FarePool</Link>
      </section>
      <SiteFooter />
    </main>
  );
}
