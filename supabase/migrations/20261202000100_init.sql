-- Opportunity Hub initial schema
-- Enable required extensions
create extension if not exists pgcrypto;

-- Updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Products table
create table public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text,
  website_url text,
  is_seeded boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index products_user_name_active_idx
  on public.products (user_id, lower(name))
  where archived_at is null;

create index products_user_idx on public.products(user_id);

create trigger products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- Opportunities table
create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  organisation text,
  category text not null default 'other',
  opportunity_type text not null check (opportunity_type in ('personal','product')),
  product_id uuid references public.products(id) on delete restrict,
  source_url text,
  application_url text,
  deadline_date date,
  deadline_time time,
  deadline_timezone text not null default 'UTC',
  discovery_date date not null default current_date,
  eligibility text,
  geographic_restrictions text,
  age_restrictions text,
  benefits text,
  cash_value numeric(14,2) check (cash_value is null or cash_value >= 0),
  currency text not null default 'USD' check (char_length(currency) = 3),
  non_cash_benefits text,
  requirements text,
  effort_estimate text check (effort_estimate in ('low','medium','high')),
  expected_decision_date date,
  research_notes text,
  status text not null default 'discovered' check (status in (
    'discovered','under_review','approved_to_pursue','preparing_application',
    'submitted','application_acknowledged','awaiting_response',
    'information_requested','interview_invited','shortlisted',
    'won','rejected','dropped'
  )),
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_required_for_product_type
    check (opportunity_type <> 'product' or product_id is not null),
  constraint no_product_for_personal_type
    check (opportunity_type <> 'personal' or product_id is null)
);

create unique index opportunities_active_unique_idx
  on public.opportunities (user_id, lower(btrim(title)), lower(coalesce(btrim(organisation), '')))
  where archived_at is null;

create index opportunities_user_idx on public.opportunities(user_id);
create index opportunities_user_type_idx on public.opportunities(user_id, opportunity_type);
create index opportunities_user_status_idx on public.opportunities(user_id, status) where archived_at is null;
create index opportunities_user_deadline_idx on public.opportunities(user_id, deadline_date) where archived_at is null and deadline_date is not null;
create index opportunities_product_idx on public.opportunities(product_id) where product_id is not null;

create trigger opportunities_updated_at
  before update on public.opportunities
  for each row execute function public.handle_updated_at();

-- Applications table
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null default 'preparing' check (status in (
    'preparing','submitted','acknowledged','awaiting_response',
    'information_requested','interview_invited','shortlisted',
    'won','rejected'
  )),
  submission_date date,
  reference_number text,
  confirmation text,
  expected_decision_date date,
  follow_up_date date,
  interview_date date,
  interview_time time,
  interview_details text,
  outcome_notes text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index applications_opportunity_unique_idx
  on public.applications(opportunity_id);

create index applications_user_idx on public.applications(user_id);
create index applications_user_status_idx on public.applications(user_id, status);
create index applications_user_follow_up_idx on public.applications(user_id, follow_up_date) where follow_up_date is not null;
create index applications_user_decision_idx on public.applications(user_id, expected_decision_date) where expected_decision_date is not null;

create trigger applications_updated_at
  before update on public.applications
  for each row execute function public.handle_updated_at();

-- Materials table
create table public.materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text,
  status text not null default 'needed' check (status in ('needed','in_progress','ready','submitted')),
  file_reference text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index materials_user_idx on public.materials(user_id);
create index materials_application_idx on public.materials(application_id);

create trigger materials_updated_at
  before update on public.materials
  for each row execute function public.handle_updated_at();

-- Email responses table
create table public.email_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  response_type text not null check (response_type in (
    'acknowledged','shortlisted','rejected','interview_invitation',
    'additional_info_requested','follow_up_required','general_update'
  )),
  received_date date not null default current_date,
  sender text,
  summary text not null,
  message_text text,
  next_action text,
  next_action_due date,
  created_at timestamptz not null default now()
);

create index email_responses_user_idx on public.email_responses(user_id);
create index email_responses_application_idx on public.email_responses(application_id);
create index email_responses_received_idx on public.email_responses(received_date desc);

-- Reminders table
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  notes text,
  due_date date not null,
  due_time time,
  opportunity_id uuid references public.opportunities(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  completed_at timestamptz,
  dismissed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reminders_user_idx on public.reminders(user_id);
create index reminders_user_due_idx on public.reminders(user_id, due_date)
  where completed_at is null and dismissed_at is null;
create index reminders_opportunity_idx on public.reminders(opportunity_id);
create index reminders_application_idx on public.reminders(application_id);

create trigger reminders_updated_at
  before update on public.reminders
  for each row execute function public.handle_updated_at();

-- Activity logs table
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create index activity_logs_user_idx on public.activity_logs(user_id);
create index activity_logs_user_created_idx on public.activity_logs(user_id, created_at desc);

-- User settings table
create table public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text not null default 'UTC',
  browser_notifications boolean not null default false,
  notify_deadlines boolean not null default true,
  notify_follow_ups boolean not null default true,
  remind_days_before integer not null default 7 check (remind_days_before between 0 and 90),
  daily_brief_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.handle_updated_at();

-- Notification dismissals table
create table public.notification_dismissals (
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_key text not null,
  dismissed_at timestamptz not null default now(),
  primary key (user_id, notification_key)
);

-- Row Level Security
alter table public.products enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.materials enable row level security;
alter table public.email_responses enable row level security;
alter table public.reminders enable row level security;
alter table public.activity_logs enable row level security;
alter table public.user_settings enable row level security;
alter table public.notification_dismissals enable row level security;

-- Products policies
create policy "Owner can view products"
  on public.products for select
  using (auth.uid() = user_id);

create policy "Owner can insert products"
  on public.products for insert
  with check (auth.uid() = user_id);

create policy "Owner can update products"
  on public.products for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete products"
  on public.products for delete
  using (auth.uid() = user_id);

-- Opportunities policies
create policy "Owner can view opportunities"
  on public.opportunities for select
  using (auth.uid() = user_id);

create policy "Owner can insert opportunities"
  on public.opportunities for insert
  with check (auth.uid() = user_id);

create policy "Owner can update opportunities"
  on public.opportunities for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete opportunities"
  on public.opportunities for delete
  using (auth.uid() = user_id);

-- Applications policies
create policy "Owner can view applications"
  on public.applications for select
  using (auth.uid() = user_id);

create policy "Owner can insert applications"
  on public.applications for insert
  with check (auth.uid() = user_id);

create policy "Owner can update applications"
  on public.applications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete applications"
  on public.applications for delete
  using (auth.uid() = user_id);

-- Materials policies
create policy "Owner can view materials"
  on public.materials for select
  using (auth.uid() = user_id);

create policy "Owner can insert materials"
  on public.materials for insert
  with check (auth.uid() = user_id);

create policy "Owner can update materials"
  on public.materials for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete materials"
  on public.materials for delete
  using (auth.uid() = user_id);

-- Email responses policies
create policy "Owner can view email responses"
  on public.email_responses for select
  using (auth.uid() = user_id);

create policy "Owner can insert email responses"
  on public.email_responses for insert
  with check (auth.uid() = user_id);

create policy "Owner can update email responses"
  on public.email_responses for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete email responses"
  on public.email_responses for delete
  using (auth.uid() = user_id);

-- Reminders policies
create policy "Owner can view reminders"
  on public.reminders for select
  using (auth.uid() = user_id);

create policy "Owner can insert reminders"
  on public.reminders for insert
  with check (auth.uid() = user_id);

create policy "Owner can update reminders"
  on public.reminders for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete reminders"
  on public.reminders for delete
  using (auth.uid() = user_id);

-- Activity logs policies
create policy "Owner can view activity logs"
  on public.activity_logs for select
  using (auth.uid() = user_id);

create policy "Owner can insert activity logs"
  on public.activity_logs for insert
  with check (auth.uid() = user_id);

-- User settings policies
create policy "Owner can view settings"
  on public.user_settings for select
  using (auth.uid() = user_id);

create policy "Owner can upsert settings"
  on public.user_settings for insert
  with check (auth.uid() = user_id);

create policy "Owner can update settings"
  on public.user_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete settings"
  on public.user_settings for delete
  using (auth.uid() = user_id);

-- Notification dismissals policies
create policy "Owner can view dismissals"
  on public.notification_dismissals for select
  using (auth.uid() = user_id);

create policy "Owner can insert dismissals"
  on public.notification_dismissals for insert
  with check (auth.uid() = user_id);

create policy "Owner can update dismissals"
  on public.notification_dismissals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owner can delete dismissals"
  on public.notification_dismissals for delete
  using (auth.uid() = user_id);
