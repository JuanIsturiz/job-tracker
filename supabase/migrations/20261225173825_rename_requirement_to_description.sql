alter table public.application_requirements
  rename column requirement to description;

alter table public.application_requirements
  rename constraint application_requirements_requirement_check to application_requirements_description_check;
