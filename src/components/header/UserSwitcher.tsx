"use client";

import { useEffect } from "react";
import { useUser } from "@/components/providers/user-provider";
import { DEMO_USER_NONE } from "@/lib/constants";


import type { DemoUser } from "@/lib/types";

const DEMO_USERS: DemoUser[] = [
  {
    id: "owner-1",
    created_at: new Date().toISOString(),
    name: "Sita Adhikari",
    email: "sita@example.com",
    phone: null,
    photo_url: null,
    role: "owner",
  },
  {
    id: "user-1",
    created_at: new Date().toISOString(),
    name: "Aarav Gurung",
    email: "aarav@example.com",
    phone: null,
    photo_url: null,
    role: "user",
  },
  {
    id: "user-2",
    created_at: new Date().toISOString(),
    name: "Prakriti Thapa",
    email: "prakriti@example.com",
    phone: null,
    photo_url: null,
    role: "user",
  },
];

export function UserSwitcher() {
  const { currentUser, setCurrentUserId } = useUser();

  const changeUser = (userId: string) => {
    if (userId === "none") {
      localStorage.removeItem("demo_user_id");
      setCurrentUserId(undefined);
      window.dispatchEvent(new Event("demo-user-changed"));
    } else {
      const demo = DEMO_USERS.find((u) => u.id === userId);
      if (demo) {
        localStorage.setItem("demo_user_id", demo.id);
        setCurrentUserId(demo.id);
        window.dispatchEvent(new Event("demo-user-changed"));
      }
    }
  };

  // Sync with storage on mount / external changes
  useEffect(() => {
    const handler = () => {
      const stored = localStorage.getItem("demo_user_id");
      if (!stored) {
        setCurrentUserId(undefined);
      } else {
        const demo = DEMO_USERS.find((u) => u.id === stored);
        setCurrentUserId(demo.id);
      }
    };
    window.addEventListener("demo-user-changed", handler);
    return () => window.removeEventListener("demo-user-changed", handler);
  }, []);

  return (
    <select
      className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-1 text-sm"
      value={currentUser?.id ?? "none"}
      onChange={(e) => changeUser(e.target.value)}
    >
      <option value="none">No Demo User</option>
      {DEMO_USERS.map((u) => (
        <option key={u.id} value={u.id}>
          {u.role === "owner" ? "Owner: " : "Seeker: "}{u.name}
        </option>
      ))}
    </select>
  );
}
