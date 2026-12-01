import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "pixel-panel p-6 transition-[transform,background-color] duration-150 group-hover:-translate-y-0.5 group-hover:bg-blush/40 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
        className
      )}
      {...props}
    />
  );
}
