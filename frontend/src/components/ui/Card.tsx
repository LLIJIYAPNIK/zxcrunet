import Link from "next/link";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const base = "rounded-lg border border-line bg-surface p-6 shadow-[var(--ui-card-inset)] sm:p-8";

/** A linked card lifts 2px on hover. */
const lift =
  "transition-[transform,border-color,box-shadow] duration-200 ease-neon hover:-translate-y-0.5 " +
  "hover:border-line-2 hover:shadow-[var(--ui-card-hover-shadow)]";

type CardProps = ComponentProps<"div"> & { lift?: boolean };

export function Card({ lift: withLift = false, className, ...rest }: CardProps) {
  return <div className={cn(base, withLift && lift, className)} {...rest} />;
}

export function CardLink({ className, ...rest }: ComponentProps<typeof Link>) {
  return <Link className={cn(base, lift, "block", className)} {...rest} />;
}
