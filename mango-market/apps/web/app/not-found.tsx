import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-app py-24">
      <div className="card mx-auto max-w-lg p-10 text-center">
        <span className="inline-flex rounded-full bg-mango-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-mango-800">
          404 · Not Found
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-orchard-900">
          This mango crate isn&apos;t here
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-orchard-900/65">
          The page or listing you&apos;re looking for may have moved, expired, or been removed from the catalogue.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" />
            Go Home
          </Link>
          <Link href="/marketplace" className="btn-secondary">
            <Search className="h-4 w-4" />
            Browse Mangoes
          </Link>
        </div>
      </div>
    </div>
  );
}
