import { Sun, Moon, Menu, X, KeyRound, ArrowRight } from 'lucide-react';
import { Seal, Svg } from './ui.jsx';
import * as art from './art.js';
import Guide from './Guide.jsx';
import Legal, { LEGAL_TABS } from './Legal.jsx';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { sb, rpc, t, tr, fmt, cls, getLang, setLang, VERSION, authReady, authError } from './lib.js';
import Public from './Public.jsx';
import Branch from './Branch.jsx';
import { News, AlertBanner, useMarketStatus } from './News.jsx';
import { Overview, Accounts, AccountDetail, Tree } from './Portal.jsx';
import Admin from './Admin.jsx';

function useHash() {
  const [h, setH] = useState(() => location.hash.replace(/^#/, '') || '/');
  useEffect(() => { const f = () => setH(location.hash.replace(/^#/, '') || '/'); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return h;
}

function PwInput({ id, value, onChange, auto, label }) {
  const [show, setShow] = useState(false);
  return (
    <label className="field">{label}
      <span style={{ position: 'relative', display: 'block' }}>
        <input id={id} type={show ? 'text' : 'password'} required minLength={8} value={value} onChange={e => onChange(e.target.value)} autoComplete={auto} style={{ paddingRight: 64, width: '100%' }} />
        <button type="button" className="btn sm" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}>{show ? t('hidePw') : t('showPw')}</button>
      </span>
    </label>
  );
}

function Login({ lead }) {
  const [showPw, setShowPw] = useState(false);
  const [mode, setMode] = useState(() => { try { return localStorage.getItem('lb.loginMode') || 'password'; } catch { return 'password'; } });
  const [email, setEmail] = useState(() => { try { return localStorage.getItem('lb.email') || ''; } catch { return ''; } });
  const [pw, setPw] = useState(''); const [state, setState] = useState(''); const [info, setInfo] = useState('');
  const [err, setErr] = useState(() => (authError ? (getLang() === 'en' ? 'Sign-in link failed or expired: ' : 'Link đăng nhập lỗi hoặc đã hết hạn, vui lòng gửi lại: ') + authError : ''));
  const pick = m => { setMode(m); setErr(''); setInfo(''); setState(''); try { localStorage.setItem('lb.loginMode', m); } catch {} };
  const remember = () => { try { localStorage.setItem('lb.email', email.trim().toLowerCase()); } catch {} };
  const submit = async e => {
    e.preventDefault(); setErr(''); setInfo(''); remember();
    if (mode === 'password') {
      setState('sending');
      const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: pw });
      if (error) { setErr(/invalid/i.test(error.message) ? t('badLogin') : error.message); setState(''); }
      else location.hash = '/app';
      return;
    }
    setState('sending');
    const { error } = await sb.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { emailRedirectTo: location.origin + '/', shouldCreateUser: true } });
    if (error) { setErr(error.message); setState(''); } else setState('sent');
  };
  const forgot = async () => {
    setErr(''); setInfo('');
    if (!email.includes('@')) return setErr(t('needEmail'));
    remember();
    const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: location.origin + '/' });
    if (error) setErr(error.message); else setInfo(t('resetSent'));
  };
  if (lead) return <AuthShell><LeadForm /></AuthShell>;
  return (
    <AuthShell>
      <div className="av">
        <div className="row" style={{ gap: 12, marginBottom: 22, flexWrap: 'nowrap' }}><Seal size={56} /><div><h1 style={{ fontSize: 22, lineHeight: '28px', margin: 0, fontWeight: 500 }}>{t('login')}</h1><div className="small muted">{tr('Dành cho khách hàng và đội ngũ Lionbot', 'For Lionbot clients and team')}</div></div></div>
        <div className="seg" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: 18 }}>{[['password', t('tabPassword')], ['link', t('tabLink')]].map(([k, l]) => <button key={k} type="button" className={mode === k ? 'on' : ''} style={{ justifyContent: 'center' }} onClick={() => pick(k)}>{l}</button>)}</div>
        <form className="form" onSubmit={submit}>
          <label>{t('emailLabel')}<input id="login-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="ten@email.com" /></label>
          {mode === 'password' ? <label><span className="row" style={{ justifyContent: 'space-between' }}>{t('password')}<button type="button" className="small" style={{ background: 'none', border: 0, color: 'var(--brand)', cursor: 'pointer', padding: 0 }} onClick={forgot}>{t('forgot')}</button></span>
            <span className="pw"><input id="login-pw" type={showPw ? 'text' : 'password'} required minLength={8} value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" placeholder="••••••••" /><button type="button" onClick={() => setShowPw(!showPw)}>{showPw ? t('hidePw') : t('showPw')}</button></span></label>
            : <div className="small" style={{ padding: '10px 12px', border: '1px solid var(--gold-line)', background: 'var(--gold-faint)', borderRadius: 10, color: 'var(--ink-2)' }}>{t('linkHint')}</div>}
          {err && <div className="neg small">{err}</div>}
          {info && <div className="pill ok" style={{ whiteSpace: 'normal', padding: '10px 12px', borderRadius: 10 }}>{info}</div>}
          {mode === 'link' && state === 'sent' ? <div className="pill ok" style={{ whiteSpace: 'normal', padding: '10px 12px', borderRadius: 10 }}>{t('sent')}</div>
            : <button className="btn pri lg" style={{ width: '100%' }} disabled={state === 'sending'}>{state === 'sending' ? (mode === 'password' ? t('signingIn') : t('loading')) : mode === 'password' ? t('login') : t('sendLink')}<ArrowRight size={16} strokeWidth={1.5} /></button>}
        </form>
        <div className="small" style={{ textAlign: 'center', marginTop: 20, color: 'var(--ink-2)' }}>{tr('Chưa có tài khoản?', 'No account yet?')} <a href="#/login/lead" style={{ fontWeight: 500 }}>{tr('Đăng ký tư vấn', 'Get a consultation')}</a></div>
      </div>
    </AuthShell>
  );
}

// Khung trang đăng nhập: trái = giới thiệu + hình động, phải = thẻ đăng nhập / đăng ký tư vấn
function AuthShell({ children }) {
  const [d, setD] = useState(null);
  useEffect(() => { rpc('public_summary').then(setD).catch(() => {}); }, []);
  art.setTr(tr);
  const cur = d?.months?.[d.months.length - 1];
  const net3 = useMemo(() => art.net(800, 800, 60, 5), []);
  return (
    <div className="auth">
      <section className="side">
        <div className="gridbg" />
        <Svg className="netbg" viewBox="0 0 800 800" preserve="xMidYMid slice" html={net3} />
        <div className="glow" style={{ width: 520, height: 520, left: -120, top: -80, background: 'rgba(233,172,63,.12)' }} />
        <div style={{ position: 'relative', display: 'grid', gap: 18 }}>
          <span className="chip">Lionbot AI · XAU/USD · MT5</span>
          <h2 className="serif" style={{ fontSize: 46, lineHeight: 1.18, margin: 0 }}>{tr('Theo dõi bot AI của bạn', 'Track your AI bot')}<br /><span className="goldtext">{tr('mọi lúc, mọi nơi.', 'anytime, anywhere.')}</span></h2>
          <p className="leadp">{tr('Vốn, lãi/lỗ từng ngày, trạng thái bot do AI giám sát và cảnh báo thị trường của từng tài khoản trong một màn hình.', 'Capital, daily P/L, AI-monitored bot status and market alerts for every account on one screen.')}</p>
        </div>
        <Svg viewBox="0 0 560 250" html={art.loginill()} style={{ width: '100%', position: 'relative' }} />
        <div className="row" style={{ position: 'relative', gap: 28 }}>
          <div><div className="small muted">{tr('Tài khoản đang chạy', 'Accounts running')}</div><div className="num" style={{ fontSize: 22, marginTop: 4 }}>{d?.accounts ?? '—'}</div></div>
          <div><div className="small muted">{tr('Tháng này', 'This month')}</div><div className={'num ' + cls(cur?.pct)} style={{ fontSize: 22, marginTop: 4 }}>{cur?.pct != null ? (cur.pct > 0 ? '+' : '') + fmt(cur.pct) + '%' : '—'}</div></div>
          <div><div className="small muted">{tr('Đồng bộ gần nhất', 'Last sync')}</div><div className="num" style={{ fontSize: 22, marginTop: 4 }}>{d?.updated_at ? new Date(d.updated_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : '—'}</div></div>
        </div>
      </section>
      <section className="main"><div style={{ width: '100%', maxWidth: 420, display: 'grid', gap: 20 }}>
        <div className="card gl authcard">{children}</div>
        <div className="small muted" style={{ textAlign: 'center' }}>{tr('Giao dịch vàng có đòn bẩy, có thể mất vốn.', 'Leveraged gold trading can lose capital.')}</div>
      </div></section>
    </div>
  );
}

// Đăng ký tư vấn: gửi về bảng leads + báo nhóm Telegram nội bộ
function LeadForm() {
  const [f, setF] = useState({ name: '', contact: '', mode: 'copy', capital: '$500 – $1.000', broker: '', ok: false });
  const [state, setState] = useState(''); const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const send = async e => {
    e.preventDefault(); setErr(''); setState('sending');
    try { await rpc('submit_lead', { p: { name: f.name, contact: f.contact, mode: f.mode, capital: f.capital, broker: f.broker, lang: getLang() } }); setState('done'); }
    catch (x) { setErr(x.message); setState(''); }
  };
  if (state === 'done') return <div className="av" style={{ display: 'grid', gap: 14, textAlign: 'center', justifyItems: 'center' }}><Seal size={72} /><h1 style={{ fontSize: 22, margin: 0, fontWeight: 500 }}>{tr('Đã nhận đăng ký', 'Request received')}</h1><div className="small" style={{ color: 'var(--ink-2)' }}>{tr('Đội ngũ Lionbot sẽ liên hệ bạn trong giờ làm việc.', 'The Lionbot team will contact you during business hours.')}</div><a className="btn" href="#/">{tr('Về trang chủ', 'Back to home')}</a></div>;
  return (
    <div className="av">
      <h1 style={{ fontSize: 22, lineHeight: '28px', margin: 0, fontWeight: 500 }}>{tr('Đăng ký tư vấn', 'Get a consultation')}</h1>
      <div className="small muted" style={{ margin: '4px 0 20px' }}>{tr('Đội ngũ liên hệ lại trong giờ làm việc. Tài khoản xem kết quả được tạo sau khi bạn bắt đầu chạy bot.', 'We will reach out during business hours. Your results login is created once your bot is running.')}</div>
      <form className="form" onSubmit={send}>
        <label>{tr('Họ và tên', 'Full name')}<input required minLength={2} value={f.name} onChange={set('name')} placeholder="Nguyễn Văn An" autoComplete="name" /></label>
        <label>{tr('Số điện thoại hoặc Telegram', 'Phone or Telegram')}<input required minLength={5} value={f.contact} onChange={set('contact')} placeholder={tr('0901 234 567 hoặc @username', '+84 901 234 567 or @username')} /></label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>{tr('Cách chạy', 'Setup')}<select value={f.mode} onChange={set('mode')}><option value="copy">Copy trading</option><option value="ea">{tr('EA trên VPS', 'EA on VPS')}</option><option value="chua_biet">{tr('Chưa biết', 'Not sure')}</option></select></label>
          <label>{tr('Vốn dự kiến', 'Planned capital')}<select value={f.capital} onChange={set('capital')}><option>$500 – $1.000</option><option>$1.000 – $5.000</option><option>{tr('Trên $5.000', 'Over $5,000')}</option></select></label>
        </div>
        <label>{tr('Sàn đang dùng', 'Broker you use')} <span className="muted">({tr('không bắt buộc', 'optional')})</span><input value={f.broker} onChange={set('broker')} placeholder="Vantage, GTC…" /></label>
        <label className="chk"><input type="checkbox" required checked={f.ok} onChange={set('ok')} /><span>{tr('Tôi đồng ý để Lionbot liên hệ và hiểu giao dịch vàng có rủi ro mất vốn.', 'I agree to be contacted and understand gold trading carries a risk of loss.')}</span></label>
        {err && <div className="neg small">{err}</div>}
        <button className="btn pri lg" style={{ width: '100%' }} disabled={state === 'sending'}>{state === 'sending' ? t('loading') : tr('Gửi đăng ký', 'Send request')}<ArrowRight size={16} strokeWidth={1.5} /></button>
      </form>
      <div className="small" style={{ textAlign: 'center', marginTop: 18 }}><a href="#/login">← {tr('Quay lại đăng nhập', 'Back to sign in')}</a></div>
    </div>
  );
}

// Đặt / đổi mật khẩu (sau khi vào bằng link email, hoặc từ link "Quên mật khẩu")
function SetPassword({ session }) {
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [err, setErr] = useState(''); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false);
  const had = !!session?.user?.user_metadata?.has_password;
  const save = async e => {
    e.preventDefault(); setErr('');
    if (pw.length < 8) return setErr(t('pwShort'));
    if (pw !== pw2) return setErr(t('pwMismatch'));
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: pw, data: { has_password: true } });
    setBusy(false);
    if (error) return setErr(/reauth|recent/i.test(error.message) ? (getLang() === 'en' ? 'For security, sign out and sign in again with an email link, then change your password.' : 'Vì bảo mật, hãy thoát rồi đăng nhập lại bằng link email, sau đó đổi mật khẩu.') : error.message);
    try { localStorage.setItem('lb.loginMode', 'password'); if (session?.user?.email) localStorage.setItem('lb.email', session.user.email); } catch {}
    setOk(true); setTimeout(() => { location.hash = '/app'; }, 1500);
  };
  return (
    <div className="login wrap"><form className="card" onSubmit={save}>
      <h1 className="h-lg">{had ? t('changePwTitle') : t('setPwTitle')}</h1>
      <p className="muted small" style={{ margin: 0 }}>{session?.user?.email} · {t('setPwHint')}</p>
      <input type="email" value={session?.user?.email || ''} autoComplete="username" readOnly hidden />
      <PwInput id="new-pw" value={pw} onChange={setPw} auto="new-password" label={t('password')} />
      <PwInput id="new-pw2" value={pw2} onChange={setPw2} auto="new-password" label={t('password2')} />
      {err && <div className="neg small">{err}</div>}
      {ok ? <div className="pill ok" style={{ whiteSpace: 'normal', padding: '10px 12px', borderRadius: 10 }}>{t('pwSaved')}</div>
        : <button className="btn pri" disabled={busy}>{busy ? t('loading') : t('savePw')}</button>}
    </form></div>
  );
}

// Nhắc đặt mật khẩu cho người chưa có
function PwNudge({ session }) {
  const [hide, setHide] = useState(() => { try { return sessionStorage.getItem('lb.pwNudge') === '1'; } catch { return false; } });
  if (!session || hide || session.user?.user_metadata?.has_password) return null;
  return (
    <div className="bar">
      <div className="wrap">
        <KeyRound size={16} strokeWidth={1.5} className="muted" />
        <span className="txt">{t('pwNudge')}</span>
        <a className="btn sm pri" href="#/set-password">{t('setPwTitle')}</a>
        <button className="btn sm ghost" onClick={() => { setHide(true); try { sessionStorage.setItem('lb.pwNudge', '1'); } catch {} }}>{t('later')}</button>
      </div>
    </div>
  );
}

export default function App() {
  const hash = useHash();
  const [session, setSession] = useState(null);
  const [me, setMe] = useState(null);
  const [ready, setReady] = useState(false);
  const [, force] = useState(0);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('lb.theme') || 'dark'; } catch { return 'dark'; } });

  useEffect(() => { document.documentElement.dataset.theme = theme; document.documentElement.lang = getLang(); try { localStorage.setItem('lb.theme', theme); } catch {} }, [theme]);
  useEffect(() => {
    authReady.then(() => sb.auth.getSession()).then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  const loadMe = useCallback(async () => { if (!session) { setMe(null); return; } try { setMe(await rpc('portal_me')); } catch { setMe(null); } }, [session]);
  useEffect(() => { loadMe(); }, [loadMe]);

  const mst = useMarketStatus();
  const staff = me && ['admin', 'tech', 'core'].includes(me.role);
  const route = hash.split('/').filter(Boolean);
  const inApp = route[0] === 'app' || route[0] === 'admin';
  useEffect(() => { document.body.classList.toggle('wide', route[0] === 'admin'); }, [route[0]]);
  let page;
  if (!ready) page = <div className="wrap empty">{t('loading')}</div>;
  else if (route[0] === 'news') page = <News key={getLang()} />;
  else if (route[0] === 'legal') page = <Legal key={getLang()} sub={route[1]} />;
  else if (route[0] === 'guide') page = <Guide key={getLang()} slug={route[1]} />;
  else if (route[0] === 'b' && route[1]) page = <Branch token={route[1]} />;
  else if (route[0] === 'set-password') page = session ? <SetPassword session={session} /> : <Login />;
  else if (route[0] === 'login') page = session ? <Redirect to="/app" /> : <Login lead={route[1] === 'lead'} />;
  else if (inApp && !session) page = <Login />;
  else if (route[0] === 'app' && route[1] === 'a' && route[2]) page = <AccountDetail id={route[2]} />;
  else if (route[0] === 'app' && route[1] === 'accounts') page = <Accounts me={me} />;
  else if (route[0] === 'app' && route[1] === 'tree') page = <Tree me={me} />;
  else if (route[0] === 'app') page = <Overview me={me} />;
  else if (route[0] === 'admin') page = staff ? <Admin me={me} sub={route[1] || (me?.role === 'admin' ? 'overview' : me?.role === 'tech' ? 'botmon' : 'accounts')} arg={route[2]} /> : <div className="wrap empty"><b>403</b></div>;
  else page = <Public session={session} />;

  const tab = (href, label) => <a href={'#' + href} className={hash === href || (href !== '/app' && hash.startsWith(href)) ? 'on' : ''}>{label}</a>;
  return (
    <>
      <header className={'top' + (menu ? ' open' : '')}><div className="wrap">
        <a className="logo" href="#/" title="Trang chủ" onClick={() => setMenu(false)}><img src="/logo-128.png" alt="" width="30" height="30" /><b>Lionbot</b></a>
        <nav className="tabs" onClick={() => setMenu(false)}>
          {session && <>{tab('/app', t('overview'))}{tab('/app/accounts', t('accounts'))}</>}
          {tab('/news', t('news'))}
          {tab('/guide', t('guide'))}
          {tab('/legal', tr('Điều khoản', 'Legal'))}
          {(me?.is_leader || staff) && tab('/app/tree', t('tree'))}
          {staff && tab('/admin', t('admin'))}
          {session && <a className="mobile-only" href="#/set-password">{t('changePwTitle')}</a>}
          {session && <a className="mobile-only" href="#/" onClick={e => { e.preventDefault(); sb.auth.signOut().then(() => { location.hash = '/'; }); }}>{t('logout')}</a>}
        </nav>
        <button className="btn sm ghost num" style={{ fontSize: 12 }} onClick={() => { setLang(getLang() === 'vi' ? 'en' : 'vi'); document.documentElement.lang = getLang(); force(x => x + 1); }} aria-label="Language">{getLang() === 'vi' ? 'EN' : 'VI'}</button>
        <button className="btn sm ghost icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t('theme')} title={t('theme')}>{theme === 'dark' ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}</button>
        {session && me && <a href="#/set-password" className="who" title={me.email + ' · ' + t('changePwTitle')}>{t('role_' + (me.role === 'customer' && me.is_leader ? 'leader' : me.role))}</a>}
        {session ? <button className="btn sm ghost hide-sm" onClick={() => sb.auth.signOut().then(() => { location.hash = '/'; })}>{t('logout')}</button>
          : <a className="btn sm pri" href="#/login">{t('login')}</a>}
        <button className="btn sm ghost menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">{menu ? <X size={16} strokeWidth={1.5} /> : <Menu size={16} strokeWidth={1.5} />}</button>
      </div></header>
      {route[0] !== 'set-password' && <PwNudge session={session} />}
      {route[0] !== 'news' && <AlertBanner st={mst} />}
      {page}
      <footer className="site-foot"><div className="wrap">
        <div className="row" style={{ alignItems: 'flex-start', gap: 32 }}>
          <div className="grow" style={{ display: 'grid', gap: 10, minWidth: 0, flex: '1 1 280px' }}>
            <a className="logo" href="#/" style={{ justifySelf: 'start' }}><img src="/logo-128.png" alt="" width="34" height="34" /><b>Lionbot</b></a>
            <span className="small muted" style={{ maxWidth: 380 }}>{tr('Bot vàng AI XAU/USD trên MT5. Tiền nằm trong tài khoản của bạn ở sàn, bot chỉ có quyền giao dịch.', 'AI gold bot for XAU/USD on MT5. Your money stays in your own broker account; the bot can only trade.')}</span>
          </div>
          <nav className="foot-links">
            {LEGAL_TABS.map(([id, vi, en]) => <a key={id} href={'#/legal/' + id}>{tr(vi, en)}</a>)}
            <a href={session ? '#/guide' : '#/login/lead'}>{tr('Liên hệ', 'Contact')}</a>
          </nav>
        </div>
        <p className="small muted" style={{ margin: 0, lineHeight: 1.6 }}>{tr('Cảnh báo rủi ro: giao dịch vàng, ngoại hối và CFD dùng đòn bẩy có rủi ro cao, bạn có thể mất toàn bộ vốn. Kết quả trong quá khứ không bảo đảm kết quả tương lai. Thông tin trên website không phải lời khuyên đầu tư.', 'Risk warning: trading gold, forex and CFDs with leverage is high risk and you may lose all your capital. Past results do not guarantee future results. Nothing on this website is investment advice.')}</p>
        <div className="row small muted" style={{ justifyContent: 'space-between' }}><span>© 2026 Lionbot</span><span className="num">v{VERSION}</span></div>
      </div></footer>
    </>
  );
}

function Redirect({ to }) { useEffect(() => { location.hash = to; }, [to]); return null; }
