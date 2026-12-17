"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="font-display text-4xl text-aubergine-700">Something went wrong</h1>
      <p className="mt-3 text-aubergine-800/70">Please try again in a moment.</p>
      <button onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
