"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { contributorsApi } from "@/src/infrastructure/api";
import { DtoContributorResponse } from "@/src/infrastructure/api/generated/models";

export default function AboutPage() {
  const [members, setMembers] = useState<DtoContributorResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contributorsApi.v1ContributorsGet({ page: 1, size: 50 })
      .then(response => setMembers(response.data?.data || []))
      .catch(error => {
        console.error('Failed to load members:', error);
        setMembers([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main
    className="flex flex-col items-center w-full min-h-screen bg-transparent"
    >
      <section className="w-full max-w-4xl p-10 mt-6 border shadow-2xl bg-gradient-to-br from-white via-sky-100 to-sky-200 rounded-3xl border-sky-200 text-gray-800">
        <h1 className="mb-3 text-4xl font-extrabold text-gray-900">About SuiVerse</h1>
        <p className="text-lg text-gray-700 mb-7">
          SuiVerse is an open knowledge and learning platform for the Sui blockchain.<br />
          Built by passionate contributors for both beginners and experts.
        </p>
        <h2 className="mb-6 text-2xl font-bold text-sky-800 mt-7">Contributors</h2>
        {loading ? (
          <div className="flex justify-center py-12 text-lg text-gray-400">Loading...</div>
        ) : (
          <ul
            className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
          >
            {members.map(member => (
              <li
                key={member.id}
                className="
                  flex flex-col items-center
                  bg-white/80 rounded-2xl p-6 shadow-lg border border-sky-200
                  transition hover:scale-[1.033] hover:bg-white/90
                  h-full
                "
              >
                <img
                  src={member.user?.avatar_url || '/images/default-avatar.png'}
                  alt={member.user?.username || 'Contributor'}
                  className="object-cover w-20 h-20 mb-2 border-4 rounded-full shadow-md border-sky-400 bg-white/80"
                  draggable={false}
                />
                <a
                  href={member.twitter_handle ? `https://twitter.com/${member.twitter_handle}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-1 text-lg font-bold text-sky-800 underline transition underline-offset-2 hover:text-sky-600"
                >
                  {member.user?.username || 'Anonymous'}
                </a>
                <div className="mb-1 text-base font-semibold text-sky-400">Contributor</div>
                <div className="mb-2 text-gray-300 text-center min-h-[1.5em]">{member.bio || ''}</div>
                <a
                  href={member.twitter_handle ? `https://twitter.com/${member.twitter_handle}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto"
                >
                  <Button
                    variant="outline"
                    className="px-4 py-1.5 mt-2 text-base font-semibold border-sky-400 text-sky-300 hover:bg-sky-600/20 hover:text-white"
                  >
                    View Profile
                  </Button>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
