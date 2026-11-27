"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import FlatmateDetailClient from "./FlatmateDetailClient";

function FlatmateDetailContent() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : (params.id?.[0] ?? "");
  return <FlatmateDetailClient id={id} />;
}

export default function FlatmateDetailPage() {
  return (
    <Suspense fallback={null}>
      <FlatmateDetailContent />
    </Suspense>
  );
}
