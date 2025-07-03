"use client";

import { useEffect, useState } from "react";
import {
  SessionProvider,
  useSession,
  signIn,
  SignInResponse,
} from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";

/**
 * Inline SVG for the X logo (white X on black circle).
 */
function XLogo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="12" cy="12" r="12" fill="black" />
      <path
        fill="white"
        d="m14.47 12 5.09-6.75h-1.5l-4.3 5.75-4.31-5.75H7l5.09 6.75L7 18.75h1.45l4.31-5.75 4.3 5.75h1.5z"
      />
    </svg>
  );
}

// Human‑readable error messages mapped from Next‑Auth codes
const ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "Please sign in with the same X account you originally used.",
  OAuthSignin: "Failed to create authorization URL.",
  OAuthCallback: "OAuth callback failed.",
  Default: "Unable to sign in. Please try again.",
};

/**
 * Inner component that actually uses the session hook; wrapped by SessionProvider
 * in the outer component to satisfy Next‑Auth requirements.
 */
function LoginInner() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SignInResponse | null>(null);

  // Auto‑redirect if already logged in
  useEffect(() => {
    if (session?.user) router.replace("/");
  }, [session, router]);

  const errorParam = searchParams.get("error");
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const errorMessage = errorParam
    ? ERROR_MESSAGES[errorParam] || ERROR_MESSAGES.Default
    : null;

  async function handleLogin() {
    setLoading(true);
    const res = await signIn("twitter", { redirect: false, callbackUrl });
    setResult(res ?? null);
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#e9f5ff] p-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-lg">
        <header className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center">
            <XLogo />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">SuiVerse Login</h1>
          <p className="mt-1 text-sm text-gray-600">
            Sign in with your X account to continue
          </p>
        </header>

        {errorMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {errorMessage}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="mb-2 flex w-full items-center justify-center gap-3 rounded-full border border-gray-300 px-6 py-3 text-sm font-medium text-gray-800 transition hover:bg-gray-50 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <div className="flex h-5 w-5 items-center justify-center">
              <XLogo width={14} height={14} />
            </div>
          )}
          {loading ? "Signing in…" : "Sign in with X"}
        </button>

        {process.env.NODE_ENV === "development" && result && (
          <pre className="mt-4 max-h-48 overflow-auto rounded bg-gray-100 p-2 text-xs">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </main>
  );
}

export default function LoginPage() {
  // Wrapping with SessionProvider so that useSession works even without a global provider
  return (
    <SessionProvider>
      <LoginInner />
    </SessionProvider>
  );
}
