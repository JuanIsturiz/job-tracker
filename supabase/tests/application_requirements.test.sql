-- Tests for public.application_requirements: update rules and RLS policies.
-- Run with `pnpm db:test`. Everything runs in one transaction that is rolled back at the end.
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

-- Setup runs as the postgres superuser, which bypasses RLS
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@test.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@test.com');

-- Fixed ids, so the requirements below can point at them
insert into public.applications (id, user_id, company, role, source, work_mode, applied_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Nestle', 'Accountant', 'linkedin', 'hybrid', '2026-12-01'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Pepsi', 'Graphic Designer', 'referral', 'on_site', '2026-12-01');

-- updated_at is set to an old date, so a test can see the trigger refresh it
insert into public.application_requirements (application_id, description, match, updated_at) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Payroll', 'no', '2026-12-01 10:00:00+00'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Photoshop', 'no', '2026-12-01 10:00:00+00');

-- Become Alice: the same role and JWT claim a real API request would have
set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';

-- ===== Updates (as Alice) =====

update public.application_requirements set match = 'meets' where description = 'Payroll';

select is(
  (select match from public.application_requirements where description = 'Payroll'),
  'meets',
  'Alice can change the match of her requirement'
);

-- now() is the same for the whole transaction, so the trigger's value matches exactly
select is(
  (select updated_at from public.application_requirements where description = 'Payroll'),
  now(),
  'Changing the match refreshes updated_at'
);

-- Blocked by the column grant (only match can be updated), not by RLS: the row is hers
select throws_ok(
  $$ update public.application_requirements set description = 'Excel' where description = 'Payroll' $$,
  '42501', null,
  'Alice cannot change the text of her requirement'
);

-- ===== RLS (as Alice) =====

select is_empty(
  $$ select id from public.application_requirements where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$,
  'Alice cannot see requirements of Bob''s application'
);

select throws_ok(
  $$ insert into public.application_requirements (application_id, description, match)
     values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Illustrator', 'no') $$,
  '42501', null,
  'Alice cannot add a requirement to Bob''s application'
);

-- Updates and deletes hidden by `using` don't error, they affect 0 rows.
-- So run each as Alice, then check as superuser that Bob's requirement is unchanged.
update public.application_requirements set match = 'meets' where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

reset role;
select is(
  (select match from public.application_requirements where description = 'Photoshop'),
  'no',
  'Alice cannot change the match of Bob''s requirement'
);

set local role authenticated;
delete from public.application_requirements where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

reset role;
select isnt_empty(
  $$ select id from public.application_requirements where application_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' $$,
  'Alice cannot delete requirements of Bob''s application'
);

set local role authenticated;
delete from public.applications where company = 'Nestle';

reset role;
select is_empty(
  $$ select id from public.application_requirements where application_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' $$,
  'Deleting an application deletes its requirements'
);

select * from finish();
rollback;  -- nothing is kept, so every run starts clean
