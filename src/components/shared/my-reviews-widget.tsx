"use client";

import * as React from "react";
import Script from "next/script";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    myReviews?: {
      BlockWidget: new (options: {
        uuid: string;
        name: string;
        additionalFrame: string;
        lang: string;
        widgetId: string;
      }) => { init: () => void };
    };
  }
}

const WIDGET = {
  uuid: "7fa30946-066f-44a1-8b37-0abbd1675e03",
  name: "g3126225",
  additionalFrame: "none",
  lang: "ru",
  widgetId: "2",
} as const;

type MyReviewsWidgetProps = {
  className?: string;
};

export function MyReviewsWidget({ className }: MyReviewsWidgetProps) {
  const initWidget = React.useCallback(() => {
    if (typeof window === "undefined" || !window.myReviews?.BlockWidget) {
      return;
    }
    try {
      new window.myReviews.BlockWidget({ ...WIDGET }).init();
    } catch (err) {
      console.error("[myReviews] init failed", err);
    }
  }, []);

  React.useEffect(() => {
    initWidget();
  }, [initWidget]);

  return (
    <div className={cn("w-full", className)}>
      <Script
        src="https://myreviews.dev/widget/dist/index.js"
        strategy="lazyOnload"
        onLoad={initWidget}
      />
      <div className="mx-auto flex justify-center overflow-hidden rounded-[1.25rem]">
        <iframe
          id={`myReviews__block-widget${WIDGET.name}`}
          title="Отзывы клиентов — MyReviews"
          className="w-full max-w-[1170px] border-0 bg-transparent outline-none"
          style={{ height: 469, transition: "height 0.3s ease-in-out" }}
        />
      </div>
    </div>
  );
}
