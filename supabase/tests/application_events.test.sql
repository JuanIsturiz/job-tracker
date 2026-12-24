-- Tests for public.application_events: the status trigger and RLS policies.
-- Run with `pnpm db:test`. Everything runs in one transaction that is rolled back at the end.
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

-- Setup runs as the postgres superuser, which bypasses RLS
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@test.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@test.com');

-- Fixed ids, so the events below can point at them
insert into public.applications (id, user_id, company, role, source, work_mode, applied_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Nestle', 'Accountant', 'linkedin', 'hybrid', '2026-12-01'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Pepsi', 'Graphic Designer', 'referral', 'on_site', '2026-12-01');

insert into public.application_events (application_id, type, occurred_at) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'replied', '2026-12-10');

-- Become Alice: the same role and JWT claim a real API request would have
set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';

-- ===== Status trigger (as Alice) =====

insert into public.application_events (application_id, type, occurred_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'rejected', '2026-12-20');

select is(
  (select status from public.applications where company = 'Nestle'),
  'rejected',
  'A rejected event sets the status to rejected'
);

insert into public.application_events (application_id, type, occurred_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'interview', '2026-12-15');

select is(
  (select status from public.applications where company = 'Nestle'),
  'rejected',
  'A late interview does not undo a newer rejection'
);

insert into public.application_events (application_id, type, occurred_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'note', '2026-12-22');

select is(
  (select status from public.applications where company = 'Nestle'),
  'rejected',
  'A note does not change the status, even when it is the latest event'
);

delete from public.application_events
where application_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
  and type = 'rejected';

select is(
  (select status from public.applications where company = 'Nestle'),
  'interviewing',
  'Deleting the deciding event sets the status from the next latest one'
);

-- Only the note is left now
delete from public.application_events
where application_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
  and type = 'interview';

select is(
  (select status from public.applications where company = 'Nestle'),
  'applied',
  'Without a deciding event, the status goes back to applied'
);

-- created_at is set by hand: now() is the same for the whole transaction, so the defaults would tie too
insert into public.application_events (application_id, type, occurred_at, created_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'replied', '2026-12-23', '2026-12-23 10:00:00+00');
insert into public.application_events (application_id, type, occurred_at, created_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'offer', '2026-12-23', '2026-12-23 16:00:00+00');

select is(
  (select status from public.applications where company = 'Nestle'),
  'offer',
  'For events on the same date, the one added last sets the status'
);

-- ===== RLS (as Alice) =====

select is_empty(
  $$ select id from public.application_events where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$,
  'Alice cannot see events of Bob''s application'
);

select throws_ok(
  $$ insert into public.application_events (application_id, type, occurred_at)
     values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'rejected', '2026-12-20') $$,
  '42501', null,
  'Alice cannot add an event to Bob''s application'
);

-- A delete hidden by `using` doesn't error, it affects 0 rows.
-- So run it as Alice, then check as superuser that Bob's event is still there.
delete from public.application_events where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

reset role;
select isnt_empty(
  $$ select id from public.application_events where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$,
  'Alice cannot delete events of Bob''s application'
);

set local role authenticated;
delete from public.applications where company = 'Nestle';

reset role;
select is_empty(
  $$ select id from public.application_events where application_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$,
  'Deleting an application deletes its events'
);

select * from finish();
rollback;  -- nothing is kept, so every run starts clean
