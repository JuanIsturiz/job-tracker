-- Tests for public.profiles: sign-up trigger, constraints and RLS policies.
-- Run with `pnpm db:test`. Everything runs in one transaction that is rolled back at the end.
begin;
create extension if not exists pgtap with schema extensions;

select plan(13);

-- Setup runs as the postgres superuser, which bypasses RLS.
-- No insert into profiles: the sign-up trigger creates both rows.
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@test.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@test.com');

-- ===== Sign-up trigger =====

select results_eq(
  $$ select weekly_goal, timezone from public.profiles where user_id = '11111111-1111-1111-1111-111111111111' $$,
  $$ values (10, null::text) $$,
  'A new user gets a profile with a goal of 10 and no timezone'
);

-- This file inserts users as postgres, which can write to profiles anyway, so the test above
-- would pass without `security definer`. Real sign-ups use a role that can't, so check it directly.
select is_definer(
  'public', 'create_user_profile', array[]::name[],
  'The sign-up function runs with its owner''s permissions'
);

-- ===== Constraints =====

select throws_ok(
  $$ update public.profiles set weekly_goal = 0 where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '23514', null,
  'A goal of 0 is rejected'
);

select throws_ok(
  $$ update public.profiles set weekly_goal = 101 where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '23514', null,
  'A goal of 101 is rejected'
);

select lives_ok(
  $$ update public.profiles set weekly_goal = 1 where user_id = '11111111-1111-1111-1111-111111111111' $$,
  'A goal of 1 is allowed'
);

select lives_ok(
  $$ update public.profiles set weekly_goal = 100 where user_id = '11111111-1111-1111-1111-111111111111' $$,
  'A goal of 100 is allowed'
);

select throws_ok(
  $$ update public.profiles set timezone = '' where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '23514', null,
  'An empty timezone is rejected (no timezone is null)'
);

-- ===== updated_at =====

-- An update can't set an old updated_at (the trigger replaces it), so insert the row again with one
delete from public.profiles where user_id = '22222222-2222-2222-2222-222222222222';
insert into public.profiles (user_id, updated_at) values
  ('22222222-2222-2222-2222-222222222222', '2026-12-01 10:00:00+00');
update public.profiles set weekly_goal = 20 where user_id = '22222222-2222-2222-2222-222222222222';

select is(
  (select updated_at from public.profiles where user_id = '22222222-2222-2222-2222-222222222222'),
  now(),
  'Changing the profile refreshes updated_at'
);

-- ===== Grants and RLS (as Alice) =====

set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111"}';

select results_eq(
  $$ select user_id from public.profiles $$,
  $$ values ('11111111-1111-1111-1111-111111111111'::uuid) $$,
  'Alice sees only her own profile'
);

-- Only select is granted, so these fail before RLS is checked
select throws_ok(
  $$ insert into public.profiles (user_id) values ('11111111-1111-1111-1111-111111111111') $$,
  '42501', null,
  'Alice cannot add a profile'
);

select throws_ok(
  $$ update public.profiles set weekly_goal = 5 where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '42501', null,
  'Alice cannot change her profile yet'
);

select throws_ok(
  $$ delete from public.profiles where user_id = '11111111-1111-1111-1111-111111111111' $$,
  '42501', null,
  'Alice cannot delete her profile'
);

-- ===== Deleting a user =====

reset role;
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';

select is_empty(
  $$ select user_id from public.profiles where user_id = '11111111-1111-1111-1111-111111111111' $$,
  'Deleting a user deletes their profile'
);

select * from finish();
rollback;  -- nothing is kept, so every run starts clean
