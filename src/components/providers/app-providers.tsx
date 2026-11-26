"use client";

import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { UserProvider } from "@/components/providers/user-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <UserProvider>
      {children}
      <Toaster theme="light" position="top-center" richColors />
    </UserProvider>
  );
}
