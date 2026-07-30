"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type PromoBannerBarProps = {
  id: string;
  text: string;
};

const storageKey = (id: string) => `promo-banner-dismissed:${id}`;

export function PromoBannerBar({ id, text }: PromoBannerBarProps) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    try {
      const dismissed = localStorage.getItem(storageKey(id));
      setVisible(!dismissed);
    } catch {
      setVisible(true);
    }
  }, [id]);

  const dismiss = () => {
    try {
      localStorage.setItem(storageKey(id), "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className={cn(
        "relative z-50 bg-accent text-white",
        "px-4 py-2.5 sm:py-3",
      )}
      role="region"
      aria-label="Акционное объявление"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 pr-8 text-center">
        <p className="text-sm font-semibold leading-snug sm:text-[0.95rem]">
          {text}
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white"
          aria-label="Закрыть"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
