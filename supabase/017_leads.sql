-- =====================================================================
-- LION BOT · 30/11/2026 (bản 1.17.0): ĐĂNG KÝ TƯ VẤN + LINK CÔNG KHAI
--  - leads: khách để lại thông tin ở trang Đăng nhập → "Đăng ký tư vấn"
--  - submit_lead(): ai cũng gọi được (chưa đăng nhập), có chặn spam, báo vào nhóm Telegram nội bộ
--  - public_links(): link Telegram/Zalo hiện trên web, quản lý đổi bằng SQL ở cuối file
-- Chạy SAU 016. Chạy lại nhiều lần vẫn an toàn.
-- =====================================================================
create table if not exists public.leads (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null,
  contact    text not null,
  mode       text,          -- copy / ea / chua_biet
  capital    text,
  broker     text,
  lang       text,
  status     text not null default 'new',   -- new / contacted / won / lost
  note       text
);
create index if not exists leads_created_idx on public.leads (created_at desc);
alter table public.leads enable row level security;
drop policy if exists staff_read on public.leads;
create policy staff_read on public.leads for select to authenticated using (public.is_staff());
drop policy if exists admin_write on public.leads;
create policy admin_write on public.leads for update to authenticated using (public.is_staff()) with check (public.is_staff());
grant select, update on public.leads to authenticated;

create or replace function public.submit_lead(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_name text := left(trim(coalesce(p->>'name', '')), 80);
        v_contact text := left(trim(coalesce(p->>'contact', '')), 80);
        v_id bigint;
begin
  if length(v_name) < 2 or length(v_contact) < 5 then raise exception 'Vui lòng nhập họ tên và số điện thoại / Telegram'; end if;
  if (select count(*) from leads where contact = v_contact and created_at > now() - interval '1 day') >= 3
     or (select count(*) from leads where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Bạn đã gửi rồi, đội ngũ sẽ liên hệ sớm';
  end if;
  insert into leads (name, contact, mode, capital, broker, lang)
  values (v_name, v_contact, left(p->>'mode', 20), left(p->>'capital', 40), left(p->>'broker', 60), left(p->>'lang', 5))
  returning id into v_id;
  perform public.tg_internal('<b>LIONBOT · KHÁCH ĐĂNG KÝ TƯ VẤN</b>' || chr(10) ||
    'Họ tên: ' || tg_esc(v_name) || chr(10) || 'Liên hệ: ' || tg_esc(v_contact) || chr(10) ||
    'Cách chạy: ' || tg_esc(coalesce(p->>'mode', '')) || ' · Vốn: ' || tg_esc(coalesce(p->>'capital', '')) ||
    case when coalesce(p->>'broker', '') <> '' then chr(10) || 'Sàn: ' || tg_esc(p->>'broker') else '' end);
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke all on function public.submit_lead(jsonb) from public;
grant execute on function public.submit_lead(jsonb) to anon, authenticated;

create or replace function public.public_links() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'telegram', (select value from bot_config where key = 'public_telegram_url'),
    'zalo', (select value from bot_config where key = 'public_zalo_url'));
$$;
grant execute on function public.public_links() to anon, authenticated;

create or replace function public.leads_list() returns setof public.leads
language sql stable security definer set search_path = public as $$
  select * from leads where public.is_staff() order by created_at desc limit 500;
$$;
grant execute on function public.leads_list() to authenticated;

-- Link Telegram / Zalo hiện trên web. Chưa có link thì nút liên hệ tự ẩn.
-- Đặt link: bỏ dấu -- ở dòng dưới, thay link thật rồi chạy riêng dòng đó.
-- insert into public.bot_config (key, value) values ('public_telegram_url', 'https://t.me/TEN_KENH') on conflict (key) do update set value = excluded.value;
