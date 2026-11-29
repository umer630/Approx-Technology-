"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="text-center">
        <h1 className="heading-xl text-3xl text-ink-900">Something went wrong</h1>
        <p className="mt-3 text-ink-500">Please try again. If the problem continues, contact us.</p>
        <button type="button" onClick={reset} className="btn btn-primary mt-8">Try again</button>
      </div>
    </main>
  );
}
