import { tr, getLang } from './lib.js';

// Điều khoản & chính sách. BẢN NHÁP: cần chủ doanh nghiệp / luật sư duyệt trước khi coi là bản chính thức.
// Sửa chữ: sửa trực tiếp mảng DOC bên dưới (vi = tiếng Việt, en = tiếng Anh).
const UPDATED = '30/11/2026';
const DOC = {
  terms: {
    vi: ['Điều khoản sử dụng', [
      ['1. Phạm vi', 'Điều khoản này áp dụng cho website Lionbot, trang theo dõi tài khoản và các dịch vụ liên quan: bot giao dịch vàng XAU/USD chạy trên MT5 (EA đặt trên VPS) và dịch vụ copy giao dịch qua sàn đối tác. Khi dùng website hoặc dịch vụ, bạn đồng ý với điều khoản này.'],
      ['2. Dịch vụ Lionbot cung cấp', 'Lionbot là phần mềm giao dịch tự động chạy theo thuật toán và các bộ lọc rủi ro có ứng dụng AI. Lionbot không phải sàn giao dịch, không phải ngân hàng, không nhận giữ tiền của khách và không cam kết lợi nhuận.'],
      ['3. Tiền của bạn', 'Tiền luôn nằm trong tài khoản đứng tên bạn tại sàn bạn chọn. Lionbot chỉ có quyền đặt và đóng lệnh (với EA) hoặc được sàn sao chép lệnh (với copy giao dịch). Lionbot không có quyền rút tiền. Nạp, rút tiền do bạn tự thực hiện với sàn.'],
      ['4. Copy giao dịch', 'Vốn tối thiểu 500 USD. Phí chia lợi nhuận 30% trên phần lãi, tính và thu theo cơ chế của sàn đối tác. Bạn có thể dừng copy bất cứ lúc nào trong tài khoản sàn của mình. Các điều kiện chi tiết khác sẽ được thông báo khi đăng ký.'],
      ['5. EA trên VPS', 'Với hình thức EA, bot được cài trên VPS để chạy liên tục. Bạn cần giữ đúng cài đặt chuẩn do Lionbot hướng dẫn, duy trì VPS còn hạn và không tự đặt lệnh tay trên cùng tài khoản nếu chưa trao đổi với đội kỹ thuật. Thời hạn, phí và điều kiện EA sẽ được bổ sung.'],
      ['6. Trách nhiệm của bạn', 'Bạn tự chịu trách nhiệm về quyết định đầu tư, số vốn tham gia, việc mở tài khoản và tuân thủ pháp luật nơi bạn sinh sống. Giữ bí mật mật khẩu tài khoản Lionbot và tài khoản sàn.'],
      ['7. Giới hạn trách nhiệm', 'Lionbot không chịu trách nhiệm cho thua lỗ do biến động thị trường, sự cố của sàn, nhà cung cấp VPS, đường truyền internet, lỗi nền tảng MT5 hoặc các sự kiện ngoài khả năng kiểm soát.'],
      ['8. Số liệu trên website', 'Số liệu hiển thị lấy từ tài khoản MT5 thật do bot gửi về, có thể chậm vài phút. Kết quả trong quá khứ không bảo đảm kết quả tương lai.'],
      ['9. Thay đổi điều khoản', 'Lionbot có thể cập nhật điều khoản. Ngày cập nhật ghi ở đầu trang. Bạn tiếp tục dùng dịch vụ nghĩa là đồng ý với bản mới.'],
      ['10. Liên hệ', 'Mọi thắc mắc vui lòng liên hệ người giới thiệu hoặc để lại thông tin ở mục Đăng ký tư vấn, đội ngũ Lionbot sẽ liên hệ lại.']]],
    en: ['Terms of use', [
      ['1. Scope', 'These terms cover the Lionbot website, the account dashboard and related services: the XAU/USD gold trading bot on MT5 (an EA hosted on a VPS) and copy trading through partner brokers. By using the website or services you accept these terms.'],
      ['2. What Lionbot provides', 'Lionbot is automated trading software driven by algorithms and AI-assisted risk filters. Lionbot is not a broker or a bank, never holds client money and does not guarantee profit.'],
      ['3. Your money', 'Your money always stays in an account in your own name at the broker you choose. Lionbot can only open and close trades (EA) or have its trades copied by the broker (copy trading). Lionbot cannot withdraw funds. Deposits and withdrawals are done by you with the broker.'],
      ['4. Copy trading', 'Minimum capital is USD 500. The profit share is 30% of profits, calculated and collected by the partner broker. You can stop copying at any time from your broker account. Other details are provided at sign-up.'],
      ['5. EA on VPS', 'With the EA option the bot runs on a VPS around the clock. Keep the standard settings provided by Lionbot, keep the VPS active and do not trade manually on the same account without talking to the tech team. EA terms, fees and duration will be added.'],
      ['6. Your responsibilities', 'You are responsible for your investment decisions, the capital you commit, opening your accounts and complying with the laws where you live. Keep your Lionbot and broker passwords private.'],
      ['7. Limitation of liability', 'Lionbot is not liable for losses caused by market moves, broker incidents, VPS providers, internet connections, MT5 platform faults or events beyond its control.'],
      ['8. Figures on the website', 'Figures come from real MT5 accounts reported by the bot and may lag by a few minutes. Past results do not guarantee future results.'],
      ['9. Changes', 'Lionbot may update these terms. The update date is shown at the top. Continuing to use the service means you accept the new version.'],
      ['10. Contact', 'For questions, contact the person who referred you or leave your details in the consultation form and the Lionbot team will get back to you.']]]
  },
  risk: {
    vi: ['Cảnh báo rủi ro', [
      ['Giao dịch có thể mất vốn', 'Giao dịch vàng (XAU/USD), ngoại hối và CFD dùng đòn bẩy có rủi ro cao. Bạn có thể mất một phần hoặc toàn bộ số vốn. Chỉ tham gia bằng số tiền bạn chấp nhận được việc mất.'],
      ['Đòn bẩy', 'Đòn bẩy làm lãi và lỗ đều lớn hơn so với số vốn bỏ ra. Một biến động giá nhỏ cũng có thể gây sụt giảm tài khoản đáng kể.'],
      ['Không cam kết lợi nhuận', 'Bot AI và thuật toán không dự đoán chắc chắn được giá. Kết quả trong quá khứ, kể cả số liệu thật trên website, không bảo đảm kết quả tương lai. Có những tháng bot có thể lỗ.'],
      ['Tin tức và biến động mạnh', 'Khi có tin kinh tế mạnh (đặc biệt tin Mỹ), giá vàng có thể giật mạnh, giãn spread, trượt giá. Lionbot có cảnh báo Xanh / Vàng / Cam / Đỏ để bạn chủ động giảm vol hoặc tạm dừng, nhưng cảnh báo không loại bỏ được rủi ro.'],
      ['Rủi ro kỹ thuật', 'Sự cố mất kết nối, VPS dừng, MT5 lỗi, sàn bảo trì hoặc thay đổi điều kiện giao dịch có thể ảnh hưởng đến kết quả.'],
      ['Rủi ro từ sàn', 'Tiền nằm ở sàn bạn chọn nên an toàn của khoản tiền phụ thuộc vào sàn đó. Hãy tìm hiểu giấy phép và uy tín của sàn trước khi nạp tiền.'],
      ['Pháp lý', 'Quy định về giao dịch ngoại hối và CFD khác nhau ở mỗi quốc gia. Bạn cần tự kiểm tra việc tham gia có phù hợp với pháp luật nơi bạn sinh sống.'],
      ['Không phải lời khuyên đầu tư', 'Thông tin trên website chỉ để tham khảo, không phải lời khuyên đầu tư hay tư vấn tài chính cá nhân.']]],
    en: ['Risk warning', [
      ['You can lose money', 'Trading gold (XAU/USD), forex and CFDs with leverage is high risk. You may lose some or all of your capital. Only trade with money you can afford to lose.'],
      ['Leverage', 'Leverage magnifies both profits and losses relative to your capital. A small price move can cause a significant drawdown.'],
      ['No guaranteed profit', 'AI and algorithms cannot predict prices with certainty. Past results, including the real figures on this website, do not guarantee future results. The bot can have losing months.'],
      ['News and sharp moves', 'Around major economic news (especially US data) gold can spike, spreads widen and orders slip. Lionbot issues Green / Yellow / Orange / Red alerts so you can cut volume or pause, but alerts do not remove the risk.'],
      ['Technical risk', 'Disconnections, VPS stoppages, MT5 faults, broker maintenance or changes in trading conditions can affect results.'],
      ['Broker risk', 'Your money sits at the broker you choose, so its safety depends on that broker. Check the broker’s licence and reputation before depositing.'],
      ['Legal', 'Rules on forex and CFD trading differ by country. Check that taking part is lawful where you live.'],
      ['Not investment advice', 'Information on this website is for reference only and is not investment advice or personal financial advice.']]]
  },
  privacy: {
    vi: ['Chính sách bảo mật', [
      ['1. Thông tin chúng tôi thu thập', 'Email đăng nhập; họ tên, số điện thoại hoặc Telegram, cách chạy, mức vốn và sàn bạn điền ở mục Đăng ký tư vấn; số liệu tài khoản MT5 do bot gửi về (số dư, equity, lãi lỗ, lệnh đang mở, nạp rút). Số tài khoản MT5 được che bớt khi hiển thị.'],
      ['2. Mục đích sử dụng', 'Để hiển thị kết quả tài khoản cho bạn, giám sát bot và cảnh báo khi có sự cố, liên hệ tư vấn khi bạn yêu cầu, và tính số liệu tổng hợp ẩn danh trên trang chủ.'],
      ['3. Ai được xem', 'Bạn xem được tài khoản của mình. Người giới thiệu trực tiếp (trưởng nhóm) xem được tài khoản trong nhánh của họ. Đội ngũ quản lý và kỹ thuật Lionbot xem được để vận hành và hỗ trợ.'],
      ['4. Lưu trữ và bảo vệ', 'Dữ liệu lưu trên hạ tầng Supabase có mã hóa đường truyền và phân quyền theo từng người dùng. Lionbot không lưu mật khẩu tài khoản sàn của bạn.'],
      ['5. Chia sẻ với bên thứ ba', 'Lionbot không bán dữ liệu cá nhân. Thông báo nội bộ được gửi qua Telegram. Dữ liệu chỉ cung cấp cho cơ quan có thẩm quyền khi pháp luật yêu cầu.'],
      ['6. Cookie và lưu trữ trình duyệt', 'Website dùng lưu trữ của trình duyệt để giữ phiên đăng nhập, ngôn ngữ, giao diện sáng/tối và tiến độ hướng dẫn. Không dùng cookie quảng cáo.'],
      ['7. Quyền của bạn', 'Bạn có thể yêu cầu xem, sửa hoặc xóa thông tin cá nhân của mình bằng cách liên hệ đội ngũ Lionbot.'],
      ['8. Thay đổi chính sách', 'Chính sách có thể được cập nhật, ngày cập nhật ghi ở đầu trang.']]],
    en: ['Privacy policy', [
      ['1. What we collect', 'Your login email; the name, phone or Telegram, preferred option, capital and broker you enter in the consultation form; MT5 account figures reported by the bot (balance, equity, P/L, open positions, deposits and withdrawals). MT5 account numbers are masked on screen.'],
      ['2. Why', 'To show you your account results, monitor the bot and alert on incidents, contact you when you request a consultation, and compute anonymous totals on the home page.'],
      ['3. Who can see it', 'You can see your own accounts. Your direct referrer (team leader) can see accounts in their branch. Lionbot management and tech staff can see data to operate and support the service.'],
      ['4. Storage and protection', 'Data is stored on Supabase with encrypted connections and per-user access control. Lionbot never stores your broker account password.'],
      ['5. Third parties', 'Lionbot does not sell personal data. Internal notifications are sent via Telegram. Data is disclosed to authorities only when required by law.'],
      ['6. Cookies and browser storage', 'The website uses browser storage to keep you signed in and remember language, theme and guide progress. No advertising cookies are used.'],
      ['7. Your rights', 'You can ask to view, correct or delete your personal information by contacting the Lionbot team.'],
      ['8. Changes', 'This policy may be updated; the update date is shown at the top.']]]
  }
};
export const LEGAL_TABS = [['terms', 'Điều khoản sử dụng', 'Terms of use'], ['risk', 'Cảnh báo rủi ro', 'Risk warning'], ['privacy', 'Chính sách bảo mật', 'Privacy policy']];

export default function Legal({ sub }) {
  const k = DOC[sub] ? sub : 'terms';
  const [title, items] = DOC[k][getLang() === 'en' ? 'en' : 'vi'];
  return (
    <main className="wrap legal">
      <section style={{ display: 'grid', gap: 10 }}>
        <span className="small muted">{tr('Điều khoản và chính sách', 'Terms and policies')}</span>
        <h1 className="serif" style={{ margin: 0, fontSize: 'clamp(30px,3.6vw,44px)' }}>{title}</h1>
        <span className="small muted">{tr('Cập nhật ', 'Updated ')}{UPDATED}</span>
      </section>
      <div className="seg" style={{ justifySelf: 'start', flexWrap: 'wrap' }}>{LEGAL_TABS.map(([id, vi, en]) => <a key={id} href={'#/legal/' + id} className={k === id ? 'on' : ''} style={{ textDecoration: 'none' }}>{tr(vi, en)}</a>)}</div>
      {k === 'risk' && <div className="card" style={{ borderColor: 'var(--warn)', background: 'linear-gradient(90deg,rgba(245,138,61,.10),transparent 70%), var(--surface-100)' }}><b style={{ color: 'var(--warn)' }}>{tr('Giao dịch có đòn bẩy có rủi ro cao và có thể mất toàn bộ vốn.', 'Leveraged trading is high risk and you may lose all your capital.')}</b></div>}
      <section className="card" style={{ gap: 24, padding: 'clamp(20px,3vw,36px)' }}>
        {items.map(([h, p]) => <div key={h} style={{ display: 'grid', gap: 6 }}><h2 className="title" style={{ margin: 0, fontSize: 18 }}>{h}</h2><p style={{ margin: 0, lineHeight: 1.7, color: 'var(--ink-2)', maxWidth: 820 }}>{p}</p></div>)}
      </section>
    </main>
  );
}
