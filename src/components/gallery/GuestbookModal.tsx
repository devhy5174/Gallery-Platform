import type { FlowerEntry, FlowerType } from "../../types";
import "./GuestbookModal.css";

const FLOWER_EMOJI: Record<FlowerType, string> = {
  rose:          "🌹",
  tulip:         "🌷",
  cherry:        "🌸",
  sunflower:     "🌻",
  chrysanthemum: "🌼",
  bouquet:       "💐",
};

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const min  = Math.floor(diff / 60000);
  if (min < 1)  return "방금 전";
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24)  return `${hr}시간 전`;
  return `${Math.floor(hr / 24)}일 전`;
}

interface Props {
  flowers: FlowerEntry[];
  onClose: () => void;
}

export default function GuestbookModal({ flowers, onClose }: Props) {
  const entries = [...flowers].reverse();

  return (
    <div className="guestbook-backdrop" onClick={onClose}>
      <div className="guestbook-modal" onClick={(e) => e.stopPropagation()}>

        <div className="guestbook-modal__header">
          <h2 className="guestbook-modal__title">방명록</h2>
          <p className="guestbook-modal__count">
            {flowers.length > 0 ? `${flowers.length}송이` : ""}
          </p>
          <button className="guestbook-modal__close" onClick={onClose}>✕</button>
        </div>

        <div className="guestbook-modal__divider" />

        {entries.length === 0 ? (
          <div className="guestbook-modal__empty">
            <span>🌱</span>
            <p>아직 방명록이 없어요.<br />첫 번째 꽃을 선물해보세요.</p>
          </div>
        ) : (
          <ul className="guestbook-list">
            {entries.map((f) => (
              <li key={f.id} className="guestbook-entry">
                <span className="guestbook-entry__emoji">{FLOWER_EMOJI[f.type]}</span>
                <div className="guestbook-entry__body">
                  <div className="guestbook-entry__meta">
                    <span className="guestbook-entry__name">
                      {f.name || "익명"}
                    </span>
                    <span className="guestbook-entry__time">{relativeTime(f.createdAt)}</span>
                  </div>
                  {f.message
                    ? <p className="guestbook-entry__message">"{f.message}"</p>
                    : <p className="guestbook-entry__message guestbook-entry__message--muted">꽃을 선물했어요</p>
                  }
                </div>
              </li>
            ))}
          </ul>
        )}

      </div>
    </div>
  );
}
