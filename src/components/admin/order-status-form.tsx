"use client";

import { useTransition } from "react";
import type { OrderStatus } from "@prisma/client";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateOrderStatus } from "@/actions/admin";
import { ORDER_STATUS_LABELS } from "@/lib/admin-labels";

const statuses = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

type Props = {
  orderId: string;
  status: OrderStatus;
};

export function OrderStatusForm({ orderId, status }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <Select
      defaultValue={status}
      disabled={pending}
      onValueChange={(value) => {
        startTransition(async () => {
          try {
            await updateOrderStatus(orderId, value as OrderStatus);
            toast.success("Статус обновлён");
          } catch {
            toast.error("Не удалось обновить статус");
          }
        });
      }}
    >
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Статус" />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((s) => (
          <SelectItem key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
