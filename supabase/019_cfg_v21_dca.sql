-- =====================================================================
-- LION BOT · 04/12/2026 (bản 1.19.0): Ô THÔNG SỐ BOT GOLD V2.1 (yêu cầu dev 04/12)
--  - Bot bỏ 2 ô DP_TP, DP_Lot; bản thương mại / khách không gửi các ô mới DPE_* , DP_RetPct.
--  - So cài đặt chuẩn: ô nào bot KHÔNG gửi thì bỏ qua (không báo lệch "(không có)").
--    Bản ghi cũ còn DP_TP / DP_Lot vẫn lưu và hiển thị bình thường.
--  - Bỏ DP_TP, DP_Lot khỏi mọi bộ cài đặt chuẩn.
--  - Ô lạ: ingest_config_acc vẫn nhận mọi ô (tối đa 300 ô), không đổi gì.
-- Chạy SAU 018. Chạy lại nhiều lần vẫn an toàn.
-- Đổi giá trị mặc định DP_DD / DP_Step / DP_Mul / DP_MaxLot trong bộ chuẩn: xem file 020 (chạy khi khách đã lên bot mới).
-- =====================================================================

create or replace function public.cfg_check(p_acc uuid) returns void
language plpgsql security definer set search_path = public as $$
declare a public.accounts; v_set jsonb; v_cap numeric; p public.cfg_presets; v_diff jsonb; v_old jsonb; v_txt text;
begin
  select * into a from accounts where id = p_acc;
  select settings into v_set from acc_config where account_id = p_acc;
  if a.id is null or v_set is null then return; end if;
  select to_usd(s.balance, a.currency) into v_cap from account_status s where s.account_id = p_acc;
  select * into p from cfg_presets where enabled and coalesce(v_cap, 0) >= cap_min and (cap_max is null or coalesce(v_cap, 0) < cap_max)
   order by cap_min desc, id limit 1;
  if p.id is not null then
    -- chỉ so các ô bot có gửi: bot bản thương mại không gửi ô ẩn, bot mới không gửi ô đã bỏ
    select jsonb_object_agg(k, jsonb_build_array(v_set -> k, p.settings -> k)) into v_diff
      from jsonb_object_keys(p.settings) k where v_set ? k and not cfg_eq(v_set -> k, p.settings -> k);
  end if;
  select diff into v_old from acc_cfg_check where account_id = p_acc;
  insert into acc_cfg_check (account_id, preset_id, cap_usd, diff, checked_at) values (p_acc, p.id, round(v_cap, 2), v_diff, now())
  on conflict (account_id) do update set preset_id = excluded.preset_id, cap_usd = excluded.cap_usd, diff = excluded.diff, checked_at = now();
  if v_diff is null then
    update acc_alerts set handled_at = now(), handled_by = 'Tự động: đã đúng cài đặt chuẩn', auto_closed = true
     where account_id = p_acc and kind = 'cfg' and handled_at is null;
  elsif v_old is distinct from v_diff then
    select string_agg(k || ': ' || coalesce(v_diff -> k ->> 0, '(không có)') || ' → chuẩn ' || coalesce(v_diff -> k ->> 1, '?'), '; ' order by k) into v_txt
      from jsonb_object_keys(v_diff) k;
    update acc_alerts set handled_at = now(), handled_by = 'Tự động: nội dung lệch đã thay đổi', auto_closed = true
     where account_id = p_acc and kind = 'cfg' and handled_at is null;
    perform alert_raise(p_acc, 'cfg', 'cfg', 'orange', 'Lệch cài đặt chuẩn "' || p.name || '" (' || (select count(*) from jsonb_object_keys(v_diff)) || ' thông số): ' || left(v_txt, 1500));
  end if;
end $$;
revoke all on function public.cfg_check(uuid) from public, anon, authenticated;

-- bỏ 2 ô bot không gửi nữa khỏi bộ chuẩn
update public.cfg_presets set settings = settings - 'DP_TP' - 'DP_Lot', updated_at = now()
 where settings ?| array['DP_TP', 'DP_Lot'];

-- kiểm lại mọi tài khoản (cảnh báo lệch sai sẽ tự đóng)
do $$ declare r record; begin
  for r in select account_id from public.acc_config loop perform public.cfg_check(r.account_id); end loop;
end $$;
