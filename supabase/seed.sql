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
insert into public.applications (
  user_id, company, role, job_url,
  source, source_detail, work_mode, location,
  salary_min, salary_max, salary_currency, salary_source,
  status, applied_at
) values
  -- salary range in USD; same company as the next row
  ('11111111-1111-4111-8111-111111111111', 'Google', 'Senior Frontend Engineer', 'https://careers.google.com/jobs/123',
   'linkedin', null, 'remote', 'Remote, LATAM only',
   4000, 6000, 'USD', 'posting',
   'interviewing', current_date - 12),

  -- same company again (company suggestions), closed status, no salary
  ('11111111-1111-4111-8111-111111111111', 'Google', 'Full Stack Developer', null,
   'referral', null, 'hybrid', 'Bogotá',
   null, null, null, null,
   'rejected', current_date - 40),

  -- salary range in COP (big numbers), offer
  ('11111111-1111-4111-8111-111111111111', 'Rappi', 'React Native Developer', 'https://rappi.com/careers/react-native',
   'computrabajo', null, 'on_site', 'Bogotá',
   12000000, 15000000, 'COP', 'interview',
   'offer', current_date - 25),

  -- min only ("From USD 3,500"); status applied 20 days ago with no events: ghosted later
  ('11111111-1111-4111-8111-111111111111', 'Mercado Libre', 'Frontend Developer', 'https://careers.mercadolibre.com/jobs/456',
   'indeed', null, 'remote', null,
   3500, null, 'USD', 'posting',
   'applied', current_date - 20),

  -- max only ("Up to USD 5,000"); source Other with detail ("Other (InfoJobs)")
  ('11111111-1111-4111-8111-111111111111', 'Globant', 'Node.js Developer', null,
   'other', 'InfoJobs', 'hybrid', 'Medellín',
   null, 5000, 'USD', 'interview',
   'replied', current_date - 6),

  -- long company name, long location (truncation), min equal to max, withdrawn
  ('11111111-1111-4111-8111-111111111111', 'Banco de Crédito e Inversiones Latinoamericanas S.A.', 'Full Stack Engineer', null,
   'glassdoor', null, 'on_site', 'Av. Providencia 1234, Piso 8, Santiago de Chile (hybrid after 3 months, 2 days a week)',
   3000, 3000, 'USD', 'posting',
   'withdrawn', current_date - 30),

  -- no salary, applied yesterday
  ('11111111-1111-4111-8111-111111111111', 'Vercel', 'Software Engineer', 'https://vercel.com/careers/software-engineer',
   'wellfound', null, 'remote', 'Remote, worldwide',
   null, null, null, null,
   'applied', current_date - 1),

  -- COP range from the posting, recent
  ('11111111-1111-4111-8111-111111111111', 'Platzi', 'Next.js Developer', null,
   'getonbrd', null, 'remote', 'Remote, Colombia',
   8000000, 10000000, 'COP', 'posting',
   'applied', current_date - 3),

  -- very short company name, no location, rejected
  ('11111111-1111-4111-8111-111111111111', 'Ory', 'Backend Engineer', null,
   'google_jobs', null, 'remote', null,
   null, null, null, null,
   'rejected', current_date - 18),

  -- USD range heard in the interview
  ('11111111-1111-4111-8111-111111111111', 'Stripe', 'Frontend Engineer', 'https://stripe.com/jobs/listing/frontend-engineer',
   'company_site', null, 'hybrid', 'Remote, Americas',
   7000, 9000, 'USD', 'interview',
   'interviewing', current_date - 9),

  -- recruiter reached out, replied
  ('11111111-1111-4111-8111-111111111111', 'Truora', 'Full Stack Developer', null,
   'recruiter_outreach', null, 'remote', 'Remote, LATAM only',
   null, null, null, null,
   'replied', current_date - 5),

  -- applied today
  ('11111111-1111-4111-8111-111111111111', 'Nu', 'Senior React Developer', 'https://nubank.com.br/careers/senior-react',
   'linkedin', null, 'hybrid', 'São Paulo',
   null, null, null, null,
   'applied', current_date),

  -- a second Other site ("Other (Torre)")
  ('11111111-1111-4111-8111-111111111111', 'Kavak', 'Frontend Developer', null,
   'other', 'Torre', 'on_site', 'Ciudad de México',
   null, null, null, null,
   'applied', current_date - 8);
