import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthEmbeddedPanel } from "@/components/auth/AuthEmbeddedPanel";
import { AuthRouteFrame } from "@/components/auth/AuthRouteFrame";

export const metadata: Metadata = {
  title: "Log In",
  description: "Log in to access saved World Cup prediction reports and premium match intelligence.",
};

export default function LoginPage() {
  return (
    <AuthRouteFrame>
      <h1 className="sr-only">Log In</h1>
      <Suspense fallback={null}>
        <AuthEmbeddedPanel mode="login" />
      </Suspense>
    </AuthRouteFrame>
  );
}
