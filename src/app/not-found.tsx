import Link from "next/link";
import { ArrowLeft, Rocket } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-6 py-24 text-center sm:py-32">
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          This page never shipped.
        </h1>
        <p className="mt-4 max-w-md text-sm text-ink-muted">
          The cohort, page, or log you were looking for doesn&apos;t exist. Cohorts are created by
          the first builder who declares a project with that tag.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-primary justify-center">
            <ArrowLeft size={16} /> Back to the feed
          </Link>
          <Link href="/auth" className="btn-secondary justify-center">
            <Rocket size={16} /> Start your 30-day build
          </Link>
        </div>
      </div>
    </div>
  );
}
