"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { HeaderLogo } from "@/components/ui/LogoVariants";
import { usePathname } from "next/navigation";
import { Menu, X, BookOpen, Award, Folder, Wallet, User, Settings, Info, LogIn, LogOut, Trophy, Layers } from "lucide-react";
import { WalletConnect } from "@/components/wallet/WalletConnect";
import { useCleanAuth } from "@/src/presentation/hooks/useCleanAuth";

const navItems = [
  { href: "/articles", label: "Articles", icon: BookOpen, requireAuth: false, roles: [] },
  { href: "/certificates", label: "Certificates", icon: Award, requireAuth: false, roles: [] },
  { href: "/projects", label: "Projects", icon: Folder, requireAuth: false, roles: [] },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy, requireAuth: false, roles: [] },
  { href: "/profile", label: "Profile", icon: User, requireAuth: true, roles: [] },
  { href: "/admin", label: "Admin", icon: Settings, requireAuth: true, roles: ["admin"] },
  { href: "/about", label: "About", icon: Info, requireAuth: false, roles: [] },
];

export default function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { auth, isAuthenticated, clearAuth } = useCleanAuth();

  // Filter navigation items based on authentication and role
  const getVisibleNavItems = () => {
    return navItems.filter(item => {
      // If item requires auth but user is not authenticated, hide it
      if (item.requireAuth && !isAuthenticated) {
        return false;
      }
      
      // If item has specific role requirements, check user role
      if (item.roles.length > 0 && (!auth?.user?.role || !item.roles.includes(auth.user.role))) {
        return false;
      }
      
      return true;
    });
  };

  const visibleNavItems = getVisibleNavItems();

  useEffect(() => {
    let last = window.scrollY;
    const handler = () => {
      const curr = window.scrollY;
      setHidden(curr > last && curr > 80);
      last = curr;
    };
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);


  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isActiveLink = (href: string) => {
    if (href === "/") return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <>
      <motion.nav
        initial={false}
        animate={{ y: hidden ? -100 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed top-0 left-0 right-0 z-50 
        bg-white/90 dark:bg-slate-900/90 
        backdrop-blur-md border-b border-gray-200/50 dark:border-slate-700/50 
        shadow-sm"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            {/* Left side - Logo and Navigation */}
            <div className="flex items-center">
              {/* Logo */}
              <Link href="/" className="flex items-center group mr-8">
                <div className="transition-transform duration-200 group-hover:scale-105">
                  <HeaderLogo />
                </div>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center space-x-6">
                {visibleNavItems.map((item) => {
                  // Use dynamic profile route if it's the profile link
                  const href = item.href === "/profile" && auth?.user?.id 
                    ? `/profile/${auth.user.id}` 
                    : item.href;
                  const isActive = isActiveLink(href);
                  return (
                    <Link
                      key={item.href}
                      href={href}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10"
                          : "text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Right side - Connect Wallet Button and Mobile Menu */}
            <div className="flex items-center gap-3">
              {/* Connect Wallet Button - Only show for authenticated users */}
              {isAuthenticated && (
                <div className="scale-90">
                  <WalletConnect />
                </div>
              )}

              {/* Auth Button */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400 hidden sm:inline">
                    {auth?.user?.username}
                  </span>
                  <button
                    onClick={clearAuth}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-200"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Login</span>
                </Link>
              )}

              {/* Mobile Hamburger Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 h-full w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-l border-gray-200/50 dark:border-slate-700/50 shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-slate-700/50 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20">
                <div className="flex items-center gap-3">
                  <HeaderLogo />
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">Menu</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white/80 dark:hover:bg-slate-800 transition-all duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="p-6 space-y-2">
                {visibleNavItems.map((item, index) => {
                  // Use dynamic profile route if it's the profile link
                  const href = item.href === "/profile" && auth?.user?.id 
                    ? `/profile/${auth.user.id}` 
                    : item.href;
                  const isActive = isActiveLink(href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        href={href}
                        className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group ${
                          isActive
                            ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 font-medium border border-blue-200 dark:border-blue-500/20 shadow-sm"
                            : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 hover:shadow-sm"
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <div className={`p-2 rounded-lg ${
                          isActive 
                            ? "bg-blue-100 dark:bg-blue-500/20" 
                            : "bg-gray-100 dark:bg-slate-700 group-hover:bg-gray-200 dark:group-hover:bg-slate-600"
                        }`}>
                          <item.icon className="w-4 h-4" />
                        </div>
                        <span className="text-base font-medium">{item.label}</span>
                        {isActive && (
                          <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>


              {/* Auth Section */}
              <div className="px-6 py-4 border-t border-gray-200/50 dark:border-slate-700/50">
                {isAuthenticated ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 dark:bg-slate-800 rounded-lg">
                      <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {auth?.user?.username}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        clearAuth();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all duration-200"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-medium">Logout</span>
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-all duration-200"
                  >
                    <LogIn className="w-5 h-5" />
                    <span className="font-medium">Login</span>
                  </Link>
                )}
              </div>

              {/* Footer */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-gray-200/50 dark:border-slate-700/50">
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                    Explore the Sui ecosystem
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}