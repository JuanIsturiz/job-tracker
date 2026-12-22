-- Tests for public.applications: RLS policies, check constraints and the updated_at trigger.
-- Run with `supabase test db`. Everything runs in one transaction that is rolled back at the end.
begin;
create extension if not exists pgtap with schema extensions;

select plan(28);  -- number of assertions; a crash halfway shows up as a mismatch, not a silent pass

-- Setup runs as the postgres superuser, which bypasses RLS
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@test.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@test.com');

-- user_id is set explicitly: as superuser, auth.uid() is null, so the default wouldn't work
insert into public.applications (user_id, company, role, source, work_mode, applied_at) values
  ('11111111-1111-1111-1111-111111111111', 'Nestle', 'Accountant', 'linkedin', 'hybrid', '2026-12-09'),
  ('22222222-2222-2222-2222-222222222222', 'Pepsi', 'Graphic Designer', 'referral', 'on_site', '2026-11-08');

-- Become Alice: the same role and JWT claim a real API request would have
set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';

-- ===== RLS (as Alice) =====

select results_eq(
  $$ select user_id from public.applications $$,
  $$ values ('11111111-1111-1111-1111-111111111111'::uuid) $$,
  'Alice only sees her own applications'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at)
     values ('22222222-2222-2222-2222-222222222222', 'Coca-cola', 'Front End Developer', 'company_site', 'on_site', '2026-10-07') $$,
  '42501', null,
  'Alice cannot insert an application for Bob'
);

-- The app never sends user_id: default auth.uid() fills it in, and the insert policy must accept it
select lives_ok(
  $$ insert into public.applications (company, role, source, work_mode, applied_at)
     values ('Polar', 'Secretary', 'company_site', 'on_site', '2026-09-06') $$,
  'Alice can insert an application for Alice with default user_id'
);

select results_eq(
  $$ select user_id from public.applications where company = 'Polar' $$,
  $$ values ('11111111-1111-1111-1111-111111111111'::uuid) $$,
  'Default user_id is the signed-in user'
);

-- Updates and deletes on rows hidden by `using` don't error, they affect 0 rows.
-- So run them as Alice, then check as superuser (who can see Bob's row) that nothing changed.
update public.applications set company = 'Mavesa'
  where user_id = '22222222-2222-2222-2222-222222222222';

reset role;
select is(
  (select company from public.applications where user_id = '22222222-2222-2222-2222-222222222222'),
  'Pepsi',
  'Alice cannot update Bob''s application'
);

-- Back to Alice; the JWT claims are still set from above
set local role authenticated;

delete from public.applications where user_id = '22222222-2222-2222-2222-222222222222';

reset role;
select is(
  (select company from public.applications where user_id = '22222222-2222-2222-2222-222222222222'),
  'Pepsi',
  'Alice cannot delete Bob''s application'
);

-- Alice owns Nestle, so `using` lets her touch it; `with check` rejects the new owner (the only RLS case that throws)
set local role authenticated;

select throws_ok(
  $$ update public.applications set user_id = '22222222-2222-2222-2222-222222222222'
  where company = 'Nestle' $$,
  '42501', null,
  'Alice cannot give an application to Bob'
);

-- ===== Check constraints =====
-- Superuser bypasses RLS but not constraints, so no role switching needed.
-- Each row is valid except for the one rule under test, so 23514 can only come from that rule.
reset role;

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at) values
  ('11111111-1111-1111-1111-111111111111', '   ', 'Accountant', 'linkedin', 'hybrid', '2026-12-09') $$,
  '23514', null,
  'Companies cannot have only whitespaces'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at) values
  ('11111111-1111-1111-1111-111111111111', ' Google', 'Accountant', 'linkedin', 'hybrid', '2026-12-09') $$,
  '23514', null,
  'Companies cannot start with whitespaces'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, salary_min, salary_max, salary_currency, salary_source) values
  ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', 1000, 500, 'USD', 'posting') $$,
  '23514', null,
  'salary_max must be greater than salary_min'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, salary_min) values
  ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', 1000) $$,
  '23514', null,
  'A salary needs a currency'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, salary_min, salary_currency) values
  ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', 1000, 'USD') $$,
  '23514', null,
  'Cannot have salary_currency without salary_source'
);

select lives_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'linkedin', 'hybrid', '2026-12-09') $$,
  'Applications without salary are valid'
);

-- ===== source_detail =====
-- Two rules: the column check (trimmed, 1–100 characters) and applications_source_detail
-- (only allowed when source is 'other'). Still superuser here, so RLS doesn't get in the way.

select lives_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, source_detail)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'other', 'hybrid', '2026-12-09', 'InfoJobs') $$,
  'source other and source_detail works fine'
);

select lives_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'other', 'hybrid', '2026-12-09') $$,
  'source other and no source_detail is valid'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, source_detail)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', 'InfoJobs') $$,
  '23514', null,
  'source_detail isn''t allowed unless source is other'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, source_detail)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'other', 'hybrid', '2026-12-09', ' InfoJobs') $$,
  '23514', null,
  'Untrimmed source_detail fails'
);

-- '' = btrim('') is true, so only the length check rejects this
select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, source_detail)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'other', 'hybrid', '2026-12-09', '') $$,
  '23514', null,
  'Empty string source_detail fails'
);

select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, source_detail)
     values ('11111111-1111-1111-1111-111111111111', 'Google', 'Accountant', 'other', 'hybrid', '2026-12-09', repeat('a', 101)) $$,
  '23514', null,
  'source_detail longer than 100 characters fails'
);

-- ===== salary_sort_amount =====
-- Generated column: coalesce(salary_min, salary_max), computed by Postgres on every insert and update.
-- Rows with an amount still need a currency and a source, or the salary constraints throw 23514 first.
insert into public.applications (user_id, company, role, source, work_mode, applied_at, salary_min, salary_max, salary_currency, salary_source) values
  ('11111111-1111-1111-1111-111111111111', 'Bimbo', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', 3000, 4000, 'USD', 'posting'),
  ('11111111-1111-1111-1111-111111111111', 'Toddy', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', null, 5000, 'USD', 'posting'),
  ('11111111-1111-1111-1111-111111111111', 'Savoy', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', null, null, null, null);

select is(
  (select salary_sort_amount from public.applications where company = 'Bimbo'),
  3000,
  'salary_sort_amount is salary_min when both amounts are set'
);

select is(
  (select salary_sort_amount from public.applications where company = 'Toddy'),
  5000,
  'salary_sort_amount falls back to salary_max when there is no salary_min'
);

-- is() compares with IS NOT DISTINCT FROM, so null = null passes (a plain = would give null)
select is(
  (select salary_sort_amount from public.applications where company = 'Savoy'),
  null,
  'salary_sort_amount is null when there is no salary'
);

update public.applications set salary_min = 4500 where company = 'Toddy';

select is(
  (select salary_sort_amount from public.applications where company = 'Toddy'),
  4500,
  'salary_sort_amount is recomputed on update'
);

-- 428C9 = generated_always: a generated column only accepts DEFAULT
select throws_ok(
  $$ insert into public.applications (user_id, company, role, source, work_mode, applied_at, salary_min, salary_currency, salary_source, salary_sort_amount) values
  ('11111111-1111-1111-1111-111111111111', 'Bimbo', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', 3000, 'USD', 'posting', 9999) $$,
  '428C9', null,
  'salary_sort_amount cannot be written directly'
);

-- ===== updated_at trigger =====
-- now() is the transaction start time, so a fresh row already has updated_at = now().
-- Seed an old value instead: getting now() back after the update proves the trigger ran.
insert into public.applications (user_id, company, role, source, work_mode, applied_at, updated_at) values
  ('11111111-1111-1111-1111-111111111111', 'Parmalat', 'Accountant', 'linkedin', 'hybrid', '2026-12-09', '2020-01-01');

update public.applications set company = 'Arturos' where company = 'Parmalat';

select is(
  (select updated_at from public.applications where company = 'Arturos'),
  now(),
  'updated_at is set on update'
);

-- ===== search_text =====
insert into public.applications (user_id, company, role, location, source, work_mode, applied_at) values
  ('11111111-1111-1111-1111-111111111111', 'Łódz', 'Diseñador', 'Bogotá', 'linkedin', 'hybrid', '2026-12-22');

select is(
  (select search_text from public.applications where company = 'Łódz'),
  E'Łodz\nDisenador\nBogota',
  'search_text joins company, role and location without accents'
);

insert into public.applications (user_id, company, role, source, work_mode, applied_at) values
  ('11111111-1111-1111-1111-111111111111', 'Ładz', 'Diseñador', 'linkedin', 'hybrid', '2026-12-22');

select is(
  (select search_text from public.applications where company = 'Ładz'),
  E'Ładz\nDisenador\n',
  'search_text joins company and role without accents without location filled'
);

update public.applications set location = 'Moscú' where company = 'Łódz';

select is(
  (select search_text from public.applications where company = 'Łódz'),
  E'Łodz\nDisenador\nMoscu',
  'search_text joins company, role and location without accents after updating'
);

select * from finish();
rollback;  -- nothing is kept, so every run starts clean
