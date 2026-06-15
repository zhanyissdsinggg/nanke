import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthEmbeddedPanel } from "@/components/auth/AuthEmbeddedPanel";
import { AuthRouteFrame } from "@/components/auth/AuthRouteFrame";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create an account to save reports, unlock premium predictions, and manage access.",
};

export default function SignupPage() {
  return (
    <AuthRouteFrame>
      <h1 className="sr-only">Sign Up</h1>
      <Suspense fallback={null}>
        <AuthEmbeddedPanel mode="signup" />
      </Suspense>
    </AuthRouteFrame>
  );
}
