"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  User as UserIcon,
  Mail,
  Calendar,
  Twitter as TwitterIcon,
  Settings,
  Heart,
  Star,
  Award,
  Shield,
  LogOut,
  MapPin,
  Link as LinkIcon,
  MoreHorizontal,
  Edit3,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, useAuthStatus } from "@/hooks/useAuth";

// Stat card component
const StatCard = ({ icon: Icon, label, value, color = "blue" }: {
  icon: any;
  label: string;
  value: string | number;
  color?: string;
}) => {
  const colorClasses = {
    blue: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
    purple: "from-purple-500/20 to-pink-500/20 border-purple-500/30",
    green: "from-green-500/20 to-emerald-500/20 border-green-500/30",
    amber: "from-amber-500/20 to-orange-500/20 border-amber-500/30",
  };

  return (
    <motion.div
      className={`bg-gradient-to-br ${colorClasses[color]} backdrop-blur-sm border rounded-xl p-4 hover:scale-105 transition-transform cursor-pointer`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white/10 rounded-lg">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-gray-300">{label}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Quick action button component
const QuickAction = ({ icon: Icon, label, onClick, variant = "default" }: {
  icon: any;
  label: string;
  onClick: () => void;
  variant?: "default" | "danger";
}) => (
  <motion.button
    onClick={onClick}
    className={`flex items-center gap-3 w-full p-3 rounded-xl transition-colors ${
      variant === "danger" 
        ? "hover:bg-red-500/10 text-red-400" 
        : "hover:bg-white/10 text-gray-300"
    }`}
    whileHover={{ x: 4 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className="p-2 bg-white/5 rounded-lg">
      <Icon className="w-4 h-4" />
    </div>
    <span className="font-medium">{label}</span>
  </motion.button>
);

export default function ProfilePage() {
  const { auth, clearAuth } = useAuth();
  const { isAuthenticated, isLoading } = useAuthStatus();
  const user = auth?.user;
  const router = useRouter();
  const hasRunRef = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Handle authentication
  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    if (!isLoading && !isAuthenticated) {
      router.replace("/api/auth/signin/twitter?callbackUrl=/profile");
    }
  }, [isAuthenticated, isLoading, router]);

  // Client-side mount guard
  useEffect(() => { 
    setMounted(true); 
  }, []);

  // Copy profile URL to clipboard
  const handleCopyProfile = async () => {
    if (!user?.username) return;
    
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/profile/${user.username}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy profile URL:", error);
    }
  };

  // Handle logout
  const handleLogout = () => {
    clearAuth();
    router.push("/");
  };

  if (!mounted) return null;
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a1931] to-[#0f2c56] flex items-center justify-center">
        <motion.div
          className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }
  if (!isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1931] to-[#0f2c56] text-white">
      <main className="relative px-4 py-8 max-w-6xl mx-auto">
        
        {/* Header Section */}
        <motion.div
          className="relative bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 mb-8 shadow-2xl border border-white/10"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-3xl" />
          <div className="absolute top-4 right-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push("/settings")}
              className="text-gray-300 hover:text-white hover:bg-white/10"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>

          <div className="relative flex flex-col lg:flex-row items-center gap-8">
            {/* Avatar Section */}
            <motion.div 
              className="relative group"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-pulse opacity-75 group-hover:opacity-100 transition-opacity" />
              <div className="relative w-32 h-32 bg-gray-800 rounded-full p-1">
                <Image
                  src={user.profile_url || "/default-avatar.svg"}
                  width={120}
                  height={120}
                  alt={user.display_name || "Profile"}
                  className="w-full h-full rounded-full object-cover border-2 border-white/20"
                  unoptimized
                />
              </div>
              
              {/* Status Badge */}
              <motion.div 
                className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-2 border-2 border-white shadow-lg"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
              >
                <Shield className="w-3 h-3 text-white" />
              </motion.div>
            </motion.div>

            {/* User Info */}
            <div className="flex-1 text-center lg:text-left space-y-4">
              <div>
                <motion.h1 
                  className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {user.display_name}
                </motion.h1>
                
                {user.username && (
                  <motion.p 
                    className="text-cyan-300 text-lg mt-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    @{user.username}
                  </motion.p>
                )}
              </div>

              {/* Role Badge */}
              {user.role_name && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <span className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-200 px-4 py-2 rounded-full text-sm font-medium border border-purple-500/30">
                    <Award className="w-4 h-4" />
                    {user.role_name}
                  </span>
                </motion.div>
              )}

              {/* User Details */}
              <motion.div 
                className="flex flex-wrap gap-4 text-gray-300 text-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>Member since 2024</span>
                </div>
                {user.twitter_id && (
                  <div className="flex items-center gap-2">
                    <TwitterIcon className="w-4 h-4" />
                    <span>@{user.twitter_id}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>SuiVerse</span>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div 
                className="flex flex-wrap gap-3 pt-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Button
                  onClick={handleCopyProfile}
                  variant="outline"
                  className="bg-white/10 border-white/20 hover:bg-white/20 text-white"
                >
                  {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copied ? "Copied!" : "Share Profile"}
                </Button>
                
                <Button
                  onClick={() => router.push("/articles/create")}
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border-0"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Write Article
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div 
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <StatCard icon={Star} label="Articles" value="12" color="blue" />
          <StatCard icon={Heart} label="Likes" value="324" color="purple" />
          <StatCard icon={UserIcon} label="Followers" value="89" color="green" />
          <StatCard icon={Award} label="Achievements" value="5" color="amber" />
        </motion.div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Recent Activity */}
          <motion.div 
            className="lg:col-span-2 bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-cyan-400" />
              Recent Activity
            </h2>
            
            <div className="space-y-4">
              {[1, 2, 3].map((item, index) => (
                <motion.div
                  key={item}
                  className="flex items-center gap-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ x: 4 }}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                    <Edit3 className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Published "Getting Started with SuiVerse"</p>
                    <p className="text-sm text-gray-400">2 hours ago</p>
                  </div>
                  <div className="text-cyan-400">
                    <Heart className="w-4 h-4" />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div 
            className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-cyan-400" />
              Quick Actions
            </h2>
            
            <div className="space-y-2">
              <QuickAction
                icon={Edit3}
                label="Write New Article"
                onClick={() => router.push("/articles/create")}
              />
              <QuickAction
                icon={UserIcon}
                label="Edit Profile"
                onClick={() => router.push("/settings")}
              />
              <QuickAction
                icon={Star}
                label="Manage Articles"
                onClick={() => router.push("/articles")}
              />
              <QuickAction
                icon={Heart}
                label="Liked Articles"
                onClick={() => router.push("/articles/liked")}
              />
              <QuickAction
                icon={Settings}
                label="Account Settings"
                onClick={() => router.push("/settings")}
              />
              <QuickAction
                icon={LogOut}
                label="Sign Out"
                onClick={handleLogout}
                variant="danger"
              />
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}