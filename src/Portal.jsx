import { useEffect, useState } from 'react';
import { rpc, t, usd, signedUsd, signed, fmt, cls, vnDate, monthLabel, minsAgo } from './lib.js';
import { tr } from './lib.js';
import { LineArea } from './Charts.jsx';
import { usePeriod, Stamp, Seal } from './ui.jsx';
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
          <td><span className="num">{a.account_mask}</span><div className="small muted">{a.broker || ''} · {a.currency}{a.status === 'stopped' ? ' · ' + tr('Đã dừng', 'Stopped') : ''}</div></td>
          {showCustomer && <td className="c2">{a.customer_name}<div className="small muted">{a.system_name || ''}</div></td>}
          <td className="r num hide-sm">{usd(a.capital_usd)}<div className="small muted">{fmt(a.capital)} {a.currency}</div></td>
          <td className={'r num c3 ' + cls(a.profit_month_usd)}>{signedUsd(a.profit_month_usd)}</td>
          <td className={'r num c4 ' + cls(a.growth_month_pct)}>{pctTxt(a.growth_month_pct)}</td>
          <td className={'r num hide-sm ' + cls(a.profit_total_usd)}>{signedUsd(a.profit_total_usd)}</td>
        </tr>))}
      </tbody></table></div>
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
  const head = <div className="row" style={{ alignItems: 'flex-end' }}><div className="grow" style={{ display: 'grid', gap: 4, minWidth: 0 }}><span className="small muted">{me?.customer?.name || t('overview')}</span><h1 className="h-lg" style={{ margin: 0 }}>{range.label}</h1>{last && <Stamp>{tr('Số liệu đến ', 'Data up to ')}{vnDate(last)}</Stamp>}</div>{scopeUi}{picker}</div>;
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
  let c = 0; const ser = (daily || []).map(r => ({ date: r.date, cum: Math.round((c += Number(r.net_usd) || 0) * 100) / 100 }));
  const list = accs.filter(a => !q || [a.account_mask, a.customer_name, a.broker, a.system_name].join(' ').toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="wrap">
      {head}
      <section className="kpis">
        <div className="kpi"><span className="label">{t('capitalRun')}</span><span className="num-xl">{usd(cap)}</span><span className="sub">{run.length} {t('accounts').toLowerCase()}</span></div>
        <div className="kpi gl kpi-hi"><span className="label">{t('profitPeriod')}</span><span className={'num-xl ' + cls(pn)}>{signedUsd(pn)}</span><span className="sub"><span className={cls(pn)}>{base > 0 ? pctTxt(Math.round(pn / base * 10000) / 100) : '—'}</span> {tr('so với vốn đầu kỳ', 'vs opening capital')}</span></div>
        <div className="kpi"><span className="label">{t('depositPeriod')}</span><span className="num-xl">{usd(dep)}</span><span className="sub">{t('profitAll')}: {signedUsd(sum('profit_total_usd'))}</span></div>
      </section>
      <section className="card"><div className="title">{t('cumPeriod')}</div>
        {ser.length ? <LineArea data={ser} x="date" y="cum" prefix="$" signed /> : <div className="empty">{t('none')}</div>}
      </section>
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
      <div className="row"><h1 className="h-lg grow">{t('accounts')}</h1><label className="field" style={{ width: 'min(280px,100%)' }}><input id="acc-search" type="search" placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} /></label></div>
      {mine.length > 0 && <section className="card"><div className="title">{t('myAccounts')}</div><AccTable rows={mine} /></section>}
      {down.length > 0 && <section className="card"><div className="title">{t('downline')} ({down.length})</div><AccTable rows={down} showCustomer /></section>}
      {!mine.length && !down.length && <div className="card empty"><b>{t('noAccount')}</b></div>}
    </main>
  );
}

export function AccountDetail({ id }) {
  const [accs] = useRpc('portal_accounts', {}, [id]);
  const [series] = useRpc('portal_series', { p_account: id }, [id]);
  const [months] = useRpc('portal_months', { p_account: id }, [id]);
  const [trs] = useRpc('portal_transfers', { p_account: id }, [id]);
  const a = accs?.find(x => x.id === id);
  if (accs && !a) return <main className="wrap"><div className="card empty"><b>404</b></div></main>;
  const bal = (series || []).filter(r => r.balance != null);
  const ago = minsAgo(a?.last_seen);
  return (
    <main className="wrap">
      <a href="#/app/accounts" className="small">{t('back')}</a>
      <section className="card gl acc-head"><div className="row" style={{ gap: 20, flexWrap: 'nowrap' }}><Seal size={96} /><div className="grow" style={{ display: 'grid', gap: 4, minWidth: 0 }}><span className="small muted">{tr('Tài khoản MT5 · Lionbot AI giám sát', 'MT5 account · monitored by Lionbot AI')}</span><h1 className="h-lg num" style={{ margin: 0 }}>{a?.account_mask || '…'}</h1>{a && <span className="small muted">{a.broker} · {a.currency}{a.status === 'stopped' ? ' · ' + tr('Đã dừng', 'Stopped') : ' · ' + tr('đang chạy', 'running')}</span>}</div>{a && !a.is_mine && <span className="ta">{a.customer_name}</span>}</div></section>
      {a && <section className="kpis">
        <div className="kpi"><span className="label">{t('myCapital')}</span><span className="num-xl">{usd(a.capital_usd)}</span><span className="sub">{fmt(a.capital)} {a.currency}</span></div>
        <div className="kpi"><span className="label">{t('profitMonth')}</span><span className={'num-xl ' + cls(a.profit_month_usd)}>{signedUsd(a.profit_month_usd)}</span><span className="sub">{signed(a.profit_month)} {a.currency}</span></div>
        <div className="kpi"><span className="label">{t('growth')}</span><span className={'num-xl ' + cls(a.growth_month_pct)}>{pctTxt(a.growth_month_pct)}</span></div>
        <div className="kpi"><span className="label">{t('profitAll')}</span><span className={'num-xl ' + cls(a.profit_total_usd)}>{signedUsd(a.profit_total_usd)}</span>{ago != null && <span className="sub">{t('updated')} {ago < 60 ? ago + ' ' + t('minutesAgo') : vnDate(a.last_seen)}</span>}</div>
      </section>}
      <section className="card"><div className="title">{t('balanceChart')} ({a?.currency || ''})</div>
        {bal.length > 1 ? <LineArea data={bal} x="date" y="balance" /> : <div className="empty">{t('none')}</div>}
      </section>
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
