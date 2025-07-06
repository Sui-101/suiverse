"use client";

import { useEffect, useState } from "react";
import { clientRequest } from "@/lib/clientApi";

import type { Article } from "@/types/article";

interface Req extends Article {}

export default function RegistrationRequestList() {
  const [items, setItems] = useState<Req[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch draft articles
  useEffect(() => {
    async function load() {
      const { items: data } = await clientRequest<{ items: Req[] }>(
        `/api/article/list/status?idx=1&size=50&status=1`
      );
      setItems(Array.isArray(data) ? data : []);
      setLoading(false);
    }
    load();
  }, []);

  const updateState = async (id: number, newState: "PUBLIC" | "PRIVATE") => {
    await clientRequest(`/api/article/state?id=${id}&state=${newState}`, {
      method: "PUT",
    });
    setItems(prev => prev.filter(item => item.id !== id));
  };

  if (loading) return <p>Loading drafts…</p>;
  if (items.length === 0) return <p>No drafts found.</p>;

  return (
    <div className="space-y-4">
      {items.map((r) => (

        <div
          key={r.id}
          className="p-4 bg-white rounded-lg shadow flex items-start justify-between"
        >
          <div>
            <a
              href={r.link}
              target="_blank"
              className="font-medium text-sky-600 hover:underline"
            >
              {r.title}
            </a>
            <p className="text-sm text-gray-500">
              by {r.author.name} • {new Date(r.pubDate ?? '').toLocaleString()}
            </p>
            <p className="mt-2 text-xs uppercase text-gray-400">
              State: {r.state}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              disabled={r.state !== "DRAFT"}
              onClick={() => updateState(r.id, "PUBLIC")}
              className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
            >
              Publish
            </button>
            <button
              disabled={r.state !== "DRAFT"}
              onClick={() => updateState(r.id, "PRIVATE")}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
);
}
