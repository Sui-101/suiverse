'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import ArticleList from './ArticleList';
import ArticleRegistrationForm from './ArticleRegistrationForm';
import RegistrationRequestList from './RegistrationRequestList';
import type { Article } from '@/types/article';

interface Props {
  articles: Article[];
}

export default function ArticleDashboard({ articles }: Props) {
  const { data: session } = useSession();
  const [isAdmin, setIsAdmin] = useState(false);
  const [showSuggest, setShowSuggest] = useState(false);

  useEffect(() => {
    const admins = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '').split(',');
    if (session?.user?.email) {
      setIsAdmin(admins.includes(session.user.email));
    }
  }, [session]);

  return (
    <div className="bg-white py-16">
      <div className="max-w-6xl mx-auto px-6 space-y-12">
        {/* Suggest/Admin Panel */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-8">
          {!isAdmin && session?.user && (
            <div className="w-full lg:w-1/2">
              <button
                onClick={() => setShowSuggest((v) => !v)}
                className="mb-4 bg-sky-600 hover:bg-sky-700 text-white px-5 py-2 rounded-full shadow-md transition"
              >
                {showSuggest ? 'Hide Form' : 'Suggest Article'}
              </button>
              <ArticleRegistrationForm open={showSuggest} setOpen={setShowSuggest} />
            </div>
          )}

          {isAdmin && (
            <div className="w-full lg:w-1/2">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Pending Requests
              </h2>
              <RegistrationRequestList />
            </div>
          )}
        </div>

        {/* All Articles */}
        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            All Articles
          </h2>
          <ArticleList articles={articles} />
        </section>
      </div>
    </div>
  );
}
