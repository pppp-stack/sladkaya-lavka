import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { updateOrderComment } from "@/actions/admin";

type Props = {
  orderId: string;
  adminComment?: string | null;
};

export function OrderCommentForm({ orderId, adminComment }: Props) {
  const action = updateOrderComment.bind(null, orderId);

  return (
    <form action={action} className="space-y-3">
      <Label htmlFor="adminComment">Комментарий администратора</Label>
      <Textarea
        id="adminComment"
        name="adminComment"
        defaultValue={adminComment ?? ""}
        placeholder="Внутренняя заметка по заказу"
      />
      <Button type="submit" size="sm">
        Сохранить комментарий
      </Button>
    </form>
  );
}
