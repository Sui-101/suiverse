"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import dayjs from "dayjs";
import type { Profile } from "@/types/article";

interface FormData {
  title: string;
  link: string;
  thumbnail: string;
  pubDate: string;
  categories: string[];
  language: "KR" | "EN";
}

interface RegistrationPayload extends FormData {
  author: Profile;
  org: Profile;
  registrar: Profile;
  heart: number;
  am_i_like: boolean;
}

export default function ArticleRegistrationForm() {
  // Hooks must be called at the top, unconditionally:
  const { data: session } = useSession();
  const [form, setForm] = useState<FormData>({
    title: "",
    link: "",
    thumbnail: "",
    pubDate: dayjs().format("YYYY-MM-DDTHH:mm"),
    categories: [],
    language: "KR",
  });
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Now we can early-return for non-logged-in users
  if (!session?.user) return null;

  // Add a category tag (max 5)
  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && form.categories.length < 5 && !form.categories.includes(tag)) {
      setForm((f) => ({ ...f, categories: [...f.categories, tag] }));
    }
    setTagInput("");
  };

  const removeTag = (t: string) =>
    setForm((f) => ({ ...f, categories: f.categories.filter((x) => x !== t) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    const profile: Profile = {
      name: session.user.name ?? "",
      X: `https://x.com/${session.user.name}`,
      image: session.user.image ?? "",
    };

    const payload: RegistrationPayload = {
      ...form,
      author: profile,
      org: profile,
      registrar: profile,
      heart: 0,
      am_i_like: false,
    };

    try {
      const res = await fetch("/api/article/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(res.statusText);
      setFeedback("Your request has been submitted!");
      setForm({
        title: "",
        link: "",
        thumbnail: "",
        pubDate: dayjs().format("YYYY-MM-DDTHH:mm"),
        categories: [],
        language: "KR",
      });
    } catch (err) {
      console.error(err);
      setFeedback("Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-white p-6 rounded-lg shadow-sm"
    >
      {/* Title */}
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-sky-500"
        />
      </div>

      {/* Link */}
      <div>
        <label className="block text-sm font-medium">Link</label>
        <input
          type="url"
          required
          value={form.link}
          onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
          className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-sky-500"
        />
      </div>

      {/* Thumbnail */}
      <div>
        <label className="block text-sm font-medium">Thumbnail URL</label>
        <input
          type="url"
          value={form.thumbnail}
          onChange={(e) =>
            setForm((f) => ({ ...f, thumbnail: e.target.value }))
          }
          className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-sky-500"
        />
      </div>

      {/* Publish Date */}
      <div>
        <label className="block text-sm font-medium">Publish Date</label>
        <input
          type="datetime-local"
          required
          value={form.pubDate}
          onChange={(e) =>
            setForm((f) => ({ ...f, pubDate: e.target.value }))
          }
          className="mt-1 px-3 py-2 border rounded-md focus:ring-sky-500"
        />
      </div>

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium">
          Categories (up to 5)
        </label>
        <div className="flex flex-wrap gap-2 mt-1">
          {form.categories.map((t) => (
            <span
              key={t}
              className="flex items-center gap-1 text-xs bg-sky-100 text-sky-800 px-2 py-0.5 rounded"
            >
              {t}
              <button type="button" onClick={() => removeTag(t)}>
                ✕
              </button>
            </span>
          ))}
          {form.categories.length < 5 && (
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && (e.preventDefault(), addTag())
              }
              placeholder="Add tag"
              className="px-2 py-1 border rounded-md focus:ring-sky-500"
            />
          )}
        </div>
      </div>

      {/* Language */}
      <div>
        <label className="block text-sm font-medium">Language</label>
        <select
          value={form.language}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              language: e.target.value as FormData["language"],
            }))
          }
          className="mt-1 px-3 py-2 border rounded-md focus:ring-sky-500"
        >
          <option value="KR">Korean</option>
          <option value="EN">English</option>
        </select>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition"
      >
        {loading ? "Submitting…" : "Submit Request"}
      </button>

      {feedback && (
        <p className="mt-2 text-center text-sm text-gray-600">{feedback}</p>
      )}
    </form>
  );
}
