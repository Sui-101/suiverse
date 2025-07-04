"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useSession } from "next-auth/react";
import FeaturedArticleBanner from "./FeaturedArticleBanner";
import ArticleList from "./ArticleList";
import ArticleRegistrationForm from "./ArticleRegistrationForm";
import RegistrationRequestList from "./RegistrationRequestList";
import type { Article } from "@/types/article";
import {
  Plus,
  Shield,
  BookOpen,
  Users,
  Eye,
  Heart,
  TrendingUp,
  Search,
  Waves,
} from "lucide-react";

/* ------------------------------------------------------------------
 * ArticleDashboard – SuiVerse knowledge hub
 * ------------------------------------------------------------------
 * • Admin e‑mails read from env (NEXT_PUBLIC_ADMIN_EMAILS)
 * • Search + filter UI
 * • Constant‑height (500 px) results panel
 * • “Suggest Article” modal rendered via **portal** to <body>, guaranteeing
 *   full‑viewport coverage, avoiding clipping by parent containers.
 * ------------------------------------------------------------------*/

interface Props {
  articles: Article[];
}

/* ------------------ helper: portal wrapper ------------------ */
function SuggestModalPortal({
  open,
  onOpenChange,
  session,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  session: any;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || typeof window === "undefined") return null;
  return createPortal(
    <ArticleRegistrationForm open={open} onOpenChange={onOpenChange} session={session} />,
    document.body
  );
}

export default function ArticleDashboard({ articles }: Props) {
  const { data: session } = useSession();


  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    const admins = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim());
    if (session?.user?.email) setIsAdmin(admins.includes(session.user.email));
  }, [session]);


  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggest, setShowSuggest] = useState(false);

  const filteredArticles = useMemo(() => {
    console.log(articles)
    if (!searchQuery) return articles;
    const q = searchQuery.toLowerCase();
    return articles.filter((a) =>
      [a.title, a.author?.name]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(q))
    );
  }, [articles, searchQuery]);


  const totalLikes = articles.reduce((s, a) => s + (a.heart || 0), 0);
  const totalViews = articles.reduce((s, a) => s + (a.views || 0), 0);
  const uniqueAuthors = new Set(articles.map((a) => a.author?.name)).size;


  return (
    <>

      {articles.length > 0 && <FeaturedArticleBanner article={articles[0]} />}


      <div className="relative -mt-20 z-10 mb-12">
        <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
          <div className="bg-white/20 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/30 p-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 pointer-events-none select-none">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-cyan-500/20 to-teal-500/20" />
              <Waves className="absolute top-4 right-4 w-32 h-32 text-cyan-300/30 rotate-12" />
              <Waves className="absolute bottom-2 left-6 w-24 h-24 text-blue-300/20 -rotate-45" />
            </div>
            <div className="relative z-10">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-1">SuiVerse Analytics</h3>
                <p className="text-blue-100 text-sm">Dive into the knowledge currents</p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: BookOpen, label: "Articles", value: articles.length, cls: "blue" },
                  {
                    icon: Eye,
                    label: "Views",
                    value: totalViews > 999 ? `${(totalViews / 1000).toFixed(1)}K` : totalViews,
                    cls: "cyan",
                  },
                  {
                    icon: Heart,
                    label: "Likes",
                    value: totalLikes > 999 ? `${(totalLikes / 1000).toFixed(1)}K` : totalLikes,
                    cls: "teal",
                  },
                  { icon: Users, label: "Authors", value: uniqueAuthors, cls: "indigo" },
                ].map(({ icon: Icon, label, value, cls }) => (
                  <div className="text-center" key={label}>
                    <div className={`mx-auto w-12 h-12 bg-${cls}-500/30 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-white">{value}</p>
                    <p className={`text-sm text-${cls}-100`}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>


      <section className="py-16">
        <div className="mx-auto w-full max-w-screen-2xl">
          <div className="bg-white/15 backdrop-blur-3xl rounded-3xl shadow-2xl mx-4 sm:mx-6 lg:px-8 border border-white/20 overflow-hidden relative">
            <div className="absolute inset-0 opacity-5 pointer-events-none select-none">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-600" />
            </div>

            <div className="px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-16 relative z-10">
              {/* contribute & admin */}
              <div className="flex flex-col lg:flex-row gap-12">
                {/* contribute */}
                <div className="w-full lg:w-1/2">
                  <h2 className="text-2xl font-bold text-white flex items-center mb-2">
                    <Plus className="w-6 h-6 text-cyan-300 mr-3" />
                    Contribute to SuiVerse
                  </h2>
                  <p className="text-blue-100 mb-4">Share tutorials, audits, dev‑logs, and deep dives.</p>

                  <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                    <button
                      onClick={() => setShowSuggest((v) => !v)}
                      className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-cyan-500/80 to-blue-600/80 hover:from-cyan-400 hover:to-blue-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      {showSuggest ? "Hide Suggestion Form" : "Suggest an Article"}
                    </button>
                  </div>
                </div>

                {/* admin */}
                {isAdmin && (
                  <div className="w-full lg:w-1/2">
                    <h2 className="text-2xl font-bold text-white flex items-center mb-2">
                      <Shield className="w-6 h-6 text-amber-300 mr-3" />
                      Admin Review
                    </h2>
                    <p className="text-blue-100 mb-4">Approve or decline pending submissions.</p>
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                      <RegistrationRequestList />
                    </div>
                  </div>
                )}
              </div>

              {/* library */}
              <section className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-bold text-white flex items-center">
                      <Waves className="w-8 h-8 text-cyan-300 mr-3" />
                      SuiVerse Library
                    </h2>
                    <p className="text-blue-100 mt-1">
                      {filteredArticles.length} article{filteredArticles.length !== 1 && "s"} in our knowledge ocean
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-300" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search…"
                        className="pl-10 pr-4 py-2 bg-white/15 backdrop-blur-sm border border-white/30 hover:border-cyan-300/50 focus:border-cyan-400 rounded-xl text-sm text-white placeholder-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 w-64"
                      />
                    </div>
                    <button className="flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-all backdrop-blur-sm border border-white/30 hover:border-cyan-300/50">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Metrics
                    </button>
                  </div>
                </div>

                {/* results panel – ensure constant height / full width */}
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden min-h-[500px] w-full">
                  <div className="p-6">
                    {filteredArticles.length ? (
                      <ArticleList articles={filteredArticles} />
                    ) : (
                      // keep panel full‑width using flex
                      <div className="flex flex-col items-center justify-center min-h-[500px] w-full text-center">
                        <Search className="w-16 h-16 text-cyan-300/50 mb-4" />
                        <h3 className="text-2xl font-semibold text-white mb-2">Nothing surfaced</h3>
                        <p className="text-blue-200 max-w-md mx-auto mb-6">
                          {searchQuery
                            ? `No articles match “${searchQuery}”. Try different keywords or clear the search to see all content.`
                            : "This part of the ocean is uncharted. Be the first to contribute!"}
                        </p>
                        {searchQuery && (
                          <button
                            onClick={() => setSearchQuery("")}
                            className="px-6 py-2 bg-cyan-500/30 hover:bg-cyan-500/50 text-white rounded-xl backdrop-blur-sm border border-cyan-400/30"
                          >
                            Clear Search
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </section>
      <SuggestModalPortal
        open={showSuggest}
        onOpenChange={setShowSuggest}
        session={session}
      />

    </>
  );
}
