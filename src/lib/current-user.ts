import {
  DEMO_USER_CHANGED_EVENT,
  DEMO_USER_NONE,
  DEMO_USER_STORAGE_KEY,
} from "@/lib/constants";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { DemoUser } from "@/lib/types";

export function getConfiguredDemoUserId(): string | null {
  const userId = process.env.NEXT_PUBLIC_DEMO_USER_ID?.trim();
  return userId || null;
}

export function isDemoUserExplicitlyNone(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(DEMO_USER_STORAGE_KEY) === DEMO_USER_NONE;
}

export function getSelectedDemoUserId(): string | null {
  if (typeof window === "undefined") {
    return getConfiguredDemoUserId();
  }

  const stored = window.localStorage.getItem(DEMO_USER_STORAGE_KEY);
  if (stored === DEMO_USER_NONE) return null;
  return stored ?? getConfiguredDemoUserId();
}

export function setSelectedDemoUserId(userId: string | null): void {
  if (typeof window === "undefined") return;

  if (userId) {
    window.localStorage.setItem(DEMO_USER_STORAGE_KEY, userId);
  } else {
    window.localStorage.setItem(DEMO_USER_STORAGE_KEY, DEMO_USER_NONE);
  }

  window.dispatchEvent(
    new CustomEvent(DEMO_USER_CHANGED_EVENT, { detail: { userId } })
  );
}

export async function getCurrentUser(): Promise<DemoUser | null> {
  if (!isSupabaseConfigured) return null;
  if (isDemoUserExplicitlyNone()) return null;

  const client = getSupabaseClient();
  const userId = getSelectedDemoUserId();

  if (userId) {
    const { data, error } = await client
      .from("users")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Failed to load demo user:", error.message);
      return null;
    }

    if (data) return data as DemoUser;
  }

  // No configured/selected user yet: use the first seeded user so the demo
  // works automatically after the users table is populated.
  const { data, error } = await client
    .from("users")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Failed to load demo user:", error.message);
    return null;
  }

  if (!data) return null;

  const fallbackUser = data as DemoUser;
  setSelectedDemoUserId(fallbackUser.id);
  return fallbackUser;
}
