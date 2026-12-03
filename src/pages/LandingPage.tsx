import { useNavigate, Link } from "react-router-dom";
import {
  TbBox,
  TbMovie,
  TbLink,
  TbLayoutGrid,
  TbArrowRight,
  TbCheck,
} from "react-icons/tb";
import "./LandingPage.css";

const FEATURES = [
  {
    num: "01",
    Icon: TbBox,
    title: "3D 갤러리",
    sub: "3D Gallery",
    desc: "실제 미술관처럼 공간을 걸어다니며 작품을 감상합니다.",
  },
  {
    num: "02",
    Icon: TbMovie,
    title: "미디어전시관",
    sub: "Media Room",
    desc: "음악과 함께 작품이 자동으로 흘러가는 슬라이드쇼.",
  },
  {
    num: "03",
    Icon: TbLink,
    title: "고유 URL 발급",
    sub: "Unique URL",
    desc: "링크 하나로 가족, 친구, 고객 누구에게나 공유.",
  },
  {
    num: "04",
    Icon: TbLayoutGrid,
    title: "최대 20점 전시",
    sub: "Up to 20 Works",
    desc: "사진을 올리면 슬롯에 자동 배치, 순서도 자유롭게.",
  },
];

const PRICING_LIST = [
  "고유 전시 URL 발급",
  "3D 갤러리 + 미디어전시관",
  "작품 최대 20점",
  "무제한 공유 · QR 코드",
  "전시 내용 언제든 수정",
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="lp">
      {/* ── 헤더 ── */}
      <header className="lp__header">
        <Link to="/" className="lp__logo">
          <span className="lp__logo-dot" />
          <span className="lp__logo-text">Gallery Platform</span>
        </Link>
        <button className="lp__header-btn" onClick={() => navigate("/create")}>
          전시 만들기
        </button>
      </header>

      {/* ── 히어로 ── */}
      <section className="lp__hero">
        <p className="lp__eyebrow">셀프서비스 3D 갤러리 플랫폼</p>
        <h1 className="lp__headline">
          나만의 <span className="lp__blue">온라인 전시관</span>을<br />만드세요
        </h1>
        <p className="lp__sub">
          사진 최대 20장을 올리면 3D 갤러리에 자동으로 배치됩니다.<br />
          결제 전에 먼저 직접 체험해보세요.
        </p>
        <button className="lp__cta" onClick={() => navigate("/create")}>
          무료로 먼저 만들어보기 <TbArrowRight size={18} />
        </button>
        <p className="lp__cta-hint">결제 없이 미리보기까지 무료</p>
      </section>

      {/* ── 기능 카드 ── */}
      <section className="lp__features">
        <p className="lp__section-label">FEATURES</p>
        <h2 className="lp__section-title">갤러리에 담긴 것들</h2>
        <ul className="lp__cards">
          {FEATURES.map((f) => (
            <li key={f.num} className="lp__card">
              <div className="lp__card-icon">
                <f.Icon size={28} />
              </div>
              <strong className="lp__card-title">{f.title}</strong>
              <p className="lp__card-sub">{f.sub}</p>
              <p className="lp__card-desc">{f.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 다크 섹션 ── */}
      <section className="lp__dark">
        <p className="lp__dark-label">ABOUT</p>
        <h2 className="lp__dark-title">
          결제 없이 먼저 만들고,<br />
          <span className="lp__blue">마음에 들면 개설하세요.</span>
        </h2>
        <p className="lp__dark-desc">
          설정부터 갤러리 미리보기까지 완전 무료입니다.<br />
          전시가 마음에 들 때 단 한 번의 결제로 URL을 발급받으세요.
        </p>
        <button className="lp__dark-btn" onClick={() => navigate("/create")}>
          지금 무료로 시작하기 <TbArrowRight size={16} />
        </button>
      </section>

      {/* ── 가격 ── */}
      <section className="lp__pricing">
        <p className="lp__section-label">PRICING</p>
        <h2 className="lp__section-title">한 번의 결제, 평생 이용</h2>
        <div className="lp__pricing-card">
          <p className="lp__pricing-label">전시 개설 · 평생 이용권</p>
          <p className="lp__pricing-price">₩100,000</p>
          <ul className="lp__pricing-list">
            {PRICING_LIST.map((item) => (
              <li key={item}>
                <TbCheck size={16} className="lp__check" />
                {item}
              </li>
            ))}
          </ul>
          <button className="lp__cta" onClick={() => navigate("/create")}>
            지금 만들어보기 <TbArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* ── 푸터 ── */}
      <footer className="lp__footer">
        <p>© 2027 온라인 전시관</p>
      </footer>
    </div>
  );
}
