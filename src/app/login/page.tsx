import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Вход",
  description: "Вход и регистрация в личном кабинете Сладкой лавки.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="pb-24 pt-12 text-center text-muted-foreground">
          Загрузка…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
