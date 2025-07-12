"use client";

import { useEffect, useState } from "react";
import { clientRequest } from "@/lib/clientApi";
import type {
  ApiArticle,
  ArticleListApiResponse,
  ArticleState,
  ArticleStatus,
} from "@/types/article";

export default function RegistrationRequestList() {
  const [items, setItems] = useState<ApiArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // clientRequest returns the `result` payload directly.
        const data = await clientRequest<ArticleListApiResponse>(
          "/api/article/list/status?idx=1&size=50&status=1"
        );
        if (!isMounted) return;
        setItems(Array.isArray(data.items) ? data.items : []);
      } catch (err) {
        console.error("Error loading articles:", err);
        if (isMounted) setError("Failed to load articles");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const updateState = async (articleId: number, newState: ArticleState) => {
    setUpdatingId(articleId);
    try {
      const status = getStatusFromState(newState);
      await clientRequest<ApiArticle>(
        `/api/article/${articleId}`, 
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      setItems((prev) =>
        prev.filter((item) => item.article_id !== articleId)
      );
    } catch (err) {
      console.error("Error updating article state:", err);
      setError("Failed to update article status");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <p>Loading articles…</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (items.length === 0) return <p>No articles found.</p>;

  return (
    <div className="space-y-4">
      {items.map((article) => (
        <ArticleCard
          key={article.article_id}
          article={article}
          updating={updatingId === article.article_id}
          onPublish={() => updateState(article.article_id, "PUBLIC")}
          onReject={() => updateState(article.article_id, "PRIVATE")}
        />
      ))}
    </div>
  );
}

function ArticleCard({
  article,
  updating,
  onPublish,
  onReject,
}: {
  article: ApiArticle;
  updating: boolean;
  onPublish: () => void;
  onReject: () => void;
}) {
  return (
    <div className="p-4 bg-white rounded-lg shadow flex items-start justify-between">
      <div className="flex-1">
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-sky-600 hover:underline"
        >
          {article.title}
        </a>

        <div className="mt-1 text-sm text-gray-500">
          <span>
            by{" "}
            {article.registrar.display_name ||
              article.registrar.username ||
              "Unknown"}
          </span>
          <span className="mx-2">•</span>
          <span>{new Date(article.created_at).toLocaleString()}</span>
        </div>

        {article.org?.name && (
          <div className="mt-1 text-sm text-gray-400">
            Organization: {article.org.name}
          </div>
        )}

        <div className="mt-2 text-xs uppercase text-gray-400">
          Status: {getStatusText(article.status)}
        </div>
      </div>

      <div className="flex flex-col gap-2 ml-4">
        <button
          disabled={updating || article.status !== 1}
          onClick={onPublish}
          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {updating ? "Publishing…" : "Publish"}
        </button>
        <button
          disabled={updating || article.status !== 1}
          onClick={onReject}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {updating ? "Rejecting…" : "Reject"}
        </button>
      </div>
    </div>
  );
}

// Helpers

const getStatusText = (status: ArticleStatus): string => {
  switch (status) {
    case 0:
      return "PUBLIC";
    case 1:
      return "DRAFT";
    case 2:
      return "PRIVATE";
    default:
      return "DRAFT";
  }
};

const getStatusFromState = (state: ArticleState): ArticleStatus => {
  switch (state) {
    case "PUBLIC":
      return 0;
    case "PRIVATE":
      return 2;
    default:
      return 0;
  }
};
