-- Local development seed: runs after the migrations on every `supabase db reset`.
-- Local only: never run against the hosted project.

-- Test user, already confirmed (no email step).
-- Sign in with test@example.com / qwe123.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111111',
  'authenticated',
  'authenticated',
  'test@example.com',
  extensions.crypt('qwe123', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{}',
  now(), now(),
  '', '', '', ''
);

-- Email identity: without this row, sign-in fails with "Invalid login credentials".
insert into auth.identities (
  id, user_id, provider_id, provider, identity_data,
  last_sign_in_at, created_at, updated_at
) values (
  gen_random_uuid(),
  '11111111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111',
  'email',
  '{"sub": "11111111-1111-4111-8111-111111111111", "email": "test@example.com", "email_verified": true}',
  now(), now(), now()
);

-- Applications for the test user: one row per case the table needs to show.
-- Dates are relative to today, so the data stays recent after every reset.
-- No status here: every row starts as 'applied', and the events below change it.
insert into public.applications (
  user_id, company, role, job_url,
  source, source_detail, work_mode, location,
  salary_min, salary_max, salary_currency, salary_source,
  applied_at
) values
  -- salary range in USD; same company as the next row
  ('11111111-1111-4111-8111-111111111111', 'Google', 'Senior Frontend Engineer', 'https://careers.google.com/jobs/123',
   'linkedin', null, 'remote', 'Remote, LATAM only',
   4000, 6000, 'USD', 'posting',
   current_date - 12),

  -- same company again (company suggestions), closed status, no salary
  ('11111111-1111-4111-8111-111111111111', 'Google', 'Full Stack Developer', null,
   'referral', null, 'hybrid', 'Bogotá',
   null, null, null, null,
   current_date - 40),

  -- salary range in COP (big numbers), offer
  ('11111111-1111-4111-8111-111111111111', 'Rappi', 'React Native Developer', 'https://rappi.com/careers/react-native',
   'computrabajo', null, 'on_site', 'Bogotá',
   12000000, 15000000, 'COP', 'interview',
   current_date - 25),

  -- min only ("From USD 3,500"); status applied 20 days ago with no events: ghosted later
  ('11111111-1111-4111-8111-111111111111', 'Mercado Libre', 'Frontend Developer', 'https://careers.mercadolibre.com/jobs/456',
   'indeed', null, 'remote', null,
   3500, null, 'USD', 'posting',
   current_date - 20),

  -- max only ("Up to USD 5,000"); source Other with detail ("Other (InfoJobs)")
  ('11111111-1111-4111-8111-111111111111', 'Globant', 'Node.js Developer', null,
   'other', 'InfoJobs', 'hybrid', 'Medellín',
   null, 5000, 'USD', 'interview',
   current_date - 6),

  -- long company name, long location (truncation), min equal to max, withdrawn
  ('11111111-1111-4111-8111-111111111111', 'Banco de Crédito e Inversiones Latinoamericanas S.A.', 'Full Stack Engineer', null,
   'glassdoor', null, 'on_site', 'Av. Providencia 1234, Piso 8, Santiago de Chile (hybrid after 3 months, 2 days a week)',
   3000, 3000, 'USD', 'posting',
   current_date - 30),

  -- no salary, applied yesterday
  ('11111111-1111-4111-8111-111111111111', 'Vercel', 'Software Engineer', 'https://vercel.com/careers/software-engineer',
   'wellfound', null, 'remote', 'Remote, worldwide',
   null, null, null, null,
   current_date - 1),

  -- COP range from the posting, recent
  ('11111111-1111-4111-8111-111111111111', 'Platzi', 'Next.js Developer', null,
   'getonbrd', null, 'remote', 'Remote, Colombia',
   8000000, 10000000, 'COP', 'posting',
   current_date - 3),

  -- very short company name, no location, rejected
  ('11111111-1111-4111-8111-111111111111', 'Ory', 'Backend Engineer', null,
   'google_jobs', null, 'remote', null,
   null, null, null, null,
   current_date - 18),

  -- USD range heard in the interview
  ('11111111-1111-4111-8111-111111111111', 'Stripe', 'Frontend Engineer', 'https://stripe.com/jobs/listing/frontend-engineer',
   'company_site', null, 'hybrid', 'Remote, Americas',
   7000, 9000, 'USD', 'interview',
   current_date - 9),

  -- recruiter reached out, replied
  ('11111111-1111-4111-8111-111111111111', 'Truora', 'Full Stack Developer', null,
   'recruiter_outreach', null, 'remote', 'Remote, LATAM only',
   null, null, null, null,
   current_date - 5),

  -- applied today
  ('11111111-1111-4111-8111-111111111111', 'Nu', 'Senior React Developer', 'https://nubank.com.br/careers/senior-react',
   'linkedin', null, 'hybrid', 'São Paulo',
   null, null, null, null,
   current_date),

  -- a second Other site ("Other (Torre)")
  ('11111111-1111-4111-8111-111111111111', 'Kavak', 'Frontend Developer', null,
   'other', 'Torre', 'on_site', 'Ciudad de México',
   null, null, null, null,
   current_date - 8);

-- Events: each application is found by company and role, and dates count from the day of applying.
-- The trigger sets each application's status from its latest event.
insert into public.application_events (application_id, type, occurred_at, notes)
select applications.id, event.type, applications.applied_at + event.days_after, event.notes
from (values
  ('Google', 'Senior Frontend Engineer', 'replied', 3, 'Recruiter asked for my availability'),
  ('Google', 'Senior Frontend Engineer', 'interview', 7, 'First call with the recruiter, 30 minutes'),
  ('Google', 'Full Stack Developer', 'replied', 5, null),
  ('Google', 'Full Stack Developer', 'rejected', 14, 'They went with someone more senior'),
  ('Rappi', 'React Native Developer', 'replied', 2, null),
  ('Rappi', 'React Native Developer', 'interview', 6, 'Technical interview'),
  ('Rappi', 'React Native Developer', 'interview', 11, 'Final interview with the team lead'),
  ('Rappi', 'React Native Developer', 'offer', 16, null),
  ('Globant', 'Node.js Developer', 'replied', 4, null),
  ('Banco de Crédito e Inversiones Latinoamericanas S.A.', 'Full Stack Engineer', 'replied', 8, null),
  ('Banco de Crédito e Inversiones Latinoamericanas S.A.', 'Full Stack Engineer', 'withdrawn', 10, 'On-site only, too far'),
  ('Ory', 'Backend Engineer', 'rejected', 9, null),
  ('Stripe', 'Frontend Engineer', 'interview', 6, null),
  ('Truora', 'Full Stack Developer', 'replied', 1, null),
  -- follow-ups and notes don't change the status: these two stay 'applied'
  ('Kavak', 'Frontend Developer', 'follow_up', 7, 'Wrote to the recruiter on LinkedIn'),
  ('Platzi', 'Next.js Developer', 'note', 1, 'Ask about the contract type')
) as event (company, role, type, days_after, notes)
join public.applications
  on applications.company = event.company
  and applications.role = event.role
  and applications.user_id = '11111111-1111-4111-8111-111111111111';

-- Requirements: only four applications have a checklist, the rest show the empty state.
-- Some repeat across applications (React, TypeScript, English B2) for the suggestions later.
-- position spreads created_at, or every row would share now() and have no fixed order.
insert into public.application_requirements (application_id, description, match, created_at)
select
  applications.id,
  checklist.description,
  checklist.match,
  now() - interval '1 hour' + checklist.position * interval '1 second'
from (values
  -- mixed: 5 of 7 met, 1 partial
  ('Google', 'Senior Frontend Engineer', 1, 'React', 'meets'),
  ('Google', 'Senior Frontend Engineer', 2, 'TypeScript', 'meets'),
  ('Google', 'Senior Frontend Engineer', 3, 'Next.js', 'meets'),
  ('Google', 'Senior Frontend Engineer', 4, 'English B2', 'meets'),
  ('Google', 'Senior Frontend Engineer', 5, '4+ years of experience', 'meets'),
  ('Google', 'Senior Frontend Engineer', 6, 'Web accessibility', 'partial'),
  ('Google', 'Senior Frontend Engineer', 7, 'GraphQL', 'no'),
  -- everything met: 3 of 3
  ('Stripe', 'Frontend Engineer', 1, 'React', 'meets'),
  ('Stripe', 'Frontend Engineer', 2, 'TypeScript', 'meets'),
  ('Stripe', 'Frontend Engineer', 3, 'English B2', 'meets'),
  -- nothing fully met: 0 of 2, 1 partial
  ('Rappi', 'React Native Developer', 1, 'Swift', 'no'),
  ('Rappi', 'React Native Developer', 2, 'App Store releases', 'partial'),
  -- long text (wrapping)
  ('Platzi', 'Next.js Developer', 1, 'Experience working with designers and product managers in a remote team, writing clear technical documents and presenting your work every two weeks', 'meets'),
  ('Platzi', 'Next.js Developer', 2, 'Video streaming', 'no')
) as checklist (company, role, position, description, match)
join public.applications
  on applications.company = checklist.company
  and applications.role = checklist.role
  and applications.user_id = '11111111-1111-4111-8111-111111111111';
