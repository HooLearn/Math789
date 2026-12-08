-- =====================================================================
--  حذف امن دانش‌آموز / نتایج توسط معلم (فقط کلاس‌های خودِ همان معلم)
--  Teacher-scoped deletion for riazi_789-online
--
--  اجرا: Supabase → SQL Editor → paste → Run.  (چندبار اجرا کردنش بی‌خطر است)
--  ابتدا روی یک پروژه‌ی آزمایشی امتحان کنید.
--
--  امنیت: حذف فقط از طریق دو تابع زیر انجام می‌شود. هر تابع داخل پایگاه داده
--  بررسی می‌کند که کلاسِ آن دانش‌آموز متعلق به همان معلمِ واردشده (auth.uid()) باشد.
--  مرورگر نمی‌تواند این بررسی را دور بزند. کلاس بدون «مالک» برای هیچ‌کس قابل حذف نیست.
-- =====================================================================

-- 1) مالک کلاس -------------------------------------------------------
alter table public.classes add column if not exists owner uuid default auth.uid();

-- مالک را همیشه خودِ سرور تعیین می‌کند و بعداً قابل تغییر نیست
create or replace function public.classes_owner_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null then new.owner := auth.uid(); end if;
  elsif new.owner is distinct from old.owner and auth.uid() is not null then
    raise exception 'owner is immutable' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists classes_owner_guard on public.classes;
create trigger classes_owner_guard before insert or update of owner on public.classes
  for each row execute function public.classes_owner_guard();

-- ⚠️ کلاس‌هایی که از قبل ساخته‌اید مالک ندارند (null) و تا مالک‌دار نشوند
--    «حذف» برایشان کار نمی‌کند (حالت امن). مالک را این‌طور بگذارید:
--    ۱) Authentication → Users → شناسه‌ی (UUID) حساب معلم را کپی کنید
--    ۲) خط زیر را با UUID واقعی اجرا کنید:
--
--    update public.classes set owner = '00000000-0000-0000-0000-000000000000' where code = 'N8A';

-- 2) دفتر ثبت حذف‌ها (فقط شناسه و تعداد؛ نام دانش‌آموز نگه داشته نمی‌شود) --
create table if not exists public.deletion_log (
  id              bigint generated always as identity primary key,
  at              timestamptz not null default now(),
  teacher         uuid not null,
  class_code      text,
  student_id      text,
  action          text not null,
  results_deleted integer not null default 0
);
alter table public.deletion_log enable row level security;   -- بدون policy: از API دیده نمی‌شود
revoke all on public.deletion_log from anon, authenticated;

-- 3) حذف نتایج یک دانش‌آموز ---------------------------------------------
create or replace function public.teacher_delete_results(p_student text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_id    public.students.id%type;
  v_class text;
  v_n     integer;
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode = '42501'; end if;

  select s.id, s.class_code into v_id, v_class
  from public.students s
  join public.classes c on c.code = s.class_code
  where s.id::text = p_student and c.owner = auth.uid();

  if v_id is null then raise exception 'not allowed' using errcode = '42501'; end if;

  delete from public.results where student_id = v_id;
  get diagnostics v_n = row_count;

  insert into public.deletion_log(teacher, class_code, student_id, action, results_deleted)
  values (auth.uid(), v_class, v_id::text, 'results', v_n);
  return v_n;
end $$;

-- 4) حذف دانش‌آموز و همه‌ی نتایجش ----------------------------------------
create or replace function public.teacher_delete_student(p_student text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_id    public.students.id%type;
  v_class text;
  v_n     integer;
begin
  if auth.uid() is null then raise exception 'not allowed' using errcode = '42501'; end if;

  select s.id, s.class_code into v_id, v_class
  from public.students s
  join public.classes c on c.code = s.class_code
  where s.id::text = p_student and c.owner = auth.uid();

  if v_id is null then raise exception 'not allowed' using errcode = '42501'; end if;

  delete from public.results  where student_id = v_id;
  get diagnostics v_n = row_count;
  delete from public.students where id = v_id;

  insert into public.deletion_log(teacher, class_code, student_id, action, results_deleted)
  values (auth.uid(), v_class, v_id::text, 'student', v_n);
  return v_n;
end $$;

-- 5) مجوز اجرا: فقط معلمِ واردشده (نه مهمان/anon) -------------------------
revoke all on function public.teacher_delete_results(text) from public, anon, authenticated;
revoke all on function public.teacher_delete_student(text) from public, anon, authenticated;
grant execute on function public.teacher_delete_results(text) to authenticated;
grant execute on function public.teacher_delete_student(text) to authenticated;

-- ---------------------------------------------------------------------
-- آزمایش بعد از اجرا (در Terminal، با توکن یک معلم):
--   curl -X POST "$SB/rest/v1/rpc/teacher_delete_results" \
--     -H "apikey: $KEY" -H "Authorization: Bearer $TEACHER_JWT" \
--     -H "Content-Type: application/json" -d '{"p_student":"<id>"}'
--   بدون توکن (فقط apikey) باید «permission denied» بدهد؛
--   با توکن معلمِ دیگر باید «not allowed» بدهد.
-- ---------------------------------------------------------------------
