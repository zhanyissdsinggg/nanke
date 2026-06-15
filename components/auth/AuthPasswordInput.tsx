"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type AuthPasswordInputProps = {
  label: string;
  placeholder: string;
  compact?: boolean;
  value?: string;
  onChange?: (value: string) => void;
};

export function AuthPasswordInput({ label, placeholder, compact = false, value, onChange }: AuthPasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputClassName = compact
    ? "h-11 rounded-[11px] px-3.5 pr-11 text-[12.5px]"
    : "h-[54px] rounded-[12px] px-4 pr-12 text-[13px]";
  const labelClassName = compact ? "mb-1.5 text-[11px]" : "mb-2 text-[12px]";

  return (
    <label className="block">
      <span className={`block font-semibold text-white/82 ${labelClassName}`}>{label}</span>
      <span className="relative block">
        <input
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          className={`w-full border border-white/12 bg-[rgba(1,11,20,0.44)] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] outline-none transition placeholder:text-white/36 focus:border-[#16C784]/50 focus:shadow-[0_0_0_3px_rgba(22,199,132,0.10),inset_0_1px_0_rgba(255,255,255,0.05)] ${inputClassName}`}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/52 transition hover:bg-white/5 hover:text-white/78"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}
