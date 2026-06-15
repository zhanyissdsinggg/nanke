import type { InputHTMLAttributes } from "react";

type AuthInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function AuthInput({ label, id, className = "", ...props }: AuthInputProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-[12px] font-semibold text-white/82">{label}</span>
      <input
        className={`h-[54px] w-full rounded-[12px] border border-white/12 bg-[rgba(1,11,20,0.44)] px-4 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] outline-none transition placeholder:text-white/36 focus:border-[#16C784]/50 focus:shadow-[0_0_0_3px_rgba(22,199,132,0.10),inset_0_1px_0_rgba(255,255,255,0.05)] ${className}`}
        {...props}
      />
    </label>
  );
}
