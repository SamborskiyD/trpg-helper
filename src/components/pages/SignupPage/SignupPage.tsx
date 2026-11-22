import Link from "next/link";
import { AuthCard, SignupForm } from "@/features/auth/components";

export function SignupPage() {
  return (
    <AuthCard
      footer={
        <>
          Already have an account? <Link href="/login">Sign in</Link>
        </>
      }
      subtitle="Save your characters and pick up where you left off."
      title="Create account"
    >
      <SignupForm />
    </AuthCard>
  );
}
