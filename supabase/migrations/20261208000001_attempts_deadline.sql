-- Ujian Akhir (ticket 7.2): the server-enforced time limit of the final exam
-- item `UA` (R3), without a scheduled job.
--
-- (1) `attempts.deadline_at`: stamped by the database on insert, for `UA`
--     only, as `started_at` + the time limit (the database's clock, AD-8; the
--     app never sends it). The time limit is 3600 s unless `app_meta` key
--     `final_exam_time_limit_s` holds another positive integer: the dev
--     project (Preview) may shorten it to test the engine; production keeps
--     no such row. Check: `deadline_at is not null` <=> `item_id = 'UA'`.
-- (2) Grace: a file is accepted while `now() <= deadline_at + 30 s` (the
--     Finish macro's auto-send delay measured by the spike, plus save and
--     upload). `FINAL_EXAM_GRACE_S` in `src/core/services/attempts/deadline.ts`
--     is the same 30.
-- (3) The status fence, extended: `open -> received` is refused (23514,
--     constraint `attempts_deadline`) past deadline + grace; `open -> closed`
--     is allowed only for an attempt with a deadline, past deadline + grace.
-- (4) `close_expired_attempt(uuid)`: the lazy close (no cron, user decision
--     2). The service role calls it when it touches an attempt (status
--     endpoint, submission, Start, Dashboard, Abandon); it moves `open ->
--     closed` only when the deadline + grace has passed, and answers whether
--     the attempt is now closed by time.

alter table public.attempts
  add column deadline_at timestamptz;

alter table public.attempts
  add constraint attempts_deadline_only_ua
    check ((deadline_at is not null) = (item_id = 'UA'));

-- The session and the service role read it; no one is granted to write it.
grant select (deadline_at) on public.attempts to authenticated;

create or replace function public.attempts_stamp_deadline()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_limit_s integer := 3600;
  v_setting text;
begin
  if new.item_id = 'UA' then
    select value into v_setting from public.app_meta where key = 'final_exam_time_limit_s';
    if v_setting ~ '^[1-9][0-9]{0,5}$' then
      v_limit_s := v_setting::integer;
    end if;
    new.deadline_at := new.started_at + make_interval(secs => v_limit_s);
  else
    new.deadline_at := null;
  end if;
  return new;
end;
$$;

revoke execute on function public.attempts_stamp_deadline() from public, anon, authenticated;

create trigger attempts_stamp_deadline
  before insert on public.attempts
  for each row
  execute function public.attempts_stamp_deadline();

-- The fence of migration 20261110000001, with the deadline rules of (3).
-- The 8 edges must still equal `transition()` in `lifecycle.ts`.
create or replace function public.attempts_status_fence()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status is distinct from 'open' then
      raise exception 'attempts.status must be open on insert, not %', new.status
        using errcode = 'check_violation', constraint = 'attempts_status_ad5';
    end if;
    return new;
  end if;

  if new.status is distinct from old.status and (old.status, new.status) not in (
    ('open', 'received'), ('open', 'abandoned'), ('open', 'closed'), ('received', 'graded'),
    ('received', 'grading_failed'), ('received', 'abandoned'), ('grading_failed', 'abandoned'),
    ('grading_failed', 'received')
  ) then
    raise exception 'attempts.status % -> % is not an AD-5 transition', old.status, new.status
      using errcode = 'check_violation', constraint = 'attempts_status_ad5';
  end if;

  if old.status = 'open' and new.status = 'received'
     and old.deadline_at is not null and now() > old.deadline_at + interval '30 seconds' then
    raise exception 'attempts: the time limit has passed'
      using errcode = 'check_violation', constraint = 'attempts_deadline';
  end if;

  if old.status = 'open' and new.status = 'closed'
     and (old.deadline_at is null or now() <= old.deadline_at + interval '30 seconds') then
    raise exception 'attempts: open -> closed only past the deadline and its grace'
      using errcode = 'check_violation', constraint = 'attempts_deadline';
  end if;
  return new;
end;
$$;

revoke execute on function public.attempts_status_fence() from public, anon, authenticated;

-- (4) Lazy close. `true` when the attempt is `closed` and has a deadline
-- (closed by time, now or before); `false` otherwise (no such attempt, no
-- deadline, not yet past deadline + grace, or no longer `open`).
create or replace function public.close_expired_attempt(p_attempt_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_deadline timestamptz;
begin
  select status, deadline_at into v_status, v_deadline
    from public.attempts
    where id = p_attempt_id
    for update;
  if not found or v_deadline is null then
    return false;
  end if;
  if v_status = 'open' and now() > v_deadline + interval '30 seconds' then
    update public.attempts set status = 'closed' where id = p_attempt_id;
    return true;
  end if;
  return v_status = 'closed';
end;
$$;

revoke execute on function public.close_expired_attempt(uuid) from public, anon, authenticated;
grant execute on function public.close_expired_attempt(uuid) to service_role;

update public.app_meta
  set value = '20261208000001', updated_at = now()
  where key = 'schema_version';
