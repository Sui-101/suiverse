"use client";
export function Callout({ children }: { children: React.ReactNode }) {
  return <div className="p-4 my-6 border-l-4 rounded-xl border-primary bg-primary/10">{children}</div>;
}
