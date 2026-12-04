-- Opportunity Hub security hardening
--
-- Problem: child rows were linked to parent rows by ID only. RLS verified that
-- the child row's user_id belonged to the caller, but nothing verified that the
-- referenced product/opportunity/application belonged to the same caller.
-- A malicious authenticated user could therefore reference another owner's
-- parent record. The fix is to make every relationship owner-aware with
-- composite foreign keys while keeping the original cascade behaviour.
--
-- This migration is additive and does not recreate tables or data.

-- 1. Referenced tables need a unique (id, user_id) key for composite FKs.
alter table public.products
  add constraint products_id_user_unique unique (id, user_id);

alter table public.opportunities
  add constraint opportunities_id_user_unique unique (id, user_id);

alter table public.applications
  add constraint applications_id_user_unique unique (id, user_id);

-- 2. Remove the owner-blind relationships. Keeping both would create ambiguous
--    PostgREST relationships and leave the insecure path available.
alter table public.opportunities
  drop constraint if exists opportunities_product_id_fkey;

alter table public.applications
  drop constraint if exists applications_opportunity_id_fkey;

alter table public.materials
  drop constraint if exists materials_application_id_fkey;

alter table public.email_responses
  drop constraint if exists email_responses_application_id_fkey;

alter table public.reminders
  drop constraint if exists reminders_opportunity_id_fkey;

alter table public.reminders
  drop constraint if exists reminders_application_id_fkey;

-- 3. Owner-aware relationships. MATCH SIMPLE means a null optional parent is
--    still allowed, while a non-null parent must have the same user_id.
alter table public.opportunities
  add constraint opportunities_product_owner_fkey
  foreign key (product_id, user_id)
  references public.products (id, user_id)
  on delete restrict;

alter table public.applications
  add constraint applications_opportunity_owner_fkey
  foreign key (opportunity_id, user_id)
  references public.opportunities (id, user_id)
  on delete cascade;

alter table public.materials
  add constraint materials_application_owner_fkey
  foreign key (application_id, user_id)
  references public.applications (id, user_id)
  on delete cascade;

alter table public.email_responses
  add constraint email_responses_application_owner_fkey
  foreign key (application_id, user_id)
  references public.applications (id, user_id)
  on delete cascade;

alter table public.reminders
  add constraint reminders_opportunity_owner_fkey
  foreign key (opportunity_id, user_id)
  references public.opportunities (id, user_id)
  on delete cascade;

alter table public.reminders
  add constraint reminders_application_owner_fkey
  foreign key (application_id, user_id)
  references public.applications (id, user_id)
  on delete cascade;

-- 4. Supporting indexes for the new composite relationships.
create index if not exists opportunities_product_user_idx
  on public.opportunities (product_id, user_id)
  where product_id is not null;

create index if not exists applications_opportunity_user_idx
  on public.applications (opportunity_id, user_id);

create index if not exists materials_application_user_idx
  on public.materials (application_id, user_id);

create index if not exists email_responses_application_user_idx
  on public.email_responses (application_id, user_id);

create index if not exists reminders_opportunity_user_idx
  on public.reminders (opportunity_id, user_id)
  where opportunity_id is not null;

create index if not exists reminders_application_user_idx
  on public.reminders (application_id, user_id)
  where application_id is not null;

-- 5. Guard ownership against accidental changes. RLS already prevents a user
--    from updating another user's row, but these checks make the invariant
--    explicit for service-role/administrative operations too.
create or replace function public.prevent_owner_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.user_id <> old.user_id then
    raise exception 'Changing record ownership is not permitted';
  end if;
  return new;
end;
$$;

drop trigger if exists products_owner_immutable on public.products;
create trigger products_owner_immutable
  before update on public.products
  for each row execute function public.prevent_owner_change();

drop trigger if exists opportunities_owner_immutable on public.opportunities;
create trigger opportunities_owner_immutable
  before update on public.opportunities
  for each row execute function public.prevent_owner_change();

drop trigger if exists applications_owner_immutable on public.applications;
create trigger applications_owner_immutable
  before update on public.applications
  for each row execute function public.prevent_owner_change();

drop trigger if exists materials_owner_immutable on public.materials;
create trigger materials_owner_immutable
  before update on public.materials
  for each row execute function public.prevent_owner_change();

drop trigger if exists email_responses_owner_immutable on public.email_responses;
create trigger email_responses_owner_immutable
  before update on public.email_responses
  for each row execute function public.prevent_owner_change();

drop trigger if exists reminders_owner_immutable on public.reminders;
create trigger reminders_owner_immutable
  before update on public.reminders
  for each row execute function public.prevent_owner_change();
