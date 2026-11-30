'use client';

import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { SITE_CONFIG } from '@/data/site';

export function ShareBar({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${SITE_CONFIG.url}/blog/${slug}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <span className="text-sm font-bold uppercase tracking-widest text-ink-muted">
        Share
      </span>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/12 bg-surface px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand hover:bg-brand cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-300" />
            Copied
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" />
            Copy Link
          </>
        )}
      </button>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center rounded-full border border-white/12 bg-surface px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand hover:bg-brand"
      >
        X / Twitter
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center rounded-full border border-white/12 bg-surface px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-brand hover:bg-brand"
      >
        LinkedIn
      </a>
    </div>
  );
}
