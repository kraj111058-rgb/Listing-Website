import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const containerSizes = {
  sm: "max-w-5xl",
  md: "max-w-6xl",
  lg: "max-w-7xl",
  xl: "max-w-[1440px]",
  full: "max-w-full",
};

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  size?: keyof typeof containerSizes;
};

export function Container({
  className,
  size = "xl",
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        containerSizes[size],
        className
      )}
      {...props}
    />
  );
}
