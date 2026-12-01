"use client";
import { useSearchParams } from "next/navigation";

const errors = {
  AccessDenied:
    "This Google account is not on the member allowlist. Ask a club administrator for access.",
  AdminRequired: "This Google account does not have administrator access.",
  OAuthAccountNotLinked:
    "Use the Google account that was originally authorized for this email.",
};

export default function LoginErrorBanner() {
  const params = useSearchParams();
  const code = params.get("error");
  if (!code) return null;

  const message = errors[code] || "Google sign-in failed. Please try again.";
  return (
    <p
      role="alert"
      className="mt-4 rounded-lg border border-red-400/40 bg-red-950/30 px-3.5 py-2.5 text-sm text-red-300"
    >
      {message}
    </p>
  );
}
