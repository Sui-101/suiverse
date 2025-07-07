"use client";
import { signIn, useSession } from "next-auth/react";
import { logout } from "@/lib/logout";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";

export default function ProfilePage() {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-lg">You must be logged in to view this page.</p>
        <Button onClick={() => signIn("twitter")}>Login with X</Button>
      </div>
    );
  }

  const { user } = session;

  return (
    <main className="flex flex-col items-center w-full min-h-screen pt-24 bg-[#e0f2fe]">
      <Card className="w-full max-w-lg bg-white/80 border-sky-200">
        <CardHeader className="flex flex-col items-center gap-2">
          <Image
            src={user.image ?? "/default-avatar.svg"}
            width={96}
            height={96}
            alt="Profile image"
            className="rounded-full border border-white/20"
          />
          <CardTitle className="mt-2 text-2xl font-bold text-gray-900">
            {user.name}
          </CardTitle>
          {user.email && (
            <CardDescription className="text-gray-700">{user.email}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="flex justify-center pb-6">
          <Button
            variant="outline"
            onClick={() => logout()}
            className="px-6 py-2 font-semibold"
          >
            Logout
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
