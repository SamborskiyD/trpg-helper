import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard, SignupForm } from "@/features/auth/components";

export const metadata: Metadata = { title: "Create account — Mouse Archive" };

export default function SignupPage() {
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
