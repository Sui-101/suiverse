"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ReactNode, useState } from "react";
import { DependencyProvider, ArticleProvider, ProjectProvider, CleanAuthProvider } from "@/src/presentation/providers";
import { SuiWalletProvider } from "@/contexts/WalletContext";
// Legacy toast removed - using new ToastContext

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <SuiWalletProvider>
        <DependencyProvider>
          <CleanAuthProvider>
            <ArticleProvider>
              <ProjectProvider>
                {children}
              </ProjectProvider>
            </ArticleProvider>
          </CleanAuthProvider>
        </DependencyProvider>
      </SuiWalletProvider>
      {process.env.NODE_ENV === "development" && <ReactQueryDevtools />}
    </QueryClientProvider>
  );
}
