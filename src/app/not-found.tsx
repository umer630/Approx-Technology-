import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="text-center">
        <p className="font-display text-sm font-bold uppercase tracking-widest text-brand-600">404</p>
        <h1 className="heading-xl mt-3 text-4xl text-ink-900">Page not found</h1>
        <p className="mt-3 text-ink-500">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <Link href="/" className="btn btn-primary mt-8">Back to home</Link>
      </div>
    </main>
  );
}
