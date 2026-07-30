"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/actions/auth-actions";

type ProfileUser = {
  name: string;
  email: string;
  phone: string;
  company: string;
  inn: string;
};

export function AccountProfile({ user }: { user: ProfileUser }) {
  const [pending, setPending] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    try {
      const result = await updateProfile({
        name: String(form.get("name") || ""),
        phone: String(form.get("phone") || ""),
        company: String(form.get("company") || ""),
        inn: String(form.get("inn") || ""),
      });
      if (result.success) {
        toast.success("Профиль сохранён");
      } else {
        toast.error(result.error);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-lg space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={user.email} disabled />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Имя</Label>
        <Input id="name" name="name" defaultValue={user.name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Телефон</Label>
        <Input id="phone" name="phone" defaultValue={user.phone} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="company">Компания</Label>
        <Input id="company" name="company" defaultValue={user.company} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="inn">ИНН</Label>
        <Input id="inn" name="inn" defaultValue={user.inn} />
      </div>
      <Button type="submit" variant="accent" disabled={pending}>
        {pending ? "Сохранение…" : "Сохранить"}
      </Button>
    </form>
  );
}
