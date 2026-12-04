import { useEffect, useState } from 'react';
import { rpc, t, usd, signedUsd, signed, fmt, cls, vnDate, monthLabel, minsAgo } from './lib.js';
import { tr } from './lib.js';
import { LineArea } from './Charts.jsx';
import { usePeriod, Stamp, Seal } from './ui.jsx';
import { useMemo } from 'react';
import { Download, Check, Server } from 'lucide-react';
import { Link2 } from 'lucide-react';

function useRpc(name, args, deps) {
  const [data, setData] = useState(null); const [err, setErr] = useState('');
  useEffect(() => { let on = true; setErr(''); rpc(name, args).then(d => on && setData(d)).catch(e => on && setErr(e.message)); return () => { on = false; }; }, deps); // eslint-disable-line
  return [data, err];
}

const pctTxt = v => (v == null ? '—' : (v > 0 ? '+' : '') + fmt(v) + '%');

function AccTable({ rows, showCustomer }) {
  return (
    <div className="tbl"><table className="cards">
      <thead><tr><th>{t('accounts')}</th>{showCustomer && <th>{t('customer')}</th>}<th className="r">{t('capitalCol')}</th><th className="r">{t('profitMonth')}</th><th className="r">%</th><th className="r">{t('profitAll')}</th></tr></thead>
      <tbody>{rows.map(a => (
        <tr key={a.id} className="click" onClick={() => { location.hash = '/app/a/' + a.id; }}>
          <td><span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><span className="dot" style={{ background: a.status === 'stopped' ? 'var(--ink-muted)' : minsAgo(a.last_seen) != null && minsAgo(a.last_seen) <= 15 ? 'var(--profit)' : 'var(--warn)', boxShadow: a.status !== 'stopped' && minsAgo(a.last_seen) != null && minsAgo(a.last_seen) <= 15 ? '0 0 8px var(--profit)' : 'none' }} /><span className="num">{a.account_mask}</span>{a.is_mine && showCustomer !== undefined && <span className="pill brand">{tr('Của bạn', 'Yours')}</span>}</span><div className="small muted">{a.broker || ''} · {a.currency}{a.status === 'stopped' ? ' · ' + tr('Đã dừng', 'Stopped') : ''}</div></td>
          {showCustomer && <td className="c2">{a.customer_name}<div className="small muted">{a.system_name || ''}</div></td>}
          <td className="r num hide-sm">{usd(a.capital_usd)}<div className="small muted">{fmt(a.capital)} {a.currency}</div></td>
          <td className={'r num c3 ' + cls(a.profit_month_usd)}>{signedUsd(a.profit_month_usd)}</td>
          <td className={'r num c4 ' + cls(a.growth_month_pct)}>{pctTxt(a.growth_month_pct)}<span className="hide-sm" style={{ display: 'block', height: 4, borderRadius: 2, background: 'var(--surface-300)', marginTop: 6, marginLeft: 'auto', width: 72, overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: Math.min(100, Math.abs(Number(a.growth_month_pct) || 0) * 5) + '%', background: Number(a.growth_month_pct) >= 0 ? 'var(--profit)' : 'var(--loss)', marginLeft: Number(a.growth_month_pct) >= 0 ? 0 : 'auto' }} /></span></td>
          <td className={'r num hide-sm ' + cls(a.profit_total_usd)}>{signedUsd(a.profit_total_usd)}</td>
        </tr>))}
      </tbody></table></div>
  );
}

function Heat({ rows }) {
  const [sel, setSel] = useState(null);
  if (!rows.length) return <div className="empty">{t('none')}</div>;
  const map = Object.fromEntries(rows.map(r => [r.date, Number(r.net_usd) || 0]));
  const lastD = new Date(rows[rows.length - 1].date + 'T00:00:00'), first = new Date(lastD.getFullYear(), lastD.getMonth(), 1);
  const days = new Date(lastD.getFullYear(), lastD.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
  const mx = Math.max(1, ...rows.map(r => Math.abs(Number(r.net_usd) || 0)));
  const iso = d => `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const cur = sel && map[sel] !== undefined ? sel : rows[rows.length - 1].date;
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="heat">{[tr('T2', 'Mo'), tr('T3', 'Tu'), tr('T4', 'We'), tr('T5', 'Th'), tr('T6', 'Fr'), tr('T7', 'Sa'), 'CN'].map(x => <span key={x} className="small muted" style={{ textAlign: 'center' }}>{x}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => { const k = iso(i + 1), v = map[k]; const o = v === undefined ? 0 : Math.min(1, Math.abs(v) / mx) * 0.8 + 0.15;
          return <button type="button" key={k} className={'hd' + (k === cur ? ' on' : '')} disabled={v === undefined} onClick={() => setSel(k)} title={v === undefined ? '' : signedUsd(v)}
            style={{ background: v === undefined ? 'transparent' : v > 0 ? `rgba(47,191,134,${o})` : v < 0 ? `rgba(240,86,110,${o})` : 'var(--surface-000)', color: v !== undefined && Math.abs(v) / mx > 0.45 ? '#08080a' : undefined }}>{i + 1}</button>; })}
      </div>
      <div className="card" style={{ padding: '12px 14px', background: 'var(--surface-200)', gap: 2 }}><span className="small muted">{vnDate(cur)}</span><span className={'num ' + cls(map[cur])} style={{ fontSize: 18 }}>{signedUsd(map[cur])}</span></div>
    </div>
  );
}

export function Overview({ me }) {
  const [range, picker] = usePeriod();
  const [scope, setScope] = useState(() => (me?.customer || me?.is_leader ? 'mine' : 'all'));
  const [accs, err] = useRpc('portal_period', { p_from: range.from, p_to: range.to, p_scope: scope }, [range.from, range.to, scope]);
  const [daily] = useRpc('portal_daily', { p_from: range.from, p_to: range.to, p_scope: scope }, [range.from, range.to, scope]);
  const [q, setQ] = useState('');
  const scopeUi = <div className="seg">{[['all', t('scopeAll')], ['mine', t('scopeMine')]].map(([k, l]) => <button key={k} type="button" className={scope === k ? 'on' : ''} onClick={() => setScope(k)}>{l}</button>)}</div>;
  const last = daily?.length ? daily[daily.length - 1].date : null;
  const head = <div className="row" style={{ alignItems: 'flex-end', position: 'relative' }}><div className="grow" style={{ display: 'grid', gap: 6, minWidth: 0 }}><span className="small muted">{me?.customer?.name || t('overview')}</span><h1 className="serif" style={{ margin: 0, fontSize: 'clamp(28px,3vw,38px)', lineHeight: 1.2 }}>{range.label}</h1><span className="small row" style={{ gap: 8, color: 'var(--ink-2)' }}><span className="live" style={{ background: 'var(--profit)', color: 'var(--profit)' }} />{tr('Lionbot AI giám sát', 'Monitored by Lionbot AI')}{last && <> · {tr('số liệu đến ', 'data up to ')}{vnDate(last)}</>}</span></div>{scopeUi}{picker}</div>;
  if (err) return <main className="wrap">{head}<div className="card neg">{err}</div></main>;
  if (!accs) return <main className="wrap">{head}<div className="empty">{t('loading')}</div></main>;
  if (!accs.length) return (
    <main className="wrap">{head}<div className="card empty"><b>{t('noAccount')}</b><span>{t('noAccountHint')}</span>
      {scope === 'mine' && <button className="btn pri" onClick={() => setScope('all')}>{t('scopeAll')} →</button>}</div></main>
  );
  const run = accs.filter(a => a.status !== 'stopped');
  const sum = (k, l = accs) => l.reduce((s, a) => s + (Number(a[k]) || 0), 0);
  const u = (v, a) => (a.currency === 'USC' ? Number(v || 0) / 100 : Number(v || 0));
  const cap = sum('capital_usd', run), pn = sum('profit_usd');
  const base = accs.reduce((s, a) => s + u(a.start_balance, a) + u(a.deposit, a), 0);
  const dep = accs.reduce((s, a) => s + u(a.deposit, a), 0);
  const upD = (daily || []).filter(r => Number(r.net_usd) > 0).length, dnD = (daily || []).filter(r => Number(r.net_usd) < 0).length;
  let c = 0; const ser = (daily || []).map(r => ({ date: r.date, cum: Math.round((c += Number(r.net_usd) || 0) * 100) / 100 }));
  const list = accs.filter(a => !q || [a.account_mask, a.customer_name, a.broker, a.system_name].join(' ').toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="wrap">
      {head}
      <section className="kpis kpis4">
        <div className="kpi gl kpi-hi"><span className="label">{t('profitPeriod')}</span><span className={'num-xl ' + cls(pn)} style={{ fontSize: 'clamp(24px,2.8vw,34px)' }}>{signedUsd(pn)}</span><span className="sub"><span className={cls(pn)}>{base > 0 ? pctTxt(Math.round(pn / base * 10000) / 100) : '—'}</span> {tr('so với vốn đầu kỳ và tiền nạp', 'vs opening capital plus deposits')}</span></div>
        <div className="kpi"><span className="label">{t('capitalRun')}</span><span className="num-xl">{usd(cap)}</span><span className="sub">{run.length} {t('accounts').toLowerCase()}</span></div>
        <div className="kpi"><span className="label">{tr('Ngày lãi / ngày lỗ', 'Up / down days')}</span><span className="num-xl"><span className="pos">{upD}</span> <span className="muted">/</span> <span className="neg">{dnD}</span></span><span className="sub" style={{ display: 'block' }}><span style={{ display: 'block', height: 6, borderRadius: 3, background: 'var(--surface-300)', overflow: 'hidden', marginTop: 6 }}><span style={{ display: 'block', height: '100%', width: (upD + dnD ? upD / (upD + dnD) * 100 : 0) + '%', background: 'var(--profit)' }} /></span></span></div>
        <div className="kpi"><span className="label">{t('depositPeriod')}</span><span className="num-xl">{usd(dep)}</span><span className="sub">{t('profitAll')}: {signedUsd(sum('profit_total_usd'))}</span></div>
      </section>
      <div className="grid-ov">
        <section className="card"><div className="row"><div className="title grow">{t('cumPeriod')}</div>{ser.length > 0 && <span className="small muted num">{vnDate(ser[0].date).slice(0, 5)} – {vnDate(ser[ser.length - 1].date).slice(0, 5)}</span>}</div>
          {ser.length ? <LineArea data={ser} x="date" y="cum" prefix="$" signed height={300} /> : <div className="empty">{t('none')}</div>}
        </section>
        <section className="card" style={{ alignContent: 'start' }}><div className="title">{tr('Lịch lãi theo ngày', 'Daily P/L calendar')}</div><Heat rows={daily || []} /></section>
      </div>
      <section className="card">
        <div className="row"><div className="title grow">{t('myAccounts')} ({run.length})</div>
          <label className="field" style={{ width: 'min(260px,100%)' }}><input id="ov-search" type="search" placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} /></label></div>
        <div className="tbl"><table className="cards">
          <thead><tr><th>{t('accounts')}</th><th>{t('customer')} / {t('branch')}</th><th className="r">{t('capitalCol')}</th><th className="r">{t('profitPeriod')}</th><th className="r">%</th><th className="r">{t('profitAll')}</th></tr></thead>
          <tbody>{list.map(a => (
            <tr key={a.id} className={a.can_open ? 'click' : ''} onClick={() => { if (a.can_open) location.hash = '/app/a/' + a.id; }}>
              <td><span className="num">{a.account_mask}</span>{a.is_mine && scope === 'all' && <span className="ta">{tr('Của bạn', 'Yours')}</span>}<div className="small muted">{a.broker || ''} · {a.currency}{a.status === 'stopped' ? ' · ' + tr('Đã dừng', 'Stopped') : ''}</div></td>
              <td className="c2">{a.customer_name || <span className="muted">{t('hidden')}</span>}<div className="small muted">{a.system_name || ''}</div></td>
              <td className="r num hide-sm">{usd(a.capital_usd)}{a.currency === 'USC' && <div className="small muted">{fmt(a.capital)} USC</div>}</td>
              <td className={'r num c3 ' + cls(a.profit_usd)}>{a.days ? signedUsd(a.profit_usd) : '—'}<div className="small muted">{a.days} {t('days')}</div></td>
              <td className={'r num c4 ' + cls(a.growth_pct)}>{a.days ? pctTxt(a.growth_pct) : '—'}</td>
              <td className={'r num hide-sm ' + cls(a.profit_total_usd)}>{signedUsd(a.profit_total_usd)}</td>
            </tr>))}
          </tbody></table></div>
      </section>
      <p className="disclaimer">{t('disclaimer')}</p>
    </main>
  );
}

export function Accounts({ me }) {
  const [accs, err] = useRpc('portal_accounts', {}, []);
  const [q, setQ] = useState('');
  if (err) return <main className="wrap"><div className="card neg">{err}</div></main>;
  if (!accs) return <main className="wrap"><div className="empty">{t('loading')}</div></main>;
  const f = s => !q || (s.account_mask + ' ' + s.customer_name + ' ' + (s.broker || '') + ' ' + (s.system_name || '')).toLowerCase().includes(q.toLowerCase());
  const mine = accs.filter(a => a.is_mine && f(a)), down = accs.filter(a => !a.is_mine && f(a));
  return (
    <main className="wrap">
      <div className="row" style={{ alignItems: 'flex-end' }}><div className="grow" style={{ display: 'grid', gap: 6 }}><h1 className="serif" style={{ margin: 0, fontSize: 'clamp(28px,3vw,38px)' }}>{t('accounts')}</h1><span className="small row" style={{ gap: 8, color: 'var(--ink-2)' }}><span className="live" style={{ background: 'var(--profit)', color: 'var(--profit)' }} />{accs.filter(a => a.status !== 'stopped' && minsAgo(a.last_seen) != null && minsAgo(a.last_seen) <= 15).length}/{accs.length} {tr('tài khoản đang gửi tín hiệu cho Lionbot AI', 'accounts sending heartbeat to Lionbot AI')}</span></div><label className="field" style={{ width: 'min(280px,100%)' }}><input id="acc-search" type="search" placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} /></label></div>
      {mine.length > 0 && <section className="card"><div className="title">{t('myAccounts')}</div><AccTable rows={mine} /></section>}
      {down.length > 0 && <section className="card"><div className="title">{t('downline')} ({down.length})</div><AccTable rows={down} showCustomer /></section>}
      {!mine.length && !down.length && <div className="card empty"><b>{t('noAccount')}</b></div>}
    </main>
  );
}

function Health({ h, cur }) {
  if (!h) return <section className="card" style={{ alignContent: 'start' }}><div className="title">{tr('Sức khỏe tài khoản', 'Account health')}</div><div className="empty">{t('loading')}</div></section>;
  const lim = 50, ddm = Number(h.dd_max_month) || 0, ddn = Number(h.dd_now) || 0;
  const vpsDays = h.vps_end ? Math.ceil((new Date(h.vps_end) - new Date()) / 864e5) : null;
  const bar = (v, c) => <span style={{ display: 'block', height: 8, borderRadius: 4, background: 'var(--surface-300)', overflow: 'hidden', position: 'relative' }}><span style={{ display: 'block', height: '100%', width: Math.min(100, v / lim * 100) + '%', background: c }} /></span>;
  const col = v => (v < 15 ? 'var(--profit)' : v < 30 ? 'var(--watch)' : 'var(--loss)');
  return (
    <section className="card" style={{ alignContent: 'start', gap: 16 }}>
      <div className="row"><div className="title grow">{tr('Sức khỏe tài khoản', 'Account health')}</div><span className="small muted">Lionbot AI</span></div>
      <div style={{ display: 'grid', gap: 6 }}><div className="row small" style={{ justifyContent: 'space-between' }}><span className="muted">{tr('DD lớn nhất tháng', 'Max DD this month')}</span><span className="num">{fmt(ddm)}%</span></div>{bar(ddm, col(ddm))}</div>
      <div style={{ display: 'grid', gap: 6 }}><div className="row small" style={{ justifyContent: 'space-between' }}><span className="muted">{tr('DD hiện tại', 'Current DD')}</span><span className="num">{fmt(ddn)}%</span></div>{bar(ddn, col(ddn))}</div>
      <div className="row" style={{ gap: 8 }}>
        {h.cfg_ok != null && <span className={'pill ' + (h.cfg_ok ? 'ok' : 'warn')}>{h.cfg_ok ? <Check size={14} strokeWidth={2} /> : null}{h.cfg_ok ? tr('Cài đặt đúng chuẩn', 'Standard settings') : tr('Cài đặt khác chuẩn', 'Off-standard settings')}</span>}
        {vpsDays != null && <span className={'pill ' + (vpsDays > 7 ? 'mut' : 'warn')}><Server size={14} strokeWidth={1.5} />{vpsDays >= 0 ? tr('VPS còn ', 'VPS ') + vpsDays + tr(' ngày', ' days left') : tr('VPS đã hết hạn', 'VPS expired')}</span>}
      </div>
      <div className="ledger">
        <div className="ln"><span className="k">{tr('Lệnh đang mở', 'Open positions')}</span><span className="lead" /><span className="v">{h.positions ?? '—'}</span></div>
        <div className="ln"><span className="k">{tr('Lãi/lỗ đang mở', 'Floating P/L')}</span><span className="lead" /><span className={'v ' + cls(h.floating)}>{h.floating != null ? signed(h.floating) + ' ' + (cur || '') : '—'}</span></div>
        <div className="ln"><span className="k">Equity</span><span className="lead" /><span className="v">{h.equity != null ? fmt(h.equity) : '—'}</span></div>
      </div>
    </section>
  );
}

function Daily({ rows, mask }) {
  const [all, setAll] = useState(false);
  const list = rows.filter(r => r.net_usd != null).slice().reverse();
  if (!list.length) return null;
  const mx = Math.max(1, ...list.map(r => Math.abs(Number(r.net_usd) || 0)));
  const csv = () => {
    const txt = 'date,net_usd,cum_profit_usd,balance\n' + rows.map(r => [r.date, r.net_usd, r.cum_profit_usd, r.balance].join(',')).join('\n');
    const u = URL.createObjectURL(new Blob([txt], { type: 'text/csv' })), el = document.createElement('a');
    el.href = u; el.download = 'lionbot-' + String(mask || 'account').replace(/[^\w]/g, '') + '.csv'; el.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  };
  return (
    <section className="card">
      <div className="row"><div className="title grow">{tr('Kết quả từng ngày', 'Daily results')}</div><button type="button" className="btn sm" onClick={csv}><Download size={14} strokeWidth={1.5} />CSV</button></div>
      <div className="small muted">{tr('Lãi/lỗ RÒNG mỗi ngày = Lợi nhuận + Phí qua đêm + Hoa hồng (khớp dòng "Kết quả lần đóng" trên Telegram; cột "Lợi nhuận" trên bảng bot chưa gồm phí qua đêm).', 'Daily NET P/L = Profit + Swap + Commission (matches "closing result" on Telegram; the bot panel "Profit" column excludes swap).')}</div>
      <div className="tbl"><table><thead><tr><th>{tr('Ngày', 'Date')}</th><th className="r">{tr('Lãi/lỗ ròng', 'Net P/L')}</th><th className="hide-sm" style={{ width: '38%' }} /><th className="r">{tr('Cộng dồn', 'Cumulative')}</th></tr></thead><tbody>
        {(all ? list : list.slice(0, 10)).map(r => { const v = Number(r.net_usd) || 0; return (
          <tr key={r.date}><td className="num">{vnDate(r.date)}</td><td className={'r num ' + cls(v)}>{signedUsd(v)}</td>
            <td className="hide-sm"><span style={{ display: 'flex', height: 8 }}><span style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>{v < 0 && <span style={{ width: Math.abs(v) / mx * 100 + '%', background: 'var(--loss)', borderRadius: '4px 0 0 4px' }} />}</span><span style={{ width: 1, background: 'var(--line-strong)' }} /><span style={{ flex: 1 }}>{v > 0 && <span style={{ display: 'block', height: '100%', width: v / mx * 100 + '%', background: 'var(--profit)', borderRadius: '0 4px 4px 0' }} />}</span></span></td>
            <td className={'r num ' + cls(r.cum_profit_usd)}>{signedUsd(r.cum_profit_usd)}</td></tr>); })}
      </tbody></table></div>
      {list.length > 10 && <button type="button" className="btn sm" style={{ justifySelf: 'start' }} onClick={() => setAll(!all)}>{all ? tr('Thu gọn', 'Show less') : tr('Xem tất cả ', 'Show all ') + list.length + tr(' ngày', ' days')}</button>}
    </section>
  );
}

export function AccountDetail({ id }) {
  const [accs] = useRpc('portal_accounts', {}, [id]);
  const [series] = useRpc('portal_series', { p_account: id }, [id]);
  const [months] = useRpc('portal_months', { p_account: id }, [id]);
  const [trs] = useRpc('portal_transfers', { p_account: id }, [id]);
  const [h] = useRpc('portal_health', { p_account: id }, [id]);
  const a = accs?.find(x => x.id === id);
  if (accs && !a) return <main className="wrap"><div className="card empty"><b>404</b></div></main>;
  const bal = (series || []).filter(r => r.balance != null);
  const ago = minsAgo(a?.last_seen);
  const [ct, setCt] = useState('p');
  return (
    <main className="wrap">
      <a href="#/app/accounts" className="small">{t('back')}</a>
      <section className="card gl acc-head"><div className="row" style={{ gap: 24 }}><span className="hide-sm"><Seal size={120} /></span>
        <div className="grow" style={{ display: 'grid', gap: 6, minWidth: 0 }}><span className="small muted">{tr('Tài khoản MT5 · Lionbot AI giám sát', 'MT5 account · monitored by Lionbot AI')}</span><h1 className="h-lg num" style={{ margin: 0, fontSize: 30 }}>{a?.account_mask || '…'}</h1>
          {a && <span className="small row" style={{ gap: 8, color: 'var(--ink-2)' }}>{a.broker} · {a.currency}{a.is_mine ? '' : ' · ' + a.customer_name}
            {a.status === 'stopped' ? <span className="pill bad">{tr('Đã dừng', 'Stopped')}</span> : <span className="row" style={{ gap: 6, color: ago != null && ago <= 15 ? 'var(--profit)' : 'var(--warn)', border: '1px solid currentColor', borderRadius: 999, padding: '0 10px', flexWrap: 'nowrap' }}><span className="live" style={{ background: 'currentColor', color: 'inherit', width: 6, height: 6 }} />{ago == null ? tr('chưa có tín hiệu', 'no heartbeat yet') : ago <= 15 ? tr('Đang chạy · ', 'Running · ') + ago + ' ' + t('minutesAgo') : tr('Mất tín hiệu ', 'Lost heartbeat ') + (ago < 60 ? ago + ' ' + t('minutesAgo') : vnDate(a.last_seen))}</span>}</span>}</div>
        {a && <div style={{ textAlign: 'right' }}><div className="small muted">{t('profitMonth')}</div><div className={'num ' + cls(a.profit_month_usd)} style={{ fontSize: 30, lineHeight: 1.25, textShadow: '0 0 24px rgba(47,191,134,.3)' }}>{signedUsd(a.profit_month_usd)}</div><div className="small muted">{pctTxt(a.growth_month_pct)} · {tr('vốn', 'capital')} {usd(a.capital_usd)}</div></div>}
      </div></section>
      {a && <section className="kpis">
        <div className="kpi"><span className="label">{t('myCapital')}</span><span className="num-xl">{usd(a.capital_usd)}</span><span className="sub">{fmt(a.capital)} {a.currency}</span></div>
        <div className="kpi"><span className="label">{t('profitMonth')}</span><span className={'num-xl ' + cls(a.profit_month_usd)}>{signedUsd(a.profit_month_usd)}</span><span className="sub">{signed(a.profit_month)} {a.currency}</span></div>
        <div className="kpi"><span className="label">{t('growth')}</span><span className={'num-xl ' + cls(a.growth_month_pct)}>{pctTxt(a.growth_month_pct)}</span></div>
        <div className="kpi"><span className="label">{t('profitAll')}</span><span className={'num-xl ' + cls(a.profit_total_usd)}>{signedUsd(a.profit_total_usd)}</span>{ago != null && <span className="sub">{t('updated')} {ago < 60 ? ago + ' ' + t('minutesAgo') : vnDate(a.last_seen)}</span>}</div>
      </section>}
      <div className="grid-ov">
        <section className="card"><div className="row"><div className="title grow">{ct === 'p' ? tr('Lãi cộng dồn (USD)', 'Cumulative profit (USD)') : t('balanceChart') + ' (' + (a?.currency || '') + ')'}</div>
          <div className="seg">{[['p', tr('Lãi', 'Profit')], ['b', tr('Số dư', 'Balance')]].map(([k, l]) => <button key={k} type="button" className={ct === k ? 'on' : ''} onClick={() => setCt(k)}>{l}</button>)}</div></div>
          {ct === 'p' ? ((series || []).length > 1 ? <LineArea data={series} x="date" y="cum_profit_usd" prefix="$" signed height={300} /> : <div className="empty">{t('none')}</div>)
            : bal.length > 1 ? <LineArea data={bal} x="date" y="balance" height={300} /> : <div className="empty">{t('none')}</div>}
        </section>
        <Health h={h} cur={a?.currency} />
      </div>
      <Daily rows={series || []} mask={a?.account_mask} />
      <div className="grid2">
        <section className="card"><div className="title">{t('months')}</div>
          {months?.length ? <div className="tbl"><table><thead><tr><th>{t('month')}</th><th className="r">{t('startBal')}</th><th className="r">{t('profit')}</th><th className="r">USD</th><th className="r">%</th></tr></thead><tbody>
            {months.map(m => <tr key={m.month}><td className="num">{monthLabel(m.month.slice(0, 7))}</td><td className="r num">{fmt(m.start_balance)}</td><td className={'r num ' + cls(m.net)}>{signed(m.net)}</td><td className={'r num ' + cls(m.net_usd)}>{signedUsd(m.net_usd)}</td><td className={'r num ' + cls(m.pct)}>{pctTxt(m.pct)}</td></tr>)}
          </tbody></table></div> : <div className="empty">{t('none')}</div>}
        </section>
        <section className="card"><div className="title">{t('transfers')}</div>
          {trs?.length ? <div className="tbl"><table><tbody>
            {trs.map((r, i) => <tr key={i}><td className="num">{vnDate(r.date)}</td><td><span className={'pill ' + (r.type === 'deposit' ? 'ok' : 'bad')}>{r.type === 'deposit' ? t('deposit') : t('withdraw')}</span></td><td className="r num">{fmt(r.amount)} {a?.currency}<div className="small muted">{usd(r.amount_usd)}</div></td></tr>)}
          </tbody></table></div> : <div className="empty">{t('none')}</div>}
        </section>
      </div>
      <p className="disclaimer">{t('disclaimer')}</p>
    </main>
  );
}

export function Tree() {
  const [nodes, err] = useRpc('portal_tree', {}, []);
  const [accs] = useRpc('portal_accounts', {}, []);
  const [open, setOpen] = useState(null);
  if (err) return <main className="wrap"><div className="card neg">{err}</div></main>;
  if (!nodes) return <main className="wrap"><div className="empty">{t('loading')}</div></main>;
  const kids = pid => nodes.filter(n => (n.parent_id || null) === (pid || null));
  const walk = pid => { const k = kids(pid); if (!k.length) return null; return <ul>{k.map(n => (
    <li key={n.id}>
      <div className="node" role="button" tabIndex={0} onClick={() => setOpen(open === n.id ? null : n.id)} onKeyDown={e => e.key === 'Enter' && setOpen(open === n.id ? null : n.id)} style={{ cursor: 'pointer' }}>
        <span className="n">{n.name}{n.leader_name && <span className="small muted"> · {t('leader')} {n.leader_name}</span>}</span>
        <span className="s"><span>{t('allAcc')} <b>{n.accounts}</b></span><span>{t('capitalCol')} <b>{usd(n.capital_usd)}</b></span><span>{t('profitMonth')} <b className={cls(n.profit_month_usd)}>{signedUsd(n.profit_month_usd)}</b></span></span>
      </div>
      {open === n.id && accs && <div className="card" style={{ marginTop: 8 }}><AccTable rows={accs.filter(a => a.system_id === n.id)} showCustomer /></div>}
      {walk(n.id)}
    </li>))}</ul>; };
  const roots = nodes.filter(n => !n.parent_id);
  const tot = roots.reduce((s, n) => ({ a: s.a + n.accounts, c: s.c + Number(n.capital_usd), p: s.p + Number(n.profit_month_usd) }), { a: 0, c: 0, p: 0 });
  return (
    <main className="wrap">
      <h1 className="h-lg">{t('treeTitle')}</h1>
      <ShareLinks />
      <section className="kpis">
        <div className="kpi"><span className="label">{t('allAcc')}</span><span className="num-xl">{tot.a}</span></div>
        <div className="kpi"><span className="label">{t('capital')}</span><span className="num-xl">{usd(tot.c)}</span></div>
        <div className="kpi"><span className="label">{t('profitMonth')}</span><span className={'num-xl ' + cls(tot.p)}>{signedUsd(tot.p)}</span></div>
      </section>
      <section className="card tree">{nodes.length ? walk(null) : <div className="empty">{t('none')}</div>}</section>
    </main>
  );
}

// Link chia sẻ nhánh cho trưởng nhánh tự lấy gửi khách
function ShareLinks() {
  const [rows] = useRpc('my_share_links', {}, []);
  const [msg, setMsg] = useState('');
  const on = (rows || []).filter(r => r.enabled && r.has_master);
  if (!on.length) return null;
  const url = tk => location.origin + '/#/b/' + tk;
  const copy = async tk => { try { await navigator.clipboard.writeText(url(tk)); setMsg(tr('Đã chép link', 'Link copied')); } catch { setMsg(url(tk)); } setTimeout(() => setMsg(''), 2500); };
  return (
    <section className="card">
      <div className="row"><div className="title grow row" style={{ gap: 8 }}><Link2 size={16} strokeWidth={1.5} className="muted" />{tr('Link chia sẻ nhánh', 'Branch share link')}</div>{msg && <span className="pill ok">{msg}</span>}</div>
      <p className="small muted" style={{ margin: 0 }}>{tr('Gửi link này cho khách: không cần đăng nhập vẫn xem được hiệu quả tài khoản master của nhánh (số tài khoản được che).', 'Send this link to customers: they can see the branch master account performance without signing in (account number is masked).')}</p>
      <div className="tbl"><table><tbody>{on.map(r => (
        <tr key={r.system_id}><td><b>{r.name}</b><div className="small muted key" style={{ wordBreak: 'break-all' }}>{url(r.token)}</div></td>
          <td className="r"><span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}><button className="btn pri sm" onClick={() => copy(r.token)}>{tr('Chép link', 'Copy link')}</button><a className="btn sm" href={'#/b/' + r.token}>{tr('Xem', 'View')}</a></span></td></tr>))}
      </tbody></table></div>
    </section>
  );
}
