"use client";

import type { ButtonHTMLAttributes, MouseEvent } from "react";

import { emitSiteToast } from "./ToastHost";

type FeedbackButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  message: string;
};

export function FeedbackButton({ message, onClick, type = "button", ...props }: FeedbackButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (!event.defaultPrevented) {
      emitSiteToast(message);
    }
  }

  return <button {...props} type={type} onClick={handleClick} />;
}
