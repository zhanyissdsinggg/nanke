"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type InputHTMLAttributes } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { FeedbackButton } from "@/components/FeedbackButton";
import { emitSiteToast } from "@/components/ToastHost";
import { loginWithPassword, registerWithPassword, requestPasswordReset } from "@/lib/apiClient";
import { getSafeNextPath, setClientAuthSession } from "@/lib/premiumAccess";
import { AuthPasswordInput } from "./AuthPasswordInput";

type CompactAuthCardProps = {
  mode: "login" | "signup";
  onModeChange?: (mode: "login" | "signup") => void;
};

export function CompactAuthCard({ mode, onModeChange }: CompactAuthCardProps) {
  const isLogin = mode === "login";
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const safeNext = getSafeNextPath(rawNext, "");
  const modeSwitchHref = `${isLogin ? "/signup" : "/login"}${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`;
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAuthSuccess() {
    if (!email || !password || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = isLogin ? await loginWithPassword(email, password) : await registerWithPassword(email, password);
      setClientAuthSession(response.access_token);

      const nextPath = getSafeNextPath(searchParams.get("next"), "");
      if (nextPath) {
        window.location.assign(nextPath);
        return;
      }
      emitSiteToast(isLogin ? "Signed in successfully." : "Account created successfully.");
    } catch {
      emitSiteToast(isLogin ? "Login failed. Check your email and password." : "Signup failed. Try a different email or password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePasswordReset() {
    if (!email) {
      emitSiteToast("Enter your email first.");
      return;
    }
    requestPasswordReset(email)
      .then((response) => emitSiteToast(response.message))
      .catch(() => emitSiteToast("Could not start password reset. Please try again."));
  }

  return (
    <div className="w-full max-w-[392px] rounded-[20px] border border-white/[0.09] bg-[linear-gradient(180deg,rgba(13,31,48,0.9),rgba(4,13,23,0.86))] p-5 text-white shadow-[0_24px_70px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl">
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#22D890]">{isLogin ? "Account Access" : "Premium Access"}</div>
        <h2 className="mt-2 text-[22px] font-extrabold leading-tight tracking-[-0.035em]">{isLogin ? "Welcome Back" : "Create Account"}</h2>
        <p className="mt-1.5 text-[12.5px] leading-5 text-[#91A4B7]">
          {isLogin ? "Log in to continue to your account." : "Join smart football fans and unlock reports."}
        </p>
      </div>

      <form className="mt-5 space-y-3">
        {!isLogin ? <CompactInput label="Full Name" placeholder="Your full name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} /> : null}
        <CompactInput label="Email" placeholder="you@example.com" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <AuthPasswordInput compact label="Password" placeholder={isLogin ? "Enter your password" : "Create a password"} value={password} onChange={setPassword} />

        {!isLogin ? (
          <div className="grid grid-cols-3 gap-2 pt-0.5 text-[10px] font-medium text-white/68">
            {["8+ characters", "One number", "Uppercase"].map((item) => (
              <span key={item} className="inline-flex min-w-0 items-center gap-1">
                <CheckCircle2 className="h-3 w-3 shrink-0 text-[#16C784]" />
                <span className="truncate">{item}</span>
              </span>
            ))}
          </div>
        ) : (
          <div className="flex justify-end">
            <FeedbackButton
              message="Password reset request submitted."
              onClick={(event) => {
                event.preventDefault();
                handlePasswordReset();
              }}
              className="inline-flex min-h-6 items-center text-[11px] font-semibold text-[#22D890] transition hover:text-white"
            >
              Forgot password?
            </FeedbackButton>
          </div>
        )}

        <FeedbackButton
          message={isLogin ? "Signed in successfully." : "Account created successfully."}
          disabled={isSubmitting}
          onClick={(event) => {
            event.preventDefault();
            void handleAuthSuccess();
          }}
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-[11px] bg-[linear-gradient(135deg,#28D889_0%,#16C784_48%,#0E8F5E_100%)] px-4 text-[12.5px] font-extrabold text-white shadow-[0_14px_30px_rgba(22,199,132,0.20),inset_0_1px_0_rgba(255,255,255,0.24)] transition hover:translate-y-[-1px]"
        >
          {isSubmitting ? "Please wait..." : isLogin ? "Log In" : "Create Account"}
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </FeedbackButton>
      </form>

      <p className="mt-4 rounded-[11px] border border-white/10 bg-white/[0.025] px-3 py-2.5 text-center text-[11.5px] font-medium leading-5 text-white/56">
        Email and password access is enabled for this environment.
      </p>

      <p className="mt-4 text-center text-[11.5px] font-medium text-white/62">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        {onModeChange ? (
          <button type="button" className="inline-flex min-h-6 items-center font-bold text-[#22D890] transition hover:text-white" onClick={() => onModeChange(isLogin ? "signup" : "login")}>
            {isLogin ? "Sign up" : "Log in"}
          </button>
        ) : (
          <Link href={modeSwitchHref} className="inline-flex min-h-6 items-center font-bold text-[#22D890] transition hover:text-white">
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        )}
      </p>
    </div>
  );
}

function CompactInput({
  label,
  ...props
}: {
  label: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold text-white/78">{label}</span>
      <input
        {...props}
        className="h-11 w-full rounded-[11px] border border-white/10 bg-[rgba(1,11,20,0.42)] px-3.5 text-[12.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] outline-none transition placeholder:text-white/34 focus:border-[#16C784]/50 focus:shadow-[0_0_0_3px_rgba(22,199,132,0.10),inset_0_1px_0_rgba(255,255,255,0.05)]"
      />
    </label>
  );
}
