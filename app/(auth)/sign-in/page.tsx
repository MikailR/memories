import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <div>
      <h2 className="text-center text-foreground-muted text-sm mb-6">
        Sign in to your account
      </h2>
      <SignInForm />
    </div>
  );
}
