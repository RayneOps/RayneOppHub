"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { signIn, type AuthFormState } from "@/lib/actions/auth";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState: AuthFormState = { status: "idle" };

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signIn, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const credentialsRejected = state.status === "error" && state.message === "Invalid email or password";

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="animate-fade flex items-start gap-2.5 rounded-lg border border-error/25 bg-error-container/60 p-3 text-on-error-container"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <span className="text-label-large">{state.message}</span>
            {credentialsRejected && (
              <span className="text-body-small opacity-90">Check your credentials and try again.</span>
            )}
          </div>
        </div>
      )}

      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@domain.com"
        required
        error={state.fieldErrors?.email?.[0]}
        className="min-h-11 px-3.5"
      />

      <div className="relative">
        <Input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          error={state.fieldErrors?.password?.[0]}
          className="min-h-11 px-3.5 pr-11"
        />
        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="absolute right-1.5 top-8 inline-flex h-8 w-8 items-center justify-center rounded-md text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
        >
          {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      <SubmitButton className="min-h-11 w-full" pendingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
