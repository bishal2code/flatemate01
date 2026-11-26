"use client";

import { ListingForm } from "@/components/forms/listing-form";
import { RequireDemoUser } from "@/components/no-demo-user";
import { useUser } from "@/components/providers/user-provider";

export default function NewListingPage() {
  const { currentUser } = useUser();

  return (
    <RequireDemoUser>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {currentUser ? <ListingForm currentUser={currentUser} /> : null}
      </div>
    </RequireDemoUser>
  );
}
