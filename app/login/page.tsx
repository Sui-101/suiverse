"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signIn, useSession } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) router.replace("/");
  }, [session, router]);

  async function handleLogin() {
    await signIn("twitter");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <h1 className="text-2xl font-bold">Login with X</h1>
      <Button onClick={handleLogin}>Sign in with X</Button>
    </div>
  );
}
