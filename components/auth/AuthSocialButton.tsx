import Image from "next/image";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { startOAuth } from "@/lib/apiClient";

type AuthSocialButtonProps = {
  provider: "Google" | "Apple";
};

const providerIcon = {
  Google: "/assets/auth/icons/social/google.svg",
  Apple: "/assets/auth/icons/social/apple.svg",
};

export function AuthSocialButton({ provider }: AuthSocialButtonProps) {
  function handleStart() {
    startOAuth(provider.toLowerCase() as "google" | "apple", "/")
      .then((response) => {
        if (response.authorization_url) {
          window.location.assign(response.authorization_url);
          return;
        }
        emitSiteToast(response.message);
      })
      .catch(() => emitSiteToast(`${provider} sign-in could not start.`));
  }

  return (
    <FeedbackButton
      aria-label={`Continue with ${provider}`}
      message={`Starting ${provider} sign-in.`}
      onClick={(event) => {
        event.preventDefault();
        handleStart();
      }}
      className="inline-flex h-[44px] items-center justify-center gap-3 rounded-[12px] border border-white/10 bg-[rgba(1,11,20,0.34)] px-4 text-[12px] font-semibold text-white/86 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition hover:bg-white/[0.06] hover:text-white sm:h-[48px]"
    >
      <Image src={providerIcon[provider]} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
      <span className="hidden sm:inline">{provider === "Google" ? "Continue with Google" : "Continue with Apple"}</span>
    </FeedbackButton>
  );
}
