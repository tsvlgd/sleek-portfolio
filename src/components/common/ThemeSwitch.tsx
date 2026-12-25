'use client';

import { useUmami } from '@/hooks/use-umami';
import { cn } from '@/lib/utils';
import { Moon as MoonLine, Sun as SunLine } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

import Moon from '../svgs/Moon';
import Sun from '../svgs/Sun';

export const ThemeToggleButton = ({
  className = '',
  lined = false,
}: {
  className?: string;
  /** The header's icon set (18px, 1.75 stroke). The dock keeps its own. */
  lined?: boolean;
}) => {
  const { setTheme, resolvedTheme } = useTheme();
  const { trackEvent } = useUmami();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === 'dark';

  const toggleTheme = () => {
    const from = isDark ? 'dark' : 'light';
    const to = isDark ? 'light' : 'dark';

    trackEvent({
      name: 'theme_toggle',
      data: { from, to, location: 'navbar' },
    });

    setTheme(to);
  };

  if (!mounted) {
    return (
      <button
        type="button"
        className={cn(
          'text-muted-foreground hover:bg-muted hover:text-foreground flex size-10 items-center justify-center rounded-full transition-colors sm:size-9',
          className,
        )}
        aria-label="Toggle theme"
      >
        <span className="sr-only">Toggle theme</span>
        <div className="size-[18px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        'text-muted-foreground hover:bg-muted hover:text-foreground flex size-10 items-center justify-center rounded-full transition-colors sm:size-9',
        className,
      )}
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      <span className="sr-only">Toggle theme</span>
      {lined ? (
        isDark ? (
          <MoonLine className="size-[18px]" strokeWidth={1.75} />
        ) : (
          <SunLine className="size-[18px]" strokeWidth={1.75} />
        )
      ) : isDark ? (
        <Moon className="size-4" />
      ) : (
        <Sun className="size-4" />
      )}
    </button>
  );
};
