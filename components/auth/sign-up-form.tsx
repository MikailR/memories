"use client";

import { useState } from "react";
import { signUp } from "@/app/(auth)/sign-up/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function SignUpForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  function validate(formData: FormData) {
    const errors: { email?: string; password?: string } = {};
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!password || password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    return errors;
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    const errors = validate(formData);
    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const result = await signUp(formData);
      if (result?.error) {
        setError(result.error);
      }
    } catch {
      // redirect throws in Next.js — this is expected
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} noValidate className="space-y-4">
      <Input
        id="displayName"
        name="displayName"
        type="text"
        label="Display Name"
        placeholder="Optional"
        autoComplete="name"
      />
      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        required
        autoComplete="email"
        error={validationErrors.email}
      />
      <Input
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="At least 6 characters"
        required
        autoComplete="new-password"
        error={validationErrors.password}
      />

      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" loading={loading}>
        Create Account
      </Button>

      <p className="text-center text-sm text-foreground-muted">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-accent hover:text-accent-light transition-colors"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
