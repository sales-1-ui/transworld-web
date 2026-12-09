"use client";

import { useState } from "react";
import { asset } from "@/lib/site";

function Placeholder({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-1 rounded-lg bg-slate-50 text-xs text-slate-400 ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-8" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.5" />
        <path d="m21 16-5-5-8 8" />
      </svg>
      Photo coming soon
    </div>
  );
}

/**
 * Product photo with a placeholder when there's no photo, or when the old
 * server doesn't have the file (a few listed photos 404 there too).
 */
export function ProductImage({
  product,
  className = "",
  eager = false,
}: {
  product: { image: string | null; name: string };
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!product.image || failed) return <Placeholder className={className} />;
  return (
    // Plain <img>: product photos are small JPEGs on the current server.
    // Their Cloudflare blocks image requests that carry another site's referrer
    // (hotlink protection), so send none. Once the sync copies photos into our
    // own storage, drop this and switch to next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(product.image)}
      alt={product.name}
      referrerPolicy="no-referrer"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  );
}
