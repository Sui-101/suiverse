"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserInfo } from "@/hooks/useAuth";
import { useSession } from "next-auth/react";

export default function AuthCallbackPage() {
  const { setAuth } = useAuth();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [message, setMessage] = useState("Processing login...");

  useEffect(() => {
    if (status === "loading") {
      setMessage("Verifying account information...");
      return;
    }

    if (status === "unauthenticated") {
      setMessage("Login failed. Redirecting to home...");
      setTimeout(() => router.replace("/"), 1500);
      return;
    }

    if (status === "authenticated" && session) {
      setMessage("Login successful! Redirecting to profile...");

      setAuth({
        accessToken: session.accessToken as string,
        refreshToken: session.refreshToken as string,
        user: session.user as UserInfo,
      });

      setTimeout(() => {
        router.replace("/profile");
      }, 800);
    }
  }, [status, session, setAuth, router]);

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/30" />

      <div className="relative z-10 w-full max-w-sm mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-white/50">
          <div className="flex justify-center mb-4">
            {status === "loading" && (
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-2 border-blue-100"></div>
                <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
              </div>
            )}
            {status === "authenticated" && (
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            {status === "unauthenticated" && (
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
          </div>

          <div className="text-center mb-6">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">
              {status === "loading" && "SuiVerse"}
              {status === "authenticated" && "Welcome!"}
              {status === "unauthenticated" && "Oops!"}
            </h1>
            <p className="text-gray-600 text-sm">{message}</p>
          </div>

          {status === "loading" && (
            <>
              <div className="w-full bg-gray-100 rounded-full h-1 mb-2">
                <div className="bg-blue-500 h-1 rounded-full transition-all duration-1000 ease-out progress-bar"></div>
              </div>
              <div className="flex justify-center space-x-1">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </>
          )}
        </div>
      </div>

      <style jsx>{`
        .progress-bar {
          animation: progress 2s ease-in-out 1;
        }
        @keyframes progress {
          0% {
            width: 20%;
          }
          50% {
            width: 80%;
          }
          100% {
            width: 95%;
          }
        }
      `}</style>
    </div>
  );
}
