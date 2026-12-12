alter table public.applications
  add column source_detail text
    check (source_detail = btrim(source_detail) and char_length(source_detail) between 1 and 100),
  add constraint applications_source_detail
    check (source = 'other' or source_detail is null);
