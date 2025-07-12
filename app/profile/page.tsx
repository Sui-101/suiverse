"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  User as UserIcon,
  Mail,
  Calendar,
  Twitter,
  Settings,
  Heart,
  Star,
  Award,
  Shield,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { logout } from "@/lib/logout";
import { useAuth } from "@/hooks/useAuth";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const { auth } = useAuth();
  const localUser = auth.user
  const [mounted, setMounted] = useState(false);

  // Only render on client
  useEffect(() => { setMounted(true) }, []);
  if (!mounted) return null;

  // Loading
  if (status === "loading") return <LoadingScreen />;

  // Not signed in
  if (!session?.user && !localUser) return <SignInPrompt />;

  // Merge data
  const user = {
    image:   session?.user.image   ?? localUser?.profile_url,
    name:    session?.user.name    ?? localUser?.display_name,
    email:   session?.user.email   ?? "",
    handle:  localUser?.username,
    role:    localUser?.role_name,
    twitter: localUser?.twitter_id,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1931] to-[#0f2c56] text-white font-inter">
      <Navbar user={user} session={!!session}/>
      <HeroBackground />
      <main className="relative -mt-24 px-4 pb-12 max-w-4xl mx-auto">
        <ProfileCard user={user} />
        <StatsGrid />
        <RecentActivity />
      </main>
    </div>
  );
}

/** Sticky navbar with branding & login/logout */
function Navbar({ user, session }: { user: any; session: boolean }) {
  return (
    <nav className="sticky top-0 z-50 backdrop-blur-sm bg-white/10 py-3">
      <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
        <a href="/" className="text-2xl font-bold text-white">SuiVerse</a>
        <div className="space-x-4">
          {session
            ? <Button variant="ghost" onClick={logout}>
                <LogOut className="inline-block w-5 h-5 mr-1" /> Sign Out
              </Button>
            : <Button onClick={() => signIn("twitter")} className="bg-cyan-500 hover:bg-cyan-600">
                <Twitter className="inline-block w-5 h-5 mr-1" /> Login
              </Button>
          }
        </div>
      </div>
    </nav>
  );
}

/** Subtle animated wave + gradient overlay */
function HeroBackground() {
  return (
    <div className="relative h-64 md:h-96 overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-[url('/ocean.jpg')] bg-cover bg-center"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 8, ease: "easeOut", repeat: Infinity, repeatType: "reverse" }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1931] to-transparent" />
    </div>
  );
}

/** Centered glassmorphic profile card */
function ProfileCard({ user }: { user: any }) {
  return (
    <motion.div
      className="relative bg-white/10 backdrop-blur-xl rounded-2xl p-8 shadow-2xl overflow-visible"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        {/* Avatar */}
        <motion.div
          className="relative -mt-20 md:-mt-12"
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 p-1 animate-pulse" />
          <Image
            src={user.image || "/default-avatar.svg"}
            width={128}
            height={128}
            alt="Avatar"
            className="rounded-full border-4 border-white shadow-lg object-cover"
          />
          <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 shadow">
            <Heart className="w-5 h-5 text-red-400" />
          </div>
        </motion.div>

        {/* Info */}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl font-bold mb-1">{user.name}</h1>
          {user.handle && <p className="text-cyan-300 mb-2">@{user.handle}</p>}
          {user.role && (
            <span className="inline-flex items-center gap-1 bg-cyan-600/20 text-cyan-100 px-3 py-1 rounded-full text-sm mb-4">
              <Award className="w-4 h-4" /> {user.role}
            </span>
          )}
          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-200">
            {user.email && (
              <div className="flex items-center gap-1">
                <Mail className="w-4 h-4" /> {user.email}
              </div>
            )}
            {user.twitter && (
              <div className="flex items-center gap-1">
                <Twitter className="w-4 h-4" /> @{user.twitter}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" /> Joined 2024
            </div>
          </div>
        </div>

        {/* Edit */}
        <Button
          variant="outline"
          className="mt-4 md:mt-0 px-4 py-2"
        >
          <Settings className="w-5 h-5 mr-1" /> Edit
        </Button>
      </div>
    </motion.div>
  );
}

/** Stats as icon + number + label in a responsive grid */
function StatsGrid() {
  const stats = [
    { icon: <UserIcon />,    label: "Projects",      value: 24 },
    { icon: <Star />,        label: "Contributions", value: 156 },
    { icon: <Shield />,      label: "Followers",     value: 89 },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
      {stats.map(({ icon, label, value }) => (
        <motion.div
          key={label}
          className="flex items-center gap-4 bg-white/10 p-4 rounded-xl shadow-md hover:shadow-lg transition"
          whileHover={{ scale: 1.03 }}
        >
          <div className="p-2 bg-cyan-500/20 rounded-full">{icon}</div>
          <div>
            <div className="text-2xl font-semibold">{value}</div>
            <div className="text-sm text-gray-300">{label}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/** Recent activity list with colored dots */
function RecentActivity() {
  const activities = [
    { text: "Updated profile info", ago: "2h ago", color: "bg-green-400" },
    { text: "Joined new project",   ago: "1d ago", color: "bg-cyan-400" },
    { text: "Completed cert.",      ago: "3d ago", color: "bg-purple-400" },
  ];
  return (
    <section className="mt-8">
      <h2 className="flex items-center text-xl font-semibold mb-4">
        <Star className="w-6 h-6 text-yellow-400 mr-2" /> Recent Activity
      </h2>
      <ul className="space-y-3">
        {activities.map(({ text, ago, color }) => (
          <motion.li
            key={text}
            className="flex items-center bg-white/10 p-3 rounded-lg shadow-sm hover:shadow-md transition"
            whileHover={{ x: 5 }}
          >
            <div className={`${color} w-2 h-2 rounded-full mr-3`} />
            <span className="flex-1">{text}</span>
            <time className="text-xs text-gray-400">{ago}</time>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/** While auth resolves */
function LoadingScreen() {
  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-b from-[#0a1931] to-[#0f2c56]">
      <div className="text-center text-white">
        <div className="w-16 h-16 border-4 border-cyan-600 border-t-white rounded-full animate-spin mx-auto" />
        <p className="mt-4">Loading your profile…</p>
      </div>
    </div>
  );
}

/** Prompt when not signed in */
function SignInPrompt() {
  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-b from-[#0a1931] to-[#0f2c56] p-4">
      <Card className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg p-8">
        <UserIcon className="w-12 h-12 text-white mx-auto mb-4" />
        <h1 className="text-2xl text-center font-bold text-white mb-2">Welcome Back</h1>
        <p className="text-center text-gray-300 mb-6">Sign in to continue</p>
        <Button
          onClick={() => signIn("twitter")}
          className="w-full bg-cyan-500 hover:bg-cyan-600"
        >
          <Twitter className="mr-2" /> Continue with X
        </Button>
      </Card>
    </div>
  );
}
