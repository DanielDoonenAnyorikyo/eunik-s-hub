import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="font-display text-5xl text-aubergine-700">Page not found</h1>
      <p className="mt-3 text-aubergine-800/70">The page you are looking for has moved or does not exist.</p>
      <Link href="/shop" className="btn-primary mt-6">Browse the shop</Link>
    </div>
  );
}
