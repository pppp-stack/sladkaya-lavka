"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUS_LABELS } from "@/lib/admin-labels";

const statuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

export function OrdersToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "ALL";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={status}
        onValueChange={(value) => {
          const params = new URLSearchParams(searchParams.toString());
          if (value === "ALL") params.delete("status");
          else params.set("status", value);
          const qs = params.toString();
          router.push(qs ? `/admin/orders?${qs}` : "/admin/orders");
        }}
      >
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="Статус" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Все статусы</SelectItem>
          {statuses.map((s) => (
            <SelectItem key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button asChild variant="outline">
        <a
          href={`/api/admin/orders/export${status !== "ALL" ? `?status=${status}` : ""}`}
        >
          <Download className="size-4" />
          Экспорт Excel
        </a>
      </Button>

      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/orders">Сбросить</Link>
      </Button>
    </div>
  );
}
