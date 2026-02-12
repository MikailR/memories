"use client";

import { useState } from "react";
import { signIn } from "@/app/(auth)/sign-in/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function SignInForm() {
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
    if (!password || password.length < 1) {
      errors.password = "Password is required.";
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
      const result = await signIn(formData);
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
        placeholder="Your password"
        required
        autoComplete="current-password"
        error={validationErrors.password}
      />

      {error && (
        <p className="text-sm text-error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" loading={loading}>
        Sign In
      </Button>

      <p className="text-center text-sm text-foreground-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="text-accent hover:text-accent-light transition-colors"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
