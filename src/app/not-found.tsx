import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-extrabold">We couldn’t find that page</h1>
      <p className="mt-3">
        Shared blueprints are kept in the project database. If this demo is running without one, the link only works
        while the server that created it is still running.
      </p>
      <Link href="/blueprint" className="mt-6 inline-block rounded-full bg-brand px-6 py-3 font-semibold text-white">
        Build a blueprint
      </Link>
    </div>
  );
}
