-- =====================================================================
-- LION BOT · 30/11/2026 (bản 1.18.0): "SỨC KHỎE TÀI KHOẢN" CHO TRANG CHI TIẾT TÀI KHOẢN
--  portal_health(id): DD hiện tại, DD lớn nhất tháng, lệnh đang mở, lãi/lỗ đang mở,
--  cài đặt có đúng chuẩn không, ngày hết hạn VPS. Chỉ trả về tài khoản người xem được phép xem.
-- Chạy SAU 017. Chạy lại nhiều lần vẫn an toàn.
-- =====================================================================
create or replace function public.portal_health(p_account uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'dd_now', s.dd_pct, 'positions', s.positions, 'floating', s.floating, 'equity', s.equity, 'balance', s.balance, 'at', s.received_at,
    'dd_max_month', (select max(h.dd_pct) from acc_status_hist h where h.account_id = a.id
                       and h.ts >= date_trunc('month', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'),
    'cfg_ok', case when c.account_id is null then null else coalesce(c.diff, '{}'::jsonb) = '{}'::jsonb end,
    'vps_end', v.end_date)
  from accounts a
  left join account_status s on s.account_id = a.id
  left join acc_cfg_check c on c.account_id = a.id
  left join vps v on v.id = a.vps_id
  where a.id = p_account and a.customer_id in (select public.visible_customer_ids());
$$;
grant execute on function public.portal_health(uuid) to authenticated;
