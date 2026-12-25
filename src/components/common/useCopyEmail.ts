'use client';

import { heroConfig } from '@/config/Hero';
import { useState } from 'react';

/**
 * Copies the address and says so for two seconds. Where the clipboard is
 * blocked it opens the visitor's mail app instead, so the press always leads
 * somewhere.
 */
export function useCopyEmail() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(heroConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${heroConfig.email}`;
    }
  };

  return { copied, copy };
}
