import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Moon, TrendingDown, Shuffle, Cpu, Ruler, BellRing, Landmark, KeyRound, ShieldCheck, Users, Server, Send, UserPlus, Smartphone, Plus } from 'lucide-react';
import { sb, rpc, tr, usd, signedUsd, fmt, cls, vnDate } from './lib.js';
import { LineArea } from './Charts.jsx';
import { Seal, Svg, useReveal, stampTime } from './ui.jsx';
import * as art from './art.js';

const I = { size: 16, strokeWidth: 1.5 };
const LV = [['var(--profit)', 'Xanh', 'Green', 'Thị trường bình thường', 'Normal market', 'Bot chạy bình thường', 'Bot runs as usual', '47,191,134', 'green'],
  ['var(--watch)', 'Vàng', 'Yellow', 'Có tin cần chú ý', 'News to watch', 'Bot chạy bình thường, theo dõi thêm', 'Bot runs as usual, keep an eye on it', '226,189,69', 'yellow'],
  ['var(--warn)', 'Cam', 'Orange', 'Tin mạnh hoặc giá giật', 'Strong news or sharp moves', 'Nên giảm vol khoảng 50%, theo dõi DD', 'Consider cutting volume ~50%, watch DD', '245,138,61', 'orange'],
  ['var(--loss)', 'Đỏ', 'Red', 'Tin rất mạnh của Mỹ', 'Major US news', 'Nên tắt bot hoặc giảm vol mạnh', 'Consider pausing the bot or cutting volume hard', '240,86,110', 'red']];
const SCORE = [12, 32, 58, 81];

export function Gauge({ lv, score }) {
  const cx = 120, cy = 130, R = 100, p = a => [cx + R * Math.cos(Math.PI * (1 - a)), cy - R * Math.sin(Math.PI * (1 - a))];
  const ang = ((lv + 0.5) / 4 - 0.5) * 180;
  return (
    <svg viewBox="0 0 240 150" style={{ width: '100%' }} aria-hidden="true">
      {LV.map((l, k) => { const [x0, y0] = p(k / 4 + 0.012), [x1, y1] = p((k + 1) / 4 - 0.012); return <path key={k} d={`M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`} stroke={l[0]} strokeOpacity={k === lv ? 1 : 0.22} strokeWidth="14" fill="none" style={{ transition: 'stroke-opacity .4s' }} />; })}
      {Array.from({ length: 21 }, (_, t) => { const a = t / 20, r1 = R - 14, r2 = R - (t % 5 ? 20 : 26); return <line key={t} x1={cx + r1 * Math.cos(Math.PI * (1 - a))} y1={cy - r1 * Math.sin(Math.PI * (1 - a))} x2={cx + r2 * Math.cos(Math.PI * (1 - a))} y2={cy - r2 * Math.sin(Math.PI * (1 - a))} stroke="var(--line-strong)" />; })}
      <g className="needle2" style={{ transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${ang}deg)` }}><line x1={cx} y1={cy} x2={cx} y2={cy - R + 30} stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" /></g>
      <circle cx={cx} cy={cy} r="7" fill="var(--ink)" />
      <text x={cx} y={cy - 38} textAnchor="middle" style={{ font: typeof score === 'number' ? '500 24px var(--font-mono)' : '600 22px var(--font-sans, sans-serif)', fill: LV[lv][0] }}>{score}</text>
    </svg>
  );
}

function Heartbeat({ k }) {
  let d = 'M0 10'; for (let x = 0; x <= 64; x += 4) { const j = (x / 4 + k * 3) % 11; d += ` L${x},${j === 5 ? 2 : j === 6 ? 17 : 10}`; }
  return <svg width="64" height="20" viewBox="0 0 64 20" aria-hidden="true"><path d={d} stroke="var(--profit)" strokeWidth="1.4" fill="none" className="draw" style={{ '--len': 120, animationDuration: 2 + k * 0.3 + 's' }} /></svg>;
}

export default function Public({ session }) {
  const [d, setD] = useState(null); const [st, setSt] = useState(null); const [brokers, setBrokers] = useState([]); const [links, setLinks] = useState({});
  const [lv, setLv] = useState(null); const [range, setRange] = useState('3'); const [faq, setFaq] = useState(0);
  useEffect(() => {
    rpc('public_summary').then(setD).catch(() => setD({}));
    rpc('market_status').then(setSt).catch(() => {});
    rpc('public_links').then(x => setLinks(x || {})).catch(() => {});
    sb.from('guide_brokers').select('slug,name,logo_url').eq('published', true).order('sort').order('name').then(r => setBrokers(r.data || []));
  }, []);
  art.setTr(tr);
  useReveal(d);
  const series = d?.series || [];
  const months = d?.months || [];
  const cur = months[months.length - 1];
  const daily = useMemo(() => series.map((p, i) => ({ date: p.date, net: i ? Number(p.cum) - Number(series[i - 1].cum) : Number(p.cum) })), [series]);
  const last7 = daily.slice(-7).reverse();
  const mx = Math.max(1, ...last7.map(x => Math.abs(x.net)));
  const monthDays = cur ? daily.filter(x => x.date.slice(0, 7) === String(cur.month).slice(0, 7)) : [];
  const upDays = monthDays.filter(x => x.net > 0).length, dnDays = monthDays.filter(x => x.net < 0).length;
  // biểu đồ: tháng này / 3 tháng / từ đầu, lãi tính lại từ đầu khoảng
  const chart = useMemo(() => {
    if (!series.length) return [];
    let from = series[0].date;
    if (range !== '0') { const dt = new Date(series[series.length - 1].date); dt.setMonth(dt.getMonth() - (range === '1' ? 0 : 2)); dt.setDate(1); from = dt.toISOString().slice(0, 10); }
    const s = series.filter(p => p.date >= from); const i0 = series.indexOf(s[0]); const base = i0 > 0 ? Number(series[i0 - 1].cum) : 0;
    return s.map(p => ({ date: p.date, cum: Math.round((Number(p.cum) - base) * 100) / 100 }));
  }, [series, range]);
  const monthCum = useMemo(() => cur ? series.filter(p => p.date.slice(0, 7) === String(cur.month).slice(0, 7)).map((p, i, a) => ({ date: p.date, cum: Number(p.cum) - (series.indexOf(a[0]) > 0 ? Number(series[series.indexOf(a[0]) - 1].cum) : 0) })) : [], [series, cur]);
  const live = ['green', 'yellow', 'orange', 'red'].indexOf(st?.level);
  const L = lv ?? (live >= 0 ? live : 0);
  const reason = (st?.reasons || [])[0];
  const net1 = useMemo(() => art.net(1440, 760, 90, 7), []), net2 = useMemo(() => art.net(1440, 600, 70, 11), []);
  const steps = [[UserPlus, tr('Mở tài khoản ở sàn', 'Open a broker account'), tr('Đăng ký Vantage, GTC, StarTrader hoặc Valetax qua link Lionbot, xác minh danh tính.', 'Sign up with Vantage, GTC, StarTrader or Valetax through the Lionbot link and verify your identity.'), tr('Khoảng 15 phút', 'About 15 min')],
    [Cpu, tr('Nạp vốn và bật bot AI', 'Fund it and switch on the AI bot'), tr('Nạp tiền vào tài khoản của bạn, chọn copy trading hoặc để kỹ thuật cài EA trên VPS.', 'Deposit into your own account, then choose copy trading or let our team install the EA on a VPS.'), tr('Trong ngày', 'Same day')],
    [Smartphone, tr('Theo dõi kết quả', 'Track the results'), tr('Đăng nhập Lionbot xem vốn, lãi/lỗ từng ngày. Nhận cảnh báo AI qua Telegram.', 'Sign in to see capital and daily P/L. Get AI alerts on Telegram.'), tr('Mỗi ngày', 'Daily')]];
  const faqs = [[tr('Tiền của tôi nằm ở đâu?', 'Where is my money?'), tr('Ở tài khoản sàn đứng tên bạn. Lionbot chỉ có quyền đặt lệnh, không nhận và không rút được tiền.', 'In a broker account in your own name. Lionbot can only place trades; it never receives or withdraws your money.')],
    [tr('Vốn bao nhiêu thì bắt đầu được?', 'How much capital do I need?'), tr('Copy trading từ $500. Với EA trên VPS, đội ngũ tư vấn mức vốn theo bộ thông số chuẩn.', 'Copy trading starts at $500. For the VPS EA, our team advises the capital level for each standard settings profile.')],
    [tr('Chia lợi nhuận tính thế nào?', 'How does profit sharing work?'), tr('Copy trading chia 30% lợi nhuận cho Lionbot, bạn giữ 70%.', 'For copy trading, Lionbot takes 30% of the profit and you keep 70%.')],
    [tr('Khi có tin mạnh bot làm gì?', 'What happens around big news?'), tr('Hệ thống AI chấm điểm tin tức mỗi phút. Khi lên mức Cam hoặc Đỏ, web và kênh Telegram báo ngay kèm lời khuyên giảm vol hoặc tắt bot.', 'The AI system scores news every minute. At Orange or Red, the site and Telegram channel alert you right away with advice to cut volume or pause the bot.')]];
  const tg = links.telegram;
  return (
    <main>
      {/* ===== mở đầu ===== */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="gridbg" />
        <Svg className="netbg" viewBox="0 0 1440 760" preserve="xMidYMid slice" html={net1} style={{ WebkitMaskImage: 'linear-gradient(90deg,rgba(0,0,0,.25),rgba(0,0,0,.35) 45%,#000 75%)', maskImage: 'linear-gradient(90deg,rgba(0,0,0,.25),rgba(0,0,0,.35) 45%,#000 75%)' }} />
        <div className="glow" style={{ width: 620, height: 520, right: -60, top: 40, background: 'rgba(233,172,63,.16)' }} />
        <div className="wrap g2x" style={{ display: 'grid', gridTemplateColumns: '1.05fr .95fr', gap: 56, alignItems: 'center', paddingTop: 72, paddingBottom: 48, position: 'relative' }}>
          <div style={{ display: 'grid', gap: 22 }}>
            <span className="chip"><span className="live" style={{ background: 'var(--profit)', color: 'var(--profit)' }} />{tr('AI giám sát · đồng bộ trực tiếp từ MT5', 'AI-monitored · synced live from MT5')}{d?.accounts ? ` · ${d.accounts} ${tr('tài khoản', 'accounts')}` : ''}</span>
            <h1 className="serif rv" style={{ fontSize: 'clamp(38px,5vw,58px)', lineHeight: 1.14, margin: 0 }}>{tr('Bot vàng AI chạy bằng thuật toán,', 'An AI gold bot run by algorithms,')}<br /><span className="goldtext">{tr('không bằng lời hứa.', 'not by promises.')}</span></h1>
            <p className="leadp rv d1">{tr('Lionbot là bot giao dịch vàng XAU/USD ứng dụng AI: thuật toán EA vào lệnh trên MT5 24/5, hệ thống AI chấm điểm tin tức và giám sát rủi ro từng tài khoản mỗi phút. Kết quả được đồng bộ về đây mỗi ngày, ngày lãi hay ngày lỗ đều hiện đủ.', 'Lionbot is an AI-assisted XAU/USD trading bot: an EA algorithm trades on MT5 24/5 while an AI system scores news and monitors every account’s risk each minute. Results sync here daily — winning and losing days alike.')}</p>
            <div className="rv d2" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a className="btn pri lg" href="#ket-qua" onClick={e => { e.preventDefault(); document.getElementById('ket-qua')?.scrollIntoView({ behavior: 'smooth' }); }}>{tr('Xem kết quả thực tế', 'See live results')}<ArrowRight {...I} /></a>
              {session ? <a className="btn lg" href="#/app">{tr('Vào trang tổng quan', 'Go to overview')}</a> : <a className="btn lg" href="#/login/lead">{tr('Đăng ký tư vấn', 'Get a consultation')}</a>}
            </div>
            <div className="specs rv d3">
              <div><span className="small muted">{tr('Thị trường', 'Market')}</span><b>XAU/USD</b></div>
              <div><span className="small muted">{tr('Công nghệ', 'Tech')}</span><b>AI · MT5 · VPS 24/5</b></div>
              <div><span className="small muted">{tr('Copy trading từ', 'Copy trading from')}</span><b className="num">$500</b></div>
              <div><span className="small muted">{tr('Chia lợi nhuận', 'Profit share')}</span><b className="num">30%</b></div>
            </div>
          </div>
          <div className="card gl rv d1" style={{ padding: 28, boxShadow: '0 30px 80px -30px rgba(0,0,0,.8)' }}>
            <div className="row" style={{ alignItems: 'flex-start', gap: 16, flexWrap: 'nowrap' }}>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="small" style={{ color: 'var(--ink-2)' }}>{tr('Lãi tích lũy tháng ', 'Cumulative P/L, ')}{cur ? String(cur.month).slice(5, 7) + '/' + String(cur.month).slice(0, 4) : ''}</div>
                <div className={'num ' + cls(cur?.net_usd)} style={{ fontSize: 'clamp(32px,3.6vw,46px)', lineHeight: 1.2, marginTop: 8, textShadow: '0 0 32px rgba(47,191,134,.3)' }}>{cur ? signedUsd(cur.net_usd) : '—'}</div>
                {cur?.pct != null && <div className="small muted" style={{ marginTop: 4 }}><span className={cls(cur.pct)}>{(cur.pct > 0 ? '+' : '') + fmt(cur.pct)}%</span> {tr('trên vốn đầu tháng và tiền nạp', 'on opening capital plus deposits')}</div>}
              </div>
              <span className="hide-m"><Seal size={112} /></span>
            </div>
            {monthCum.length > 1 ? <LineArea data={monthCum} x="date" y="cum" prefix="$" signed height={210} /> : <div className="empty">{d ? tr('Chưa đủ dữ liệu tháng này', 'Not enough data this month') : '…'}</div>}
            <div className="ledger">
              <div className="ln"><span className="k">{tr('Vốn đang chạy', 'Capital running')}</span><span className="lead" /><span className="v">{d ? usd(d.capital_usd) : '—'}</span></div>
              <div className="ln"><span className="k">{tr('Đồng bộ gần nhất', 'Last sync')}</span><span className="lead" /><span className="v">{d?.updated_at ? stampTime(d.updated_at).replace(' (GMT+7)', '') : '—'}</span></div>
            </div>
          </div>
        </div>
        {last7.length > 0 && <div style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', overflow: 'hidden', background: 'rgba(255,255,255,.015)', position: 'relative' }}>
          <div className="marq">{[0, 1].map(k => <span key={k} style={{ display: 'flex', gap: 40 }}><span style={{ color: 'var(--brand)' }}>{tr('Kết quả ngày', 'Daily results')}</span>{last7.map(x => <span key={x.date}><span className="muted">{vnDate(x.date).slice(0, 5)}</span>&nbsp; <span className={'num ' + cls(x.net)}>{signedUsd(x.net)}</span></span>)}</span>)}</div>
        </div>}
      </section>

      {/* ===== sàn ===== */}
      {brokers.length > 0 && <section style={{ padding: '36px 0', borderBottom: '1px solid var(--line)' }}><div className="wrap g2x" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 40, alignItems: 'center' }}>
        <div className="small" style={{ color: 'var(--ink-2)', maxWidth: '15rem' }}>{tr('Lionbot chạy được trên các sàn MT5 khách hàng đang dùng', 'Lionbot runs on the MT5 brokers our clients use')}</div>
        <div className="brokers">{brokers.map(b => <a key={b.slug} href={'#/guide/' + b.slug} title={b.name}>{b.logo_url ? <img src={b.logo_url} alt={b.name} /> : b.name}</a>)}</div>
      </div></section>}

      {/* ===== 01 bên trong ===== */}
      <section className="lsec" style={{ borderTop: 0, overflow: 'hidden' }}><div className="wrap">
        <div style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 16 }}>
          <div className="eyebrow rv"><b>01</b>{tr('Công nghệ bên trong Lionbot', 'Inside Lionbot')}</div>
          <h2 className="h2x rv" style={{ maxWidth: '24ch' }}>{tr('Thuật toán vào lệnh, AI giám sát rủi ro mỗi phút', 'Algorithms trade, AI watches the risk every minute')}</h2>
        </div>
        <div className="card gl rv" style={{ marginTop: 48, padding: '12px 12px 0', overflowX: 'auto' }}><Svg viewBox="0 0 1100 430" html={art.engine()} style={{ width: '100%', minWidth: 640, display: 'block' }} /></div>
        <div className="kpis" style={{ marginTop: 16 }}>
          {[['01', tr('AI đọc thị trường', 'AI reads the market'), tr('Giá XAU/USD, tin tức, lịch kinh tế được cập nhật và phân tích liên tục.', 'XAU/USD price, news and the economic calendar are updated and analysed continuously.')],
            ['02', tr('AI chấm điểm rủi ro', 'AI risk scoring'), tr('Mỗi phút ra một mức Xanh / Vàng / Cam / Đỏ kèm lời khuyên xử lý bot.', 'Every minute: a Green / Yellow / Orange / Red level with bot handling advice.')],
            ['03', tr('Thuật toán vào lệnh theo tầng', 'Layered entry algorithm'), tr('EA đặt lệnh theo khoảng giá đã lập trình, thêm lệnh dương khi giá chạy thuận.', 'The EA places orders at programmed price steps and adds positive DCA when price moves in favour.')],
            ['04', tr('Kiểm soát lot và DD', 'Lot and DD control'), tr('Giới hạn lot mỗi lệnh. Tài khoản chạm ngưỡng thì kỹ thuật xử lý ngay.', 'Capped lot per order. Accounts hitting limits are handled by our team right away.')]].map((s, i) =>
            <div key={s[0]} className={'card rv d' + (i % 3)} style={{ alignContent: 'start', gap: 10 }}><span className="num" style={{ color: 'var(--brand)', fontSize: 13 }}>{s[0]}</span><div style={{ fontWeight: 500, fontSize: 16 }}>{s[1]}</div><div className="small" style={{ color: 'var(--ink-2)' }}>{s[2]}</div></div>)}
        </div>
      </div></section>

      {/* ===== 02 tay vs bot ===== */}
      <section className="lsec alt"><div className="wrap">
        <div className="eyebrow rv"><b>02</b>{tr('Vì sao dùng bot AI', 'Why an AI bot')}</div>
        <h2 className="h2x rv" style={{ marginTop: 16, maxWidth: '20ch' }}>{tr('Vàng chạy 23 giờ mỗi ngày. Người thì không.', 'Gold trades 23 hours a day. People don’t.')}</h2>
        <div className="g2x" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 48 }}>
          <div className="card rv" style={{ padding: 28, gap: 20, background: 'radial-gradient(120% 80% at 30% 0%,rgba(240,86,110,.08),transparent 60%),var(--surface-100)' }}>
            <Svg className="ill" viewBox="0 0 480 260" html={art.manual()} />
            <div className="row" style={{ alignItems: 'baseline', gap: 12 }}><span className="serif" style={{ fontSize: 26 }}>{tr('Giao dịch tay', 'Manual trading')}</span><span className="small" style={{ color: 'var(--loss)' }}>{tr('theo cảm xúc', 'driven by emotion')}</span></div>
            <div className="ledger">
              {[[Moon, tr('Thức canh tin Mỹ lúc 20:30, có hôm tới 2 giờ sáng', 'Staying up for US news at 20:30, sometimes until 2am')], [TrendingDown, tr('Gồng lỗ vì tiếc, chốt lời sớm vì sợ', 'Holding losers out of hope, cutting winners out of fear')], [Shuffle, tr('Mỗi ngày một cách vào lệnh', 'A different approach every day')]].map(([Ic, x], i) => <div key={i} className="ln"><Ic {...I} color="var(--loss)" /><span className="k">{x}</span></div>)}
            </div>
          </div>
          <div className="card gl rv d1" style={{ padding: 28, gap: 20 }}>
            <Svg className="ill" viewBox="0 0 480 260" html={art.botill()} />
            <div className="row" style={{ alignItems: 'baseline', gap: 12 }}><span className="serif" style={{ fontSize: 26 }}>Lionbot AI</span><span className="small" style={{ color: 'var(--brand)' }}>{tr('theo thuật toán', 'driven by algorithms')}</span></div>
            <div className="ledger">
              {[[Cpu, tr('Thuật toán đọc giá liên tục, vào lệnh theo tầng giá đã lập trình', 'The algorithm reads price non-stop and enters at programmed levels')], [Ruler, tr('Giới hạn lot từng lệnh, cùng một bộ quy tắc mỗi ngày', 'Capped lot size, the same rule set every day')], [BellRing, tr('AI cảnh báo trước khi có tin mạnh', 'AI alerts you ahead of high-impact news')]].map(([Ic, x], i) => <div key={i} className="ln"><Ic {...I} color="var(--brand)" /><span className="k" style={{ color: 'var(--ink)' }}>{x}</span></div>)}
            </div>
          </div>
        </div>
      </div></section>

      {/* ===== 03 kết quả ===== */}
      <section className="lsec" id="ket-qua"><div className="wrap g2x" style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 56, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 18, position: 'sticky', top: 96 }}>
          <div className="eyebrow rv"><b>03</b>{tr('Kết quả giao dịch', 'Trading results')}</div>
          <h2 className="h2x rv">{tr('Đồng bộ từ MT5 mỗi ngày. Ngày lỗ vẫn hiện.', 'Synced from MT5 every day. Losing days included.')}</h2>
          <p className="leadp rv">{tr('Số liệu lấy thẳng từ MT5 của từng tài khoản lúc chốt ngày rồi cộng thành số tổng. Không chọn lọc ngày đẹp.', 'Figures come straight from each account’s MT5 at day close and are summed. No cherry-picking.')}</p>
          <div className="rv" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="card" style={{ padding: 18, gap: 6 }}><div className="small" style={{ color: 'var(--ink-2)' }}>{tr('Tháng này', 'This month')}</div><div className={'num ' + cls(cur?.pct)} style={{ fontSize: 22 }}>{cur?.pct != null ? (cur.pct > 0 ? '+' : '') + fmt(cur.pct) + '%' : '—'}</div></div>
            <div className="card" style={{ padding: 18, gap: 6 }}><div className="small" style={{ color: 'var(--ink-2)' }}>{tr('Ngày lãi / lỗ', 'Up / down days')}</div><div className="num" style={{ fontSize: 22 }}><span className="pos">{upDays}</span> <span className="muted">/</span> <span className="neg">{dnDays}</span></div></div>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card gl rv">
            <div className="row"><div className="grow" style={{ fontWeight: 500 }}>{tr('Lãi tích lũy', 'Cumulative P/L')}</div>
              <div className="seg">{[['1', tr('Tháng', 'Month')], ['3', tr('3 tháng', '3 months')], ['0', tr('Từ đầu', 'All')]].map(([k, l]) => <button key={k} type="button" className={range === k ? 'on' : ''} onClick={() => setRange(k)}>{l}</button>)}</div></div>
            {chart.length > 1 ? <LineArea data={chart} x="date" y="cum" prefix="$" signed height={280} /> : <div className="empty">…</div>}
          </div>
          <div className="card rv" style={{ padding: '20px 12px 8px' }}>
            <div className="row" style={{ padding: '0 12px' }}><div className="grow" style={{ fontWeight: 500 }}>{tr('7 ngày gần nhất', 'Last 7 days')}</div><span className="small muted">{tr('Số tổng, không hiện tài khoản khách', 'Totals only, no client accounts')}</span></div>
            <div className="tbl"><table><thead><tr><th>{tr('Ngày', 'Date')}</th><th style={{ width: '45%' }} /><th className="r">{tr('Lãi/lỗ ròng', 'Net P/L')}</th></tr></thead><tbody>
              {last7.map(x => <tr key={x.date}><td className="num">{vnDate(x.date).slice(0, 5)}</td><td style={{ verticalAlign: 'middle' }}><div style={{ height: 8, borderRadius: 4, width: Math.abs(x.net) / mx * 100 + '%', minWidth: 6, background: x.net >= 0 ? 'linear-gradient(90deg,rgba(47,191,134,.25),var(--profit))' : 'linear-gradient(90deg,rgba(240,86,110,.25),var(--loss))' }} /></td><td className={'r num ' + cls(x.net)}>{signedUsd(x.net)}</td></tr>)}
            </tbody></table></div>
          </div>
        </div>
      </div></section>

      {/* ===== 04 tiền ở sàn ===== */}
      <section className="lsec alt" style={{ overflow: 'hidden' }}>
        <div className="glow" style={{ width: 760, height: 340, left: '50%', top: 60, transform: 'translateX(-50%)', background: 'rgba(233,172,63,.09)' }} />
        <div className="wrap" style={{ position: 'relative' }}>
          <div style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 18 }}>
            <div className="eyebrow rv"><b>04</b>{tr('An toàn vốn', 'Capital safety')}</div>
            <h2 className="h2x rv" style={{ maxWidth: '22ch' }}>{tr('Tiền nằm trong tài khoản ở sàn của bạn', 'Your money stays in your own broker account')}</h2>
            <span className="rv small" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, border: '1px solid var(--gold-line)', borderRadius: 999, padding: '4px 14px 4px 4px', background: 'var(--gold-faint)', flexWrap: 'wrap', justifyContent: 'center' }}><span style={{ background: 'var(--gold)', color: 'var(--gold-ink)', borderRadius: 999, padding: '2px 10px', fontWeight: 500 }}>{tr('Tài khoản đứng tên bạn', 'In your name')}</span><span style={{ color: 'var(--ink-2)' }}>{tr('Lionbot chỉ đặt lệnh, không rút được tiền', 'Lionbot can trade, never withdraw')}</span></span>
          </div>
          <div className="card gl rv" style={{ marginTop: 40, padding: '8px 8px 0', overflowX: 'auto' }}><Svg viewBox="0 0 1100 300" html={art.custody()} style={{ width: '100%', minWidth: 640, display: 'block' }} /></div>
          <div className="g2x" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 32, marginTop: 48 }}>
            {[[Landmark, tr('Sàn giữ tiền, không qua Lionbot', 'The broker holds the funds'), tr('Bạn mở tài khoản và nạp tiền trực tiếp ở sàn. Lionbot không nhận và không giữ tiền của khách.', 'You open and fund the account directly with the broker. Lionbot never receives or holds client money.')],
              [KeyRound, tr('Quyền đặt lệnh, không quyền rút', 'Trading rights only'), tr('EA dùng mật khẩu giao dịch MT5. Copy trading do chính sàn thực hiện. Cả hai đều không đăng nhập được trang rút tiền.', 'The EA uses the MT5 trading password; copy trading is run by the broker itself. Neither can access withdrawals.')],
              [ShieldCheck, tr('Dừng bất cứ lúc nào', 'Stop any time'), tr('EA: đổi mật khẩu giao dịch là bot ngừng. Copy: bấm dừng copy trên sàn. Bạn rút tiền ở sàn như bình thường.', 'EA: change the trading password and it stops. Copy: stop copying on the broker. Withdraw as usual.')]].map(([Ic, h, x], i) =>
              <div key={i} className={'pillar rv d' + i}><span className="pic"><Ic size={20} strokeWidth={1.5} /></span><div style={{ fontWeight: 500, fontSize: 18 }}>{h}</div><div style={{ color: 'var(--ink-2)' }}>{x}</div></div>)}
          </div>
        </div>
      </section>

      {/* ===== 05 hai cách ===== */}
      <section className="lsec"><div className="wrap">
        <div className="eyebrow rv"><b>05</b>{tr('Cách dùng', 'How to use it')}</div>
        <h2 className="h2x rv" style={{ marginTop: 16, maxWidth: '22ch' }}>{tr('Hai cách chạy Lionbot, chọn cách hợp với bạn', 'Two ways to run Lionbot')}</h2>
        <div className="g2x" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 48 }}>
          <div className="card gl rv" style={{ padding: 32, gap: 20, alignContent: 'start' }}>
            <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}><span className="pic lg"><Users size={24} strokeWidth={1.5} /></span><div className="grow"><div className="serif" style={{ fontSize: 26 }}>{tr('Copy trading trên sàn', 'Copy trading')}</div><div className="small muted">{tr('Phổ biến nhất · không cần VPS', 'Most popular · no VPS needed')}</div></div></div>
            <div className="ledger">
              <div className="ln"><span className="k">{tr('Vốn tối thiểu', 'Minimum capital')}</span><span className="lead" /><span className="v" style={{ color: 'var(--brand)' }}>$500</span></div>
              <div className="ln"><span className="k">{tr('Chia lợi nhuận', 'Profit share')}</span><span className="lead" /><span className="v">30%</span></div>
              <div className="ln"><span className="k">{tr('Cách chạy', 'How it runs')}</span><span className="lead" /><span className="v" style={{ fontFamily: 'var(--font-sans)' }}>{tr('Sàn sao chép lệnh từ tài khoản master', 'The broker copies the master account')}</span></div>
              <div className="ln"><span className="k">{tr('Dừng', 'Stop')}</span><span className="lead" /><span className="v" style={{ fontFamily: 'var(--font-sans)' }}>{tr('Bấm dừng copy trên sàn', 'Stop copying on the broker')}</span></div>
            </div>
            <a className="btn pri" style={{ justifySelf: 'start' }} href="#/guide">{tr('Xem hướng dẫn copy', 'See the copy guide')}<ArrowRight {...I} /></a>
          </div>
          <div className="card rv d1" style={{ padding: 32, gap: 20, alignContent: 'start' }}>
            <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}><span className="pic lg"><Server size={24} strokeWidth={1.5} /></span><div className="grow"><div className="serif" style={{ fontSize: 26 }}>{tr('EA AI trên VPS', 'AI EA on a VPS')}</div><div className="small muted">{tr('Tài khoản riêng · kỹ thuật cài đặt', 'Your own account · installed by our team')}</div></div></div>
            <div className="ledger">
              <div className="ln"><span className="k">{tr('Vốn và phí', 'Capital and fees')}</span><span className="lead" /><span className="v" style={{ fontFamily: 'var(--font-sans)' }}>{tr('Tư vấn theo mức vốn', 'Advised per capital level')}</span></div>
              <div className="ln"><span className="k">{tr('Cách chạy', 'How it runs')}</span><span className="lead" /><span className="v" style={{ fontFamily: 'var(--font-sans)' }}>{tr('EA chạy trên VPS, bộ thông số theo vốn', 'EA on a VPS, settings per capital level')}</span></div>
              <div className="ln"><span className="k">{tr('Giám sát', 'Monitoring')}</span><span className="lead" /><span className="v" style={{ fontFamily: 'var(--font-sans)' }}>{tr('AI theo dõi tín hiệu bot 24/5', 'AI watches the bot heartbeat 24/5')}</span></div>
              <div className="ln"><span className="k">{tr('Dừng', 'Stop')}</span><span className="lead" /><span className="v" style={{ fontFamily: 'var(--font-sans)' }}>{tr('Đổi mật khẩu giao dịch MT5', 'Change the MT5 trading password')}</span></div>
            </div>
            <a className="btn" style={{ justifySelf: 'start' }} href="#/login/lead">{tr('Đăng ký tư vấn', 'Get a consultation')}<ArrowRight {...I} /></a>
          </div>
        </div>
      </div></section>

      {/* ===== 06 rủi ro ===== */}
      <section className="lsec alt"><div className="wrap">
        <div className="eyebrow rv"><b>06</b>{tr('Quản lý rủi ro bằng AI', 'AI risk management')}</div>
        <h2 className="h2x rv" style={{ marginTop: 16, maxWidth: '22ch' }}>{tr('Bốn mức cảnh báo AI, cập nhật mỗi phút', 'Four AI alert levels, updated every minute')}</h2>
        <p className="leadp rv" style={{ marginTop: 14 }}>{tr('Bấm vào từng mức để xem nên xử lý bot thế nào. Kim đang chỉ mức hiện tại của thị trường.', 'Tap a level to see how to handle the bot. The needle shows the live market level.')}</p>
        <div className="bento" style={{ marginTop: 40 }}>
          <div className="card gl b-4 rv g2x" style={{ padding: 32, display: 'grid', gridTemplateColumns: '260px 1fr', gap: 32, alignItems: 'center', background: `radial-gradient(70% 120% at 0% 0%,rgba(${LV[L][7]},.16),transparent 60%) padding-box,linear-gradient(var(--surface-100),var(--surface-100)) padding-box,linear-gradient(160deg,rgba(${LV[L][7]},.6),rgba(255,255,255,.05) 40%,rgba(233,172,63,.3)) border-box` }}>
            <Gauge lv={L} score={L === live && st?.score != null ? st.score : SCORE[L]} />
            <div style={{ display: 'grid', gap: 6 }}>{LV.map((l, k) => <button type="button" key={k} className={'lvl' + (k === L ? ' on' : '')} onClick={() => setLv(k)}>
              <span className="row" style={{ gap: 8, color: l[0], fontWeight: 500, flexWrap: 'nowrap' }}><span className="dot" style={{ background: l[0] }} />{tr(l[1], l[2])}</span>
              <span><span className="small" style={{ color: 'var(--ink)' }}>{tr(l[3], l[4])}{k === live ? <span className="muted"> · {tr('lúc này', 'now')}</span> : ''}</span>{k === L && <span className="small" style={{ display: 'block', marginTop: 2, color: 'var(--ink-2)' }}>{tr(l[5], l[6])}</span>}</span>
            </button>)}</div>
          </div>
          <div className="card b-2 rv d1" style={{ alignContent: 'start', gap: 14, padding: 20 }}>
            <div className="row small" style={{ gap: 8, color: 'var(--ink-2)' }}><Send {...I} color="#2aabee" /><span className="grow">{tr('Kênh Telegram Lionbot', 'Lionbot Telegram channel')}</span><span className="muted">{reason ? tr('tin mới nhất', 'latest') : tr('mẫu tin', 'sample')}</span></div>
            <div className="tgmsg">
              <div className="h">Lionbot_News</div>
              <div style={{ fontWeight: 600 }}>LIONBOT · {tr('TIN', '')} {['XANH', 'VÀNG', 'CAM', 'ĐỎ'][live >= 0 ? live : 2]}</div>
              <div style={{ marginTop: 8 }}>{reason?.score != null && <b>{reason.score} {tr('điểm', 'pts')} · </b>}{reason?.text || 'Gold may get a relief rally following the Fed, but Warsh’s tone could still hammer prices lower'}</div>
              <div style={{ marginTop: 8 }}><b>{tr('Lời khuyên:', 'Advice:')}</b> {st?.advice || tr('Thị trường có thể biến động, nên theo dõi tài khoản trong giai đoạn này.', 'The market may be volatile; keep an eye on your account.')}</div>
              {st?.price && <div style={{ marginTop: 6 }}>{tr('Giá vàng', 'Gold')}: <span className="num">${fmt(st.price)}</span></div>}
              <div className="ft"><a href="#/news">{tr('Xem chi tiết trên Lionbot', 'Details on Lionbot')}</a><span>{st?.updated_at ? new Date(st.updated_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : ''}</span></div>
            </div>
            {tg && <a className="btn sm" href={tg} target="_blank" rel="noopener noreferrer" style={{ justifySelf: 'start' }}><Send {...I} />{tr('Theo dõi kênh', 'Follow the channel')}</a>}
          </div>
          <div className="card b-3 rv" style={{ alignContent: 'start', gap: 14 }}>
            <div className="row"><div className="grow" style={{ fontWeight: 500, fontSize: 17 }}>{tr('AI giám sát từng tài khoản', 'AI watches every account')}</div><span className="small row" style={{ gap: 6, color: 'var(--profit)' }}><span className="live" style={{ background: 'var(--profit)', color: 'var(--profit)', width: 6, height: 6 }} />24/5</span></div>
            <div>{[[tr('Tín hiệu bot (heartbeat)', 'Bot heartbeat'), tr('mỗi phút', 'every minute')], [tr('Hai máy chạy cùng một tài khoản', 'Two machines on one account'), tr('phát hiện ngay', 'flagged instantly')], [tr('Cài đặt lệch chuẩn, phiên bản cũ', 'Off-standard settings, old versions'), tr('báo kỹ thuật', 'escalated')]].map((r, k) =>
              <div key={k} className="monrow"><span className="live" style={{ background: 'var(--profit)', color: 'var(--profit)', width: 6, height: 6 }} /><span>{r[0]}</span><Heartbeat k={k} /><span className="small muted">{r[1]}</span></div>)}</div>
            <div className="small" style={{ color: 'var(--ink-2)' }}>{tr('Mất tín hiệu quá 15 phút hay chạm ngưỡng DD đều có người xử lý.', 'Lost heartbeat over 15 minutes or DD limits trigger human follow-up.')}{d?.accounts ? ' ' + tr(`Đang giám sát ${d.accounts} tài khoản.`, `${d.accounts} accounts under watch.`) : ''}</div>
          </div>
          <div className="card b-3 rv d1" style={{ alignContent: 'start', gap: 14 }}>
            <div className="row"><div className="grow" style={{ fontWeight: 500, fontSize: 17 }}>{tr('Thông số chuẩn Lionbot V2.1', 'Lionbot V2.1 standard settings')}</div><span className="tag">{tr('tự kiểm tra', 'auto-checked')}</span></div>
            <div>{[[tr('Lot đầu', 'First lot'), '0.05'], [tr('Bước giá', 'Price step'), '2.5'], [tr('Lot tối đa mỗi lệnh', 'Max lot per order'), '1.2'], [tr('Hệ số nhân lot', 'Lot multiplier'), '1.1']].map(r =>
              <div key={r[0]} className="cfgrow"><span className="grow" style={{ color: 'var(--ink-2)' }}>{r[0]}</span><span className="num">{r[1]}</span><span style={{ display: 'inline-grid', placeItems: 'center', width: 20, height: 20, borderRadius: '50%', background: 'var(--profit-soft)', color: 'var(--profit)' }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6 9 17l-5-5" /></svg></span></div>)}</div>
            <div className="small muted">{tr('Thông số DCA dương theo tài liệu V2.1. Mỗi mức vốn một bộ thông số, cài khác chuẩn được đánh dấu ngay.', 'Positive DCA settings from the V2.1 guide. Each capital level has its own profile; deviations are flagged.')}</div>
          </div>
        </div>
      </div></section>

      {/* ===== 07 ba bước ===== */}
      <section className="lsec" style={{ overflow: 'hidden' }}><div className="wrap">
        <div style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 16 }}><div className="eyebrow rv"><b>07</b>{tr('Bắt đầu', 'Get started')}</div><h2 className="h2x rv">{tr('Ba bước để bắt đầu với Lionbot AI', 'Three steps to start with Lionbot AI')}</h2></div>
        <div style={{ position: 'relative', marginTop: 64 }}>
          <svg className="steps-line" style={{ position: 'absolute', left: '16.6%', top: 32, width: '66.8%', height: 2, overflow: 'visible' }} preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden="true"><line x1="0" y1="1" x2="100" y2="1" stroke="var(--line-strong)" strokeWidth="2" vectorEffect="non-scaling-stroke" /><line x1="0" y1="1" x2="100" y2="1" stroke="var(--brand-fill)" strokeWidth="2" className="flow" vectorEffect="non-scaling-stroke" /></svg>
          <div className="g2x" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
            {steps.map(([Ic, h, x, tm], i) => <div key={i} className={'rv d' + i} style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 16 }}>
              <div className="stepnode"><Ic size={24} strokeWidth={1.5} /><span className="n">{i + 1}</span></div>
              <div className="card" style={{ width: '100%', textAlign: 'left', gap: 10 }}><div className="row" style={{ alignItems: 'baseline' }}><span className="grow" style={{ fontWeight: 500, fontSize: 18 }}>{h}</span><span className="small muted">{tm}</span></div><div className="small" style={{ color: 'var(--ink-2)' }}>{x}</div></div>
            </div>)}
          </div>
        </div>
      </div></section>

      {/* ===== 08 hỏi đáp ===== */}
      <section className="lsec"><div className="wrap g2x" style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 56 }}>
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}><div className="eyebrow"><b>08</b>{tr('Hỏi đáp', 'FAQ')}</div><h2 className="h2x">{tr('Khách hay hỏi gì trước khi chạy bot?', 'Questions people ask before starting')}</h2>
          {tg && <a className="btn" style={{ justifySelf: 'start', marginTop: 8 }} href={tg} target="_blank" rel="noopener noreferrer"><Send {...I} />{tr('Hỏi trực tiếp trên Telegram', 'Ask us on Telegram')}</a>}</div>
        <div>{faqs.map((f, i) => <div key={i} className={'faq' + (faq === i ? ' open' : '')}>
          <button type="button" className="faq-q" onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i}><span className="grow" style={{ fontWeight: 500, fontSize: 17 }}>{f[0]}</span><Plus {...I} /></button>
          <div className="faq-a"><div style={{ color: 'var(--ink-2)', paddingBottom: 20 }}>{f[1]}</div></div>
        </div>)}</div>
      </div></section>

      {/* ===== kết ===== */}
      <section style={{ borderTop: '1px solid var(--line)', position: 'relative', overflow: 'hidden' }}>
        <Svg className="netbg" viewBox="0 0 1440 600" preserve="xMidYMid slice" html={net2} style={{ opacity: 0.6 }} />
        <div className="glow" style={{ width: 600, height: 400, left: '50%', top: 60, transform: 'translateX(-50%)', background: 'rgba(233,172,63,.13)' }} />
        <div className="wrap" style={{ padding: '104px 24px', display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 22, position: 'relative' }}>
          <Seal size={148} />
          <h2 className="h2x" style={{ maxWidth: '20ch' }}>{tr('Để AI và thuật toán làm việc, bạn theo dõi kết quả', 'Let AI and algorithms do the work, you watch the results')}</h2>
          <p className="leadp">{tr('Nhắn đội ngũ để được hướng dẫn chọn sàn, mức vốn và cách chạy phù hợp.', 'Talk to our team about the right broker, capital level and setup for you.')}</p>
          <div className="row" style={{ justifyContent: 'center' }}><a className="btn pri lg" href="#/login/lead">{tr('Đăng ký tư vấn', 'Get a consultation')}</a>{tg && <a className="btn lg" href={tg} target="_blank" rel="noopener noreferrer"><Send {...I} />{tr('Kênh tin Telegram', 'Telegram channel')}</a>}</div>
          <p className="small muted" style={{ maxWidth: '44rem', marginTop: 24 }}>{tr('Giao dịch vàng có đòn bẩy và có thể mất một phần hoặc toàn bộ vốn. Kết quả quá khứ không đảm bảo kết quả tương lai. Lionbot không nhận giữ tiền của khách hàng.', 'Leveraged gold trading can lose part or all of your capital. Past results do not guarantee future results. Lionbot never holds client funds.')}</p>
        </div>
      </section>
    </main>
  );
}
