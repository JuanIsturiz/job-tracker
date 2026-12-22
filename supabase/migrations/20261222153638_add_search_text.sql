alter table public.applications
  add column search_text text
  generated always as (
    regexp_replace(
      normalize(
        company || E'\n' ||
        role || E'\n' ||
        coalesce(location, ''),
        NFD
      ),
      '[\u0300-\u036f]', '', 'g'
    )
  ) stored;
