import { useState, useCallback, useEffect, KeyboardEvent } from "react";
import { X, Loader2, Check, AlertCircle, Calendar, Tag, Globe, ExternalLink } from "lucide-react";
import { BACKEND_BASE_URL } from "@/lib/config";

const formatDate = () => {
  const now = new Date();
  return now.toISOString().slice(0, 10); // "2006-01-02"
};

// Types
interface Profile {
  name: string;
  X: string;
  image: string;
}

interface FormData {
  title: string;
  link: string;
  thumbnail: string;
  pubDate: string;
  categories: string[];
  language: "KR" | "EN";
}

interface FormErrors {
  title?: string;
  link?: string;
  thumbnail?: string;
  pubDate?: string;
}

interface RegistrationPayload extends FormData {
  author: Profile;
  org: Profile;
  registrar: Profile;
  heart: number;
  am_i_like: boolean;
}

interface ArticleRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: { user: { name: string; email?: string; image?: string | null } } | null;
}

export default function ArticleRegistrationModal({
  open,
  onOpenChange,
  session,
}: ArticleRegistrationModalProps) {
  // State management
  const [form, setForm] = useState<FormData>(() => ({
    title: "",
    link: "",
    thumbnail: "",
    pubDate: formatDate(),
    categories: [],
    language: "KR",
  }));

  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | null>(null);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  // Reset form
  const reset = useCallback(() => {
    setForm({
      title: "",
      link: "",
      thumbnail: "",
      pubDate: formatDate(),
      categories: [],
      language: "KR",
    });
    setTagInput("");
    setErrors({});
    setFeedback(null);
    setFeedbackType(null);
    setShowSuccessOverlay(false);
    setSubmitting(false);
    setIsClosing(false);
  }, []);

  // Close modal with animation
  const close = () => {
    setIsClosing(true);
    setTimeout(() => {
      onOpenChange(false);
      reset();
    }, 300);
  };

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        close();
      }
    };
    window.addEventListener("keydown", handleEsc as any);
    return () => window.removeEventListener("keydown", handleEsc as any);
  }, [open]);

  // Tag management
  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && form.categories.length < 5 && !form.categories.includes(tag)) {
      setForm((f) => ({ ...f, categories: [...f.categories, tag] }));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) =>
    setForm((f) => ({
      ...f,
      categories: f.categories.filter((t) => t !== tag),
    }));

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      addTag();
    }
  };

  // Form validation
  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!form.title.trim()) next.title = "Title is required";
    if (!form.link.trim()) next.link = "Link is required";
    else if (!/^https?:\/\/.+/.test(form.link)) next.link = "Enter a valid URL";

    if (form.thumbnail && !/^https?:\/\/.+/.test(form.thumbnail))
      next.thumbnail = "Enter a valid URL";

    if (!form.pubDate) next.pubDate = "Publish date is required";

    return next;
  };

  // Submit handler
  const handleSubmit = async (e: React.MouseEvent) => {
    e.preventDefault();

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length) return;

    setSubmitting(true);
    setFeedback(null);
    setFeedbackType(null);

    // Prepare profile data from session
    const profile: Profile = {
      name: session?.user?.name ?? "",
      X: `https://x.com/${session?.user?.name ?? ""}`,
      image: session?.user?.image ?? "",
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
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // In production, use actual API call:
      const res = await fetch(`${BACKEND_BASE_URL}/api/article`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(res.statusText);

      setFeedback("Thank you! Your suggestion has been received and will be reviewed shortly.");
      setFeedbackType("success");
      setShowSuccessOverlay(true);
      
      // Auto-close after success
      setTimeout(close, 2500);
    } catch (err) {
      console.error(err);
      setFeedback("Something went wrong. Please try again later.");
      setFeedbackType("error");
    } finally {
      setSubmitting(false);
    }
  };

  // Don't render if no session or not open
  if (!session?.user || !open) return null;

  return (
    <div className="fixed inset-0 z-[999] overflow-y-auto">
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isClosing ? "opacity-0" : "opacity-100"
        }`}
        onClick={close}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 transform transition-all duration-300 ${
            isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Success Overlay */}
          {showSuccessOverlay && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/95 rounded-3xl">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 animate-scale-in">
                <Check className="h-10 w-10 text-green-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900 animate-fade-in">
                Success!
              </h3>
              <p className="mt-1 text-sm text-gray-600 text-center px-6 animate-fade-in-delay">
                Your article has been submitted for review.
              </p>
            </div>
          )}

          {/* Header */}
          <div className="flex items-start justify-between gap-4 p-8 pb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Suggest an Article
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Share interesting articles with our community.
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close dialog"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <div className="space-y-6 px-8 pb-8">
            {/* Title */}
            <div className="space-y-2">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                Article Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Understanding Move Programming on Sui"
                value={form.title}
                onChange={(e) => {
                  setForm((f) => ({ ...f, title: e.target.value }));
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.title ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
                }`}
              />
              {errors.title && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.title}
                </p>
              )}
            </div>

            {/* Link */}
            <div className="space-y-2">
              <label htmlFor="link" className="block text-sm font-medium text-gray-700">
                Article URL <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <ExternalLink className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="link"
                  type="url"
                  placeholder="https://example.com/article"
                  value={form.link}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, link: e.target.value }));
                    if (errors.link) setErrors((prev) => ({ ...prev, link: undefined }));
                  }}
                  className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    errors.link ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
                  }`}
                />
              </div>
              {errors.link && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.link}
                </p>
              )}
            </div>

            {/* Thumbnail */}
            <div className="space-y-2">
              <label htmlFor="thumbnail" className="block text-sm font-medium text-gray-700">
                Thumbnail URL <span className="text-gray-500">(optional)</span>
              </label>
              <input
                id="thumbnail"
                type="url"
                placeholder="https://example.com/image.png"
                value={form.thumbnail}
                onChange={(e) => {
                  setForm((f) => ({ ...f, thumbnail: e.target.value }));
                  if (errors.thumbnail)
                    setErrors((prev) => ({ ...prev, thumbnail: undefined }));
                }}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                  errors.thumbnail ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
                }`}
              />
              {errors.thumbnail && (
                <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                  <AlertCircle className="h-3 w-3" />
                  {errors.thumbnail}
                </p>
              )}
            </div>

            {/* Grid: Date + Language */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Publish Date */}
              <div className="space-y-2">
                <label htmlFor="pubDate" className="block text-sm font-medium text-gray-700">
                  Publish Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Calendar className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    id="pubDate"
                    type="date"
                    value={form.pubDate}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, pubDate: e.target.value }));
                      if (errors.pubDate)
                        setErrors((prev) => ({ ...prev, pubDate: undefined }));
                    }}
                    className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                      errors.pubDate ? "border-red-300 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"
                    }`}
                  />
                </div>
                {errors.pubDate && (
                  <p className="flex items-center gap-1 text-xs text-red-600 animate-fade-in">
                    <AlertCircle className="h-3 w-3" />
                    {errors.pubDate}
                  </p>
                )}
              </div>

              {/* Language */}
              <div className="space-y-2">
                <label htmlFor="language" className="block text-sm font-medium text-gray-700">
                  Language
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Globe className="h-4 w-4 text-gray-400" />
                  </div>
                  <select
                    id="language"
                    value={form.language}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        language: e.target.value as FormData["language"],
                      }))
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-10 pr-10 text-sm text-gray-900 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors appearance-none"
                  >
                    <option value="KR">한국어 (Korean)</option>
                    <option value="EN">English</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Categories <span className="text-gray-500">(up to 5)</span>
              </label>
              <div className="rounded-xl border border-gray-300 bg-white p-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <div className="flex flex-wrap items-center gap-2">
                  {form.categories.map((tag, index) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 animate-scale-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <Tag className="h-3 w-3" />
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 rounded-full p-0.5 hover:bg-blue-200 focus:outline-none transition-colors"
                        aria-label={`Remove ${tag}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  {form.categories.length < 5 && (
                    <input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder="Add category..."
                      className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
                    />
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-500">Press Enter or Space to add.</p>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transform hover:scale-105 active:scale-100"
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitting ? "Submitting..." : "Submit Article"}
            </button>

            {/* Feedback */}
            {feedback && (
              <div
                className={`rounded-xl border p-4 animate-fade-in ${
                  feedbackType === "success" 
                    ? "border-green-200 bg-green-50" 
                    : "border-red-200 bg-red-50"
                }`}
              >
                <p
                  className={`flex items-center gap-2 text-sm ${
                    feedbackType === "success" ? "text-green-800" : "text-red-800"
                  }`}
                >
                  {feedbackType === "success" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {feedback}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scale-in {
          from {
            transform: scale(0);
          }
          to {
            transform: scale(1);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in-delay {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          50% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .animate-fade-in-delay {
          animation: fade-in-delay 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}
