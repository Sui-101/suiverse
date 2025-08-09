/**
 * Immersive Hero Section
 * 
 * Full-width immersive hero with floating navigation
 */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useCurrentUser } from '@/src/presentation/providers';
import { Menu, X, Wallet, Sparkles, ArrowRight, Users, BookOpen, Rocket } from 'lucide-react';
import { IconLogo } from '@/components/ui/LogoVariants';

const navItems = [
  { href: "/articles", label: "Articles", icon: BookOpen },
  { href: "/certificates", label: "Certificates", icon: Sparkles },
  { href: "/projects", label: "Projects", icon: Rocket },
  { href: "/about", label: "About", icon: Users },
];

export function ImmersiveHeroSection() {
  const { isAuthenticated } = useCurrentUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Dynamic Ocean Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900">
        {/* Animated water effect */}
        <div className="absolute inset-0 opacity-30">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-500/30 blur-xl"
              style={{
                width: `${120 + i * 40}px`,
                height: `${120 + i * 40}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                x: [0, 100 + i * 20, -50, 0],
                y: [0, -80 - i * 15, 60, 0],
                scale: [1, 1.2, 0.8, 1],
                opacity: [0.2, 0.4, 0.1, 0.2],
              }}
              transition={{
                duration: 15 + i * 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
        
        {/* Floating particles */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-cyan-300/60 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -20, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </div>

      {/* Floating Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 p-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group">
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-lg"
            >
              <IconLogo size="md" className="text-white" />
            </motion.div>
          </Link>

          {/* Right side - Wallet and Menu */}
          <div className="flex items-center gap-4">
            {/* Connect Wallet Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-medium rounded-full shadow-lg backdrop-blur-md border border-white/20 hover:shadow-xl transition-all duration-300"
            >
              <Wallet className="w-4 h-4" />
              <span>Connect Wallet</span>
            </motion.button>

            {/* Hamburger Menu */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 shadow-lg text-white hover:bg-white/20 transition-all duration-300"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Slide-out Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 h-full w-80 bg-slate-900/95 backdrop-blur-xl border-l border-cyan-500/20 shadow-2xl"
            >
              <div className="flex items-center justify-between p-6 border-b border-cyan-500/20">
                <span className="text-xl font-bold text-cyan-300">Navigation</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-gray-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors duration-200"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="p-6 space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 text-gray-300 hover:text-white hover:bg-slate-700/50 border border-transparent hover:border-cyan-500/20"
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="text-base font-medium">{item.label}</span>
                  </Link>
                ))}
                
                {/* Mobile Connect Wallet */}
                <div className="pt-4 border-t border-cyan-500/20">
                  <button className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                    <Wallet className="w-5 h-5" />
                    Connect Wallet
                  </button>
                </div>
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-8 leading-tight">
            Dive into the
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              Sui Ocean
            </span>
          </h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-cyan-100 mb-12 max-w-4xl mx-auto leading-relaxed"
          >
            Explore the depths of Sui blockchain knowledge, earn certifications, and showcase your projects in our vibrant ecosystem.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-6 justify-center mb-16"
          >
            <Link href="/articles">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="group px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300 flex items-center justify-center gap-3"
              >
                <Sparkles className="w-5 h-5" />
                Start Learning
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>

            {!isAuthenticated && (
              <Link href="/login">
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-white/10 backdrop-blur-md text-white font-semibold rounded-full shadow-2xl border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  Join Community
                </motion.button>
              </Link>
            )}
          </motion.div>
        </motion.div>

        {/* Enhanced Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
        >
          {[
            { label: 'Active Learners', value: '10K+', icon: Users, color: 'from-pink-500 to-rose-500' },
            { label: 'Articles', value: '500+', icon: BookOpen, color: 'from-violet-500 to-purple-500' },
            { label: 'Projects', value: '100+', icon: Rocket, color: 'from-cyan-500 to-blue-500' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20 hover:bg-white/15 transition-all duration-300"
            >
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${stat.color} mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">
                {stat.value}
              </div>
              <div className="text-cyan-200 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Feature badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-16 flex flex-wrap gap-4 justify-center"
        >
          {[
            { label: 'Learn', icon: BookOpen, color: 'from-blue-500 to-cyan-500' },
            { label: 'Build', icon: Rocket, color: 'from-purple-500 to-pink-500' },
            { label: 'Earn', icon: Sparkles, color: 'from-emerald-500 to-teal-500' },
            { label: 'Connect', icon: Users, color: 'from-orange-500 to-red-500' }
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.1, y: -2 }}
              className={`flex items-center gap-3 px-6 py-3 bg-gradient-to-r ${feature.color} rounded-full shadow-lg backdrop-blur-md border border-white/20 text-white font-medium`}
            >
              <feature.icon className="w-5 h-5" />
              <span>{feature.label}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1 h-3 bg-white/60 rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}