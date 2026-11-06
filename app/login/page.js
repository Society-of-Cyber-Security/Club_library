import GoogleSignInButton from "@/components/GoogleSignInButton";

export const metadata = { title: "Sign in" };

const errors = {
  AccessDenied: "This Google account is not on the member allowlist. Ask a club administrator for access.",
  AdminRequired: "This Google account does not have administrator access.",
  OAuthAccountNotLinked: "Use the Google account that was originally authorized for this email.",
};

export default function LoginPage({ searchParams }) {
  const message = errors[searchParams.error] || (searchParams.error ? "Google sign-in failed. Please try again." : "");
  return (
    <main className="mx-auto max-w-sm px-4 pt-24">
      <h1 className="font-display text-3xl font-bold text-white">Member sign in</h1>
      <p className="mt-3 text-muted">Sign in with an allowlisted Google account to access the Club Library.</p>
      {message && <p role="alert" className="mt-4 rounded border border-red-400/40 px-3 py-2 text-sm text-red-300">{message}</p>}
      <div className="mt-6"><GoogleSignInButton /></div>
    </main>
  );
}
