"use client";

import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useSession } from "next-auth/react";
import dayjs from "dayjs";
import type { Profile } from "@/types/article";
import {BACKEND_BASE_URL} from "@/lib/config";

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

export interface ArticleRegistrationModalProps {
  open: boolean;
  setOpen: (v: boolean) => void;
}

export default function ArticleRegistrationModal({ open, setOpen }: ArticleRegistrationModalProps) {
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

  const resetState = () => {
    setForm({
      title: "",
      link: "",
      thumbnail: "",
      pubDate: dayjs().format("YYYY-MM-DDTHH:mm"),
      categories: [],
      language: "KR",
    });
    setTagInput("");
    setLoading(false);
    setFeedback(null);
  };

  const closeModal = () => {
    setOpen(false);
    resetState();
  };

  if (!session?.user) return null;

  // Tag helpers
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
      const res = await fetch(`${BACKEND_BASE_URL}/api/article/registration`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(res.statusText);
      setFeedback("Your request has been submitted!");
      resetState();
    } catch (err) {
      console.error(err);
      setFeedback("Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={closeModal}>
        {/* Backdrop */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white px-8 py-10 text-left align-middle shadow-2xl transition-all">
                {/* Close Button */}
                <button
                  type="button"
                  className="absolute right-4 top-4 rounded-full p-2 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  onClick={closeModal}
                >
                  <XMarkIcon className="h-5 w-5 text-gray-500" />
                </button>

                <Dialog.Title as="h3" className="text-2xl font-bold text-gray-900">
                  Suggest an Article
                </Dialog.Title>
                <p className="mt-1 text-sm text-gray-500">
                  Fill in the details below to submit your suggestion. Our team will review
                  it shortly.
                </p>

                {/* Form */}
                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                  {/* Title */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="text-sm font-medium text-gray-700">Title</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
                      placeholder="e.g. Understanding Move Programming on Sui"
                    />
                  </div>

                  {/* Link */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="text-sm font-medium text-gray-700">Link</label>
                    <input
                      type="url"
                      required
                      value={form.link}
                      onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
                      placeholder="https://example.com/article"
                    />
                  </div>

                  {/* Thumbnail */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="text-sm font-medium text-gray-700">Thumbnail URL</label>
                    <input
                      type="url"
                      value={form.thumbnail}
                      onChange={(e) => setForm((f) => ({ ...f, thumbnail: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
                      placeholder="https://example.com/image.png"
                    />
                  </div>

                  {/* Publish Date */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="text-sm font-medium text-gray-700">Publish Date</label>
                    <input
                      type="datetime-local"
                      required
                      value={form.pubDate}
                      onChange={(e) => setForm((f) => ({ ...f, pubDate: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  {/* Categories */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="text-sm font-medium text-gray-700">
                      Categories (up to 5)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {form.categories.map((t) => (
                        <span
                          key={t}
                          className="flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs text-sky-800"
                        >
                          {t}
                          <button
                            type="button"
                            onClick={() => removeTag(t)}
                            className="focus:outline-none"
                          >
                            <XMarkIcon className="h-4 w-4" />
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
                          className="rounded-md border border-gray-300 px-2 py-1 text-xs focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
                        />
                      )}
                    </div>
                  </div>

                  {/* Language */}
                  <div className="grid grid-cols-1 gap-2">
                    <label className="text-sm font-medium text-gray-700">Language</label>
                    <select
                      value={form.language}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, language: e.target.value as FormData["language"] }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="KR">Korean</option>
                      <option value="EN">English</option>
                    </select>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-500 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
                  >
                    {loading && (
                      <svg
                        className="h-4 w-4 animate-spin"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-7 8z"
                        ></path>
                      </svg>
                    )}
                    {loading ? "Submitting…" : "Submit Request"}
                  </button>

                  {feedback && (
                    <p className="text-center text-sm text-gray-600">{feedback}</p>
                  )}
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
