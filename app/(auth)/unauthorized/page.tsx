import { ShieldX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { signOut } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata = { title: "Not authorised · Opportunity Hub" };

export default function UnauthorizedPage() {
  return (
    <Card>
      <CardContent className="p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-600/10 dark:bg-rose-900/30 dark:text-rose-300">
          <ShieldX className="h-4 w-4" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-[20px] font-semibold tracking-[-0.03em] text-ink-900 dark:text-ink-100">Account not authorised</h1>
        <p className="mt-2 text-[13px] leading-6 text-ink-500 dark:text-ink-400">
          This private workspace only accepts accounts listed in <code className="font-mono text-[11px]">ALLOWED_USER_EMAILS</code>.
        </p>
        <p className="mt-3 text-[12px] leading-5 text-ink-600 dark:text-ink-300">
          Sign in with an allowed account, or ask the workspace owner to add your email to the allowlist.
        </p>
        <form action={signOut} className="mt-5">
          <SubmitButton variant="outline" className="w-full">
            Sign out and try another account
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
