import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/login-form";
import { getSession } from "@/lib/auth";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-soft">
        <h1 className="text-center text-4xl font-semibold text-aubergine-700">Admin sign in</h1>
        <LoginForm />
      </div>
    </div>
  );
}
