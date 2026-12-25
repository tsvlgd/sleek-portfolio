'use client';

import { contactConfig } from '@/config/Contact';
import { heroConfig } from '@/config/Hero';
import { Check, Copy } from 'lucide-react';

import { useCopyEmail } from '../common/useCopyEmail';

/** The address, which opens a mail app, with a button that copies it. */
export function EmailControl() {
  const { copied, copy } = useCopyEmail();
  const Icon = copied ? Check : Copy;
  const label = copied ? contactConfig.email.copied : contactConfig.email.copy;

  return (
    <div className="-mr-3 flex items-center">
      <a
        href={`mailto:${heroConfig.email}`}
        className="type-ui hover:text-brand inline-flex min-h-11 items-center underline-offset-4 transition-colors hover:underline"
      >
        {heroConfig.email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={contactConfig.email.copy}
        title={label}
        className="text-foreground/75 hover:text-foreground flex size-11 cursor-pointer items-center justify-center transition-colors"
      >
        <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
      <span role="status" className="sr-only">
        {copied ? contactConfig.email.copied : ''}
      </span>
    </div>
  );
}
