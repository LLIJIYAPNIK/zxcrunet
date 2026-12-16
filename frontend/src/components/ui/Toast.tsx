"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Icon } from "./Icon";

export type ToastTone = "ok" | "info" | "error";

type ToastItem = {
  id: number;
  text: string;
  tone: ToastTone;
  leaving: boolean;
};

const DEFAULT_DURATION_MS = 2600;
const EXIT_MS = 200;

/**
 * Lightweight animated ZXC toast stack (`const { toast, toasts } = useToast()`).
 * Renders fixed in the bottom-right corner with smooth enter/exit transitions.
 */
export function useToast(): {
  toast: (text: string, tone?: ToastTone) => void;
  toasts: ReactNode;
} {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const active = timers.current;
    return () => {
      for (const timer of active) clearTimeout(timer);
      active.clear();
    };
  }, []);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, leaving: true } : item)));
    const removeTimer = setTimeout(() => {
      timers.current.delete(removeTimer);
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, EXIT_MS);
    timers.current.add(removeTimer);
  }, []);

  const toast = useCallback(
    (text: string, tone: ToastTone = "ok") => {
      seq.current += 1;
      const id = seq.current;
      setItems((prev) => [...prev.slice(-3), { id, text, tone, leaving: false }]);
      const hideTimer = setTimeout(() => {
        timers.current.delete(hideTimer);
        dismiss(id);
      }, DEFAULT_DURATION_MS);
      timers.current.add(hideTimer);
    },
    [dismiss],
  );

  const toasts =
    items.length > 0 ? (
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-[min(360px,calc(100vw-32px))] flex-col gap-2"
      >
        {items.map((item) => (
          <div
            key={item.id}
            data-builder-chrome=""
            className={cn(
              "animate-toast-in pointer-events-auto relative flex items-center gap-2.5 overflow-hidden rounded-sm border bg-[#090506]/96 py-2.5 pr-2.5 pl-3.5 text-sm text-ink shadow-[0_18px_48px_rgba(0,0,0,0.92),0_0_24px_-8px_rgba(239,35,43,0.35)] backdrop-blur-md transition-[opacity,transform] duration-200 ease-out",
              item.tone === "error" ? "border-[#ff6b6b]/70" : "border-line-2",
              item.leaving && "translate-y-2 opacity-0",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 left-0 w-[3px]",
                item.tone === "error"
                  ? "bg-[#ff6b6b]"
                  : item.tone === "ok"
                    ? "bg-accent"
                    : "bg-muted",
              )}
            />
            <Icon
              name={item.tone === "error" ? "close" : item.tone === "ok" ? "check" : "eye"}
              size={15}
              className={cn(
                "shrink-0",
                item.tone === "error"
                  ? "text-[#ff6b6b]"
                  : item.tone === "ok"
                    ? "text-accent"
                    : "text-ink-2",
              )}
            />
            <span className="min-w-0 flex-1 text-[13px] leading-snug font-medium text-ink">
              {item.text}
            </span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Скрыть уведомление"
              className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-[1px] text-muted transition-colors hover:bg-raised hover:text-ink"
            >
              <Icon name="close" size={12} />
            </button>
          </div>
        ))}
      </div>
    ) : null;

  return { toast, toasts };
}
