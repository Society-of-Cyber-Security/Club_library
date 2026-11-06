"use client";
import { signIn } from "next-auth/react";

export default function GoogleSignInButton() {
  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl: "/" }, { prompt: "select_account" })}
      className="w-full rounded-lg bg-accent px-4 py-2 font-semibold text-ink hover:brightness-110"
    >
      Continue with Google
    </button>
  );
}
