-- Existing admins keep access until a TOTP factor is verified.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.administrator_roles where id=auth.uid())
    and (coalesce(auth.jwt()->>'aal','aal1')='aal2' or not exists(
      select 1 from auth.mfa_factors
      where user_id=auth.uid() and status='verified' and factor_type='totp'
    ))
$$;

create function public.admin_mfa_ready() returns boolean
language sql stable security invoker set search_path='' as $$
  select public.is_admin()
$$;
revoke all on function public.admin_mfa_ready() from public,anon;
grant execute on function public.admin_mfa_ready() to authenticated;
