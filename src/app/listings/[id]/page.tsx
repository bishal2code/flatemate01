"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import ListingDetailClient from "./ListingDetailClient";

function ListingDetailContent() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : (params.id?.[0] ?? "");
  return <ListingDetailClient id={id} />;
}

export default function ListingDetailPage() {
  return (
    <Suspense fallback={null}>
      <ListingDetailContent />
    </Suspense>
  );
}
