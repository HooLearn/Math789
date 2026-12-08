-- =====================================================================
--  کنترل پایه‌ی کلاس هنگام ورود دانش‌آموز
--  فقط «پایه‌ی» یک کد کلاس را برمی‌گرداند (نه فهرست کلاس‌ها).
--  اجرا: Supabase → SQL Editor → paste → Run  (چندبار اجرا کردنش بی‌خطر است)
-- =====================================================================
create or replace function public.class_grade(p_code text)
returns integer language sql stable security definer set search_path = '' as $$
  select c.grade::integer from public.classes c where c.code = p_code limit 1
$$;

revoke all on function public.class_grade(text) from public;
grant execute on function public.class_grade(text) to anon, authenticated;

-- (اختیاری ولی توصیه‌شده) فهرست عمومی کلاس‌ها دیگر لازم نیست:
-- revoke execute on function public.list_classes(integer) from anon, authenticated;
-- اگر امضای تابع فرق دارد:  \df public.list_classes   را ببینید.
