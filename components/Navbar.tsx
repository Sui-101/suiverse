"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { signIn, useSession } from "next-auth/react";
import { logout } from "@/lib/logout";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { Waves } from "lucide-react";


export default function Navbar() {
  const [hidden, setHidden] = useState(false);
  const { auth } = useAuth();
  const user = auth?.user
  const { data: session } = useSession();
  useEffect(() => {
    let last = window.scrollY;
    const handler = () => {
      const curr = window.scrollY;
      setHidden(curr > last && curr > 64);
      last = curr;
    };
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);
  return (
    <motion.nav
      initial={false}
      animate={{ y: hidden ? -80 : 0 }}
      className="fixed top-0 left-0 right-0 z-50 shadow-lg backdrop-blur bg-gradient-to-r from-gray-950 via-slate-900 to-gray-950"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-6 text-white">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold">
          {/* <Image src="/logo.svg" alt="SuiVerse" width={40} height={40} className="rounded" /> */}
          <Waves className="w-4 h-4 text-blue-400" />
          <span>SuiVerse</span>
        </Link>
        <Link href="/articles" className="text-sm hover:text-sky-300">
          Articles
        </Link>
        <Link href="/certificates" className="text-sm hover:text-sky-300">
          Certificates
        </Link>
        <Link href="/projects" className="text-sm hover:text-sky-300">
          Projects
        </Link>
        <Link href="/about" className="text-sm hover:text-sky-300">
          About
        </Link>
        <div className="ml-auto flex items-center gap-4">
        {session?.user || user ? (
            <>
              <Link href="/profile" className="flex items-center gap-2">
                <Image
                  src={session?.user?.image || user?.profile_url || "/default-avatar.svg"}
                  alt="Profile"
                  width={32}
                  height={32}
                  className="rounded-full border border-white/20"
                />
                <span className="hidden text-sm text-white sm:block">
                  {session?.user?.name || user?.display_name}
                </span>
              </Link>
              <button
                onClick={() => logout()}
                className="rounded bg-sky-600 px-3 py-1 text-sm font-medium transition-colors hover:bg-sky-500"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm hover:text-sky-300"
              // className="rounded bg-sky-600 px-3 py-1 text-sm font-medium transition-colors hover:bg-sky-500"
              // onClick={(e) => {
              //   e.preventDefault();
              //   signIn("twitter");
              // }}
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </motion.nav>
  );
}