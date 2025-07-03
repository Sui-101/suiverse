"use client";

import { useEffect, useState } from "react";
import { BACKEND_BASE_URL } from "@/lib/config";

interface Req {
  id: number;
  title: string;
  link: string;
  author: { name: string; X: string; image: string };
  createdAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export default function RegistrationRequestList() {
  const [items, setItems] = useState<Req[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch pending requests
  useEffect(() => {
    async function load() {
      const res = await fetch(`${BACKEND_BASE_URL}/api/article/registration?idx=1&size=50`);
      const { items: data } = await res.json();
      setItems(Array.isArray(data) ? data : []);
      setLoading(false);
    }
    load();
  }, []);

  const updateStatus = async (id: number, newStatus: "APPROVED" | "REJECTED") => {
    await fetch(`${BACKEND_BASE_URL}/api/article/registration/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );
  };

  if (loading) return <p>Loading requests…</p>;
  if (items.length === 0) return <p>No pending requests.</p>;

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
              by {r.author.name} • {new Date(r.createdAt).toLocaleString()}
            </p>
            <p className="mt-2 text-xs uppercase text-gray-400">
              Status: {r.status}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              disabled={r.status !== "PENDING"}
              onClick={() => updateStatus(r.id, "APPROVED")}
              className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
            >
              Approve
            </button>
            <button
              disabled={r.status !== "PENDING"}
              onClick={() => updateStatus(r.id, "REJECTED")}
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
