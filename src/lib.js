import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const VERSION = '1.19.1';
export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit' }
});

// Link Ä‘Äƒng nháº­p tráº£ mÃ£ vá» sau dáº¥u # (vd: /#access_token=... hoáº·c /#/app#access_token=...).
// Web dÃ¹ng # Ä‘á»ƒ chuyá»ƒn trang, nÃªn Ä‘á»c mÃ£ TRÆ¯á»šC khi router cháº¡y, rá»“i Ä‘Æ°a vá» #/app.
export let authError = '';
export const authReady = (() => {
  const h = location.hash || '';
  const i = h.search(/(access_token|error_description|error)=/);
  if (i < 0) return Promise.resolve();
  const p = new URLSearchParams(h.slice(i));
  const at = p.get('access_token'), rt = p.get('refresh_token');
  if (at && rt) {
    // link "QuÃªn máº­t kháº©u" (type=recovery) â†’ trang Ä‘áº·t máº­t kháº©u má»›i
    history.replaceState(null, '', location.pathname + (p.get('type') === 'recovery' ? '#/set-password' : '#/app'));
    return sb.auth.setSession({ access_token: at, refresh_token: rt })
      .then(({ error }) => { if (error) authError = error.message; })
      .catch(e => { authError = String(e && e.message || e); });
  }
  authError = p.get('error_description') || p.get('error') || 'Link khÃ´ng há»£p lá»‡';
  history.replaceState(null, '', location.pathname + '#/login');
  return Promise.resolve();
})();

const DICT = {
  vi: {
    login: 'ÄÄƒng nháº­p', logout: 'ThoÃ¡t', overview: 'Tá»•ng quan', accounts: 'TÃ i khoáº£n', tree: 'Há»‡ thá»‘ng', admin: 'Quáº£n trá»‹',
    heroTitle: 'Káº¿t quáº£ tháº­t cá»§a bot vÃ ng Lionbot, chá»‘t tá»« MT5 má»—i ngÃ y',
    heroSub: 'Sá»‘ tá»•ng cá»§a toÃ n bá»™ tÃ i khoáº£n Ä‘ang cháº¡y Lionbot. ÄÄƒng nháº­p Ä‘á»ƒ xem vá»‘n, lÃ£i/lá»— vÃ  lá»‹ch sá»­ tá»«ng tÃ i khoáº£n cá»§a báº¡n.',
    capital: 'Tá»•ng vá»‘n Ä‘ang cháº¡y', profitTotal: 'Tá»•ng lá»£i nhuáº­n', accountsCount: 'Sá»‘ tÃ i khoáº£n', growthMonth: 'TÄƒng trÆ°á»Ÿng thÃ¡ng nÃ y',
    cumProfit: 'Lá»£i nhuáº­n lÅ©y káº¿ (USD)', monthly: 'TÄƒng trÆ°á»Ÿng theo thÃ¡ng', month: 'ThÃ¡ng', profit: 'LÃ£i/lá»—', pct: '%',
    disclaimer: 'Káº¿t quáº£ quÃ¡ khá»© khÃ´ng Ä‘áº£m báº£o káº¿t quáº£ tÆ°Æ¡ng lai. Giao dá»‹ch vÃ ng cÃ³ rá»§i ro máº¥t vá»‘n.',
    emailLabel: 'Email Ä‘Ã£ Ä‘Äƒng kÃ½ vá»›i Lionbot', sendLink: 'Gá»­i link Ä‘Äƒng nháº­p', sent: 'ÄÃ£ gá»­i link Ä‘Äƒng nháº­p tá»›i email cá»§a báº¡n. Má»Ÿ email trÃªn thiáº¿t bá»‹ nÃ y vÃ  báº¥m vÃ o link.',
    loginHint: 'Láº§n Ä‘áº§u: chá»n "Gá»­i link qua email", vÃ o Ä‘Æ°á»£c rá»“i Ä‘áº·t máº­t kháº©u. Tá»« láº§n sau chá»‰ cáº§n email + máº­t kháº©u.',
    tabPassword: 'Email + máº­t kháº©u', tabLink: 'Gá»­i link qua email', password: 'Máº­t kháº©u', password2: 'Nháº­p láº¡i máº­t kháº©u', forgot: 'QuÃªn máº­t kháº©u?',
    badLogin: 'Sai email hoáº·c máº­t kháº©u. Náº¿u chÆ°a Ä‘áº·t máº­t kháº©u, hÃ£y chá»n "Gá»­i link qua email" Ä‘á»ƒ Ä‘Äƒng nháº­p láº§n Ä‘áº§u rá»“i Ä‘áº·t máº­t kháº©u.',
    needEmail: 'Nháº­p email trÆ°á»›c.', resetSent: 'ÄÃ£ gá»­i link Ä‘áº·t láº¡i máº­t kháº©u tá»›i email cá»§a báº¡n.', linkHint: 'Há»‡ thá»‘ng gá»­i má»™t link Ä‘Äƒng nháº­p vÃ o email cá»§a báº¡n, khÃ´ng cáº§n máº­t kháº©u.',
    setPwTitle: 'Äáº·t máº­t kháº©u', changePwTitle: 'Äá»•i máº­t kháº©u', setPwHint: 'Máº­t kháº©u Ã­t nháº¥t 8 kÃ½ tá»±. Láº§n sau Ä‘Äƒng nháº­p chá»‰ cáº§n email + máº­t kháº©u.', savePw: 'LÆ°u máº­t kháº©u', pwSaved: 'ÄÃ£ lÆ°u máº­t kháº©u. Láº§n sau Ä‘Äƒng nháº­p báº±ng email + máº­t kháº©u.',
    pwShort: 'Máº­t kháº©u cáº§n Ã­t nháº¥t 8 kÃ½ tá»±.', pwMismatch: 'Hai máº­t kháº©u khÃ´ng giá»‘ng nhau.', showPw: 'Hiá»‡n', hidePw: 'áº¨n',
    pwNudge: 'Äáº·t máº­t kháº©u Ä‘á»ƒ láº§n sau Ä‘Äƒng nháº­p nhanh, khÃ´ng cáº§n má»Ÿ email.', later: 'Äá»ƒ sau', signingIn: 'Äang Ä‘Äƒng nháº­pâ€¦',
    myCapital: 'Vá»‘n cá»§a tÃ´i', profitMonth: 'LÃ£i thÃ¡ng nÃ y', profitAll: 'LÃ£i tá»« Ä‘áº§u', growth: 'TÄƒng trÆ°á»Ÿng thÃ¡ng',
    myAccounts: 'TÃ i khoáº£n Ä‘ang cháº¡y', downline: 'TÃ i khoáº£n tuyáº¿n dÆ°á»›i', broker: 'SÃ n', customer: 'KhÃ¡ch hÃ ng',
    noAccount: 'ChÆ°a cÃ³ tÃ i khoáº£n nÃ o gáº¯n vá»›i email nÃ y', noAccountHint: 'LiÃªn há»‡ Lionbot Ä‘á»ƒ Ä‘Æ°á»£c gáº¯n tÃ i khoáº£n giao dá»‹ch vÃ o email cá»§a báº¡n.',
    back: 'â† Quay láº¡i', balanceChart: 'Sá»‘ dÆ° theo ngÃ y', months: 'Káº¿t quáº£ theo thÃ¡ng', transfers: 'Náº¡p / rÃºt gáº§n Ä‘Ã¢y',
    deposit: 'Náº¡p', withdraw: 'RÃºt', startBal: 'Vá»‘n Ä‘áº§u thÃ¡ng', none: 'ChÆ°a cÃ³ dá»¯ liá»‡u',
    treeTitle: 'Há»‡ thá»‘ng cá»§a tÃ´i', wholeBranch: 'Cáº£ nhÃ¡nh', ownAcc: 'TK trá»±c tiáº¿p', allAcc: 'TK cáº£ nhÃ¡nh', leader: 'TrÆ°á»Ÿng nhÃ¡nh',
    updated: 'Cáº­p nháº­t', minutesAgo: 'phÃºt trÆ°á»›c', unit: 'ÄÆ¡n vá»‹', loading: 'Äang táº£iâ€¦', theme: 'Giao diá»‡n',
    noLinked: 'Email nÃ y chÆ°a Ä‘Æ°á»£c gáº¯n vá»›i khÃ¡ch hÃ ng nÃ o.', capitalCol: 'Vá»‘n', search: 'TÃ¬m tÃªn, sá»‘ TK, sÃ nâ€¦',
    pMonth: 'ThÃ¡ng', pQuarter: 'QuÃ½', pCustom: 'TÃ¹y chá»n ngÃ y', capitalRun: 'Vá»‘n Ä‘ang cháº¡y', profitPeriod: 'LÃ£i/lá»— trong ká»³', growthPeriod: 'TÄƒng trÆ°á»Ÿng trong ká»³',
    depositPeriod: 'Náº¡p trong ká»³', withdrawPeriod: 'RÃºt', days: 'ngÃ y cÃ³ dá»¯ liá»‡u', cumPeriod: 'LÃ£i lÅ©y káº¿ trong ká»³ (USD)',
    role_admin: 'Quáº£n lÃ½', role_tech: 'Ká»¹ thuáº­t', role_core: 'Core team', role_customer: 'KhÃ¡ch hÃ ng', role_leader: 'TrÆ°á»Ÿng nhÃ¡nh', news: 'Tin tá»©c', guide: 'HÆ°á»›ng dáº«n', scopeAll: 'Táº¥t cáº£ tÃ i khoáº£n', scopeMine: 'NhÃ¡nh cá»§a tÃ´i', branch: 'NhÃ¡nh', hidden: 'KhÃ¡ch khÃ¡c'
  },
  en: {
    login: 'Sign in', logout: 'Sign out', overview: 'Overview', accounts: 'Accounts', tree: 'Network', admin: 'Admin',
    heroTitle: 'Real results of the Lionbot gold bot, taken from MT5 every day',
    heroSub: 'Totals across every account running Lionbot. Sign in to see the capital, profit and history of each of your accounts.',
    capital: 'Capital running', profitTotal: 'Total profit', accountsCount: 'Accounts', growthMonth: 'Growth this month',
    cumProfit: 'Cumulative profit (USD)', monthly: 'Monthly growth', month: 'Month', profit: 'P/L', pct: '%',
    disclaimer: 'Past results do not guarantee future results. Gold trading carries a risk of loss.',
    emailLabel: 'Email registered with Lionbot', sendLink: 'Send sign-in link', sent: 'We sent a sign-in link to your email. Open it on this device and tap the link.',
    loginHint: 'First time: choose "Email me a link", then set a password. Next time just use email + password.',
    tabPassword: 'Email + password', tabLink: 'Email me a link', password: 'Password', password2: 'Repeat password', forgot: 'Forgot password?',
    badLogin: 'Wrong email or password. If you have not set a password yet, use "Email me a link" first, then set one.',
    needEmail: 'Enter your email first.', resetSent: 'We sent a password reset link to your email.', linkHint: 'We email you a sign-in link, no password needed.',
    setPwTitle: 'Set a password', changePwTitle: 'Change password', setPwHint: 'At least 8 characters. Next time sign in with email + password.', savePw: 'Save password', pwSaved: 'Password saved. Next time sign in with email + password.',
    pwShort: 'Password needs at least 8 characters.', pwMismatch: 'Passwords do not match.', showPw: 'Show', hidePw: 'Hide',
    pwNudge: 'Set a password so next time you can sign in without opening your email.', later: 'Later', signingIn: 'Signing inâ€¦',
    myCapital: 'My capital', profitMonth: 'Profit this month', profitAll: 'Profit to date', growth: 'Monthly growth',
    myAccounts: 'Running accounts', downline: 'Downline accounts', broker: 'Broker', customer: 'Customer',
    noAccount: 'No account is linked to this email yet', noAccountHint: 'Contact Lionbot to link your trading account to your email.',
    back: 'â† Back', balanceChart: 'Daily balance', months: 'Monthly results', transfers: 'Recent deposits / withdrawals',
    deposit: 'Deposit', withdraw: 'Withdrawal', startBal: 'Start of month', none: 'No data yet',
    treeTitle: 'My network', wholeBranch: 'Whole branch', ownAcc: 'Direct accounts', allAcc: 'Branch accounts', leader: 'Leader',
    updated: 'Updated', minutesAgo: 'min ago', unit: 'Unit', loading: 'Loadingâ€¦', theme: 'Theme',
    noLinked: 'This email is not linked to a customer yet.', capitalCol: 'Capital', search: 'Search name, account, brokerâ€¦',
    pMonth: 'Month', pQuarter: 'Quarter', pCustom: 'Custom dates', capitalRun: 'Capital running', profitPeriod: 'P/L in period', growthPeriod: 'Growth in period',
    depositPeriod: 'Deposits in period', withdrawPeriod: 'Withdrawals', days: 'days with data', cumPeriod: 'Cumulative P/L in period (USD)',
    role_admin: 'Manager', role_tech: 'Technician', role_core: 'Core team', role_customer: 'Customer', role_leader: 'Branch leader', news: 'News', guide: 'Guides', scopeAll: 'All accounts', scopeMine: 'My network', branch: 'Branch', hidden: 'Other customer'
  }
};
let lang = (() => { try { return localStorage.getItem('lb.lang') || 'vi'; } catch { return 'vi'; } })();
export const getLang = () => lang;
export const setLang = l => { lang = l; try { localStorage.setItem('lb.lang', l); } catch {} };
export const t = k => (DICT[lang] && DICT[lang][k]) || DICT.vi[k] || k;
// chá»¯ ngáº¯n hai thá»© tiáº¿ng ngay táº¡i chá»— dÃ¹ng
export const tr = (vi, en) => (lang === 'en' ? en : vi);
export const locale = () => (lang === 'en' ? 'en-GB' : 'vi-VN');

const loc = () => (lang === 'en' ? 'en-US' : 'vi-VN');
export const fmt = (v, d = 2) => (v == null || v === '' || isNaN(Number(v)) ? 'â€”' : Number(v).toLocaleString(loc(), { minimumFractionDigits: d, maximumFractionDigits: d }));
export const usd = v => (v == null || isNaN(Number(v)) ? 'â€”' : (Number(v) < 0 ? 'âˆ’$' : '$') + fmt(Math.abs(v)));
export const signed = (v, d = 2) => (v == null || isNaN(Number(v)) ? 'â€”' : (Number(v) > 0 ? '+' : Number(v) < 0 ? 'âˆ’' : '') + fmt(Math.abs(v), d));
export const signedUsd = v => (v == null || isNaN(Number(v)) ? 'â€”' : (Number(v) > 0 ? '+' : Number(v) < 0 ? 'âˆ’' : '') + '$' + fmt(Math.abs(v)));
export const cls = v => (Number(v) > 0 ? 'pos' : Number(v) < 0 ? 'neg' : '');
export const vnDate = s => { if (!s) return 'â€”'; const [y, m, d] = String(s).slice(0, 10).split('-'); return lang === 'en' ? `${m}/${d}/${y}` : `${d}/${m}/${y}`; };
export const monthLabel = s => { const [y, m] = String(s).split('-'); return `${m}/${y}`; };
export const minsAgo = ts => (ts ? Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000)) : null);

export async function rpc(name, args) {
  const { data, error } = await sb.rpc(name, args || {});
  if (error) throw error;
  return data;
}
