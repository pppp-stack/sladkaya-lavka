"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

type SmartImageProps = Omit<ImageProps, "src" | "onError"> & {
  src?: string | null;
  fallback?: string;
};

export function SmartImage({
  src,
  fallback = "/images/placeholder.svg",
  alt,
  className,
  fill,
  width,
  height,
  ...props
}: SmartImageProps) {
  const initial = src && src.length > 0 ? src : fallback;
  const [current, setCurrent] = React.useState(initial);

  React.useEffect(() => {
    setCurrent(src && src.length > 0 ? src : fallback);
  }, [src, fallback]);

  const isSvg = current.endsWith(".svg");

  // SVG and broken optimizer paths: native img is more reliable locally
  if (isSvg) {
    if (fill) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={current}
          alt={alt ?? ""}
          className={cn("absolute inset-0 h-full w-full object-cover", className)}
          onError={() => {
            if (current !== fallback) setCurrent(fallback);
          }}
        />
      );
    }

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={current}
        alt={alt ?? ""}
        width={typeof width === "number" ? width : undefined}
        height={typeof height === "number" ? height : undefined}
        className={className}
        onError={() => {
          if (current !== fallback) setCurrent(fallback);
        }}
      />
    );
  }

  return (
    <Image
      {...props}
      src={current}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      className={className}
      unoptimized={props.unoptimized}
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
    />
  );
}
