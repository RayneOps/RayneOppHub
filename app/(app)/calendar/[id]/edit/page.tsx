import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getReminder } from "@/lib/data/reminders";
import { getApplicationOptions } from "@/lib/data/applications";
import { getOpportunityOptions } from "@/lib/data/opportunities";
import { getTodayInTimeZone } from "@/lib/dates";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ReminderForm } from "@/components/reminders/reminder-form";

export default async function EditReminderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const reminder = await getReminder(supabase, user.id, id);
  if (!reminder) notFound();

  const settings = await getSettingsOrDefaults(supabase, user.id);
  const [opportunityOptions, applicationOptions] = await Promise.all([
    getOpportunityOptions(supabase, user.id),
    getApplicationOptions(supabase, user.id),
  ]);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          href="/calendar"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Calendar
        </Link>
      </div>
      <PageHeader eyebrow="Reminder" title="Edit reminder" description={reminder.title} />
      <Card>
        <CardContent>
          <ReminderForm
            reminder={reminder}
            today={getTodayInTimeZone(settings.timezone)}
            opportunities={opportunityOptions.map((opportunity) => ({ id: opportunity.id, label: opportunity.title }))}
            applications={applicationOptions.map((application) => ({
              id: application.id,
              label: application.opportunities?.title || "Application",
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
