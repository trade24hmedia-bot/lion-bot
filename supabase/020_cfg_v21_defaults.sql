-- =====================================================================
-- LION BOT · 04/12/2026: ĐỔI GIÁ TRỊ CHUẨN DCA DƯƠNG THEO BOT GOLD V2.1 MỚI (KHÔNG BẮT BUỘC)
--  Chỉ chạy khi phần lớn khách đã cài bot mới. Chạy xong, TK còn bot cũ sẽ hiện "Lệch chuẩn"
--  (và báo nhóm Telegram nội bộ) cho đến khi cập nhật bot.
--  Chỉ sửa ô nào bộ chuẩn đang có; ô không có thì không thêm.
--    DP_DD 1.0 → 0.1 · DP_Step 2.5 → 1.0 · DP_Mul 1.1 → 1.3
--    DP_MaxLot 0.24 × vốn(k) → 0.1 × vốn(k)  (quy đổi: giá trị cũ × 0.1 / 0.24, làm tròn 2 số)
--    DP_CapPct giữ 30.
-- Chạy SAU 019. Chạy lại lần 2 sẽ chia DP_MaxLot thêm lần nữa → CHỈ CHẠY 1 LẦN.
-- =====================================================================

update public.cfg_presets set
  settings = settings
    || case when settings ? 'DP_DD'   then jsonb_build_object('DP_DD', 0.1)   else '{}'::jsonb end
    || case when settings ? 'DP_Step' then jsonb_build_object('DP_Step', 1.0) else '{}'::jsonb end
    || case when settings ? 'DP_Mul'  then jsonb_build_object('DP_Mul', 1.3)  else '{}'::jsonb end
    || case when settings ? 'DP_MaxLot' and (settings ->> 'DP_MaxLot') ~ '^-?[0-9]+(\.[0-9]+)?$'
            then jsonb_build_object('DP_MaxLot', round((settings ->> 'DP_MaxLot')::numeric * 0.1 / 0.24, 2)) else '{}'::jsonb end,
  updated_at = now()
 where settings ?| array['DP_DD', 'DP_Step', 'DP_Mul', 'DP_MaxLot'];

do $$ declare r record; begin
  for r in select account_id from public.acc_config loop perform public.cfg_check(r.account_id); end loop;
end $$;
