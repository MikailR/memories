import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <div>
      <h2 className="text-center text-foreground-muted text-sm mb-6">
        Create your account
      </h2>
      <SignUpForm />
    </div>
  );
}
