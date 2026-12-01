import { useState, useCallback } from "react";
import "./FlowerGuestbook.css";

// ── 타입 ────────────────────────────────────────────────────

export type FlowerType = "rose" | "tulip" | "cherry" | "sunflower" | "chrysanthemum" | "bouquet";

export interface FlowerEntry {
  id: string;
  type: FlowerType;
  message: string;
  createdAt: number;
  rotation: number; // -12 ~ 12deg
}

// ── 상수 ────────────────────────────────────────────────────

const FLOWER_TYPES: { id: FlowerType; emoji: string; label: string }[] = [
  { id: "rose",          emoji: "🌹", label: "장미" },
  { id: "tulip",         emoji: "🌷", label: "튤립" },
  { id: "cherry",        emoji: "🌸", label: "벚꽃" },
  { id: "sunflower",     emoji: "🌻", label: "해바라기" },
  { id: "chrysanthemum", emoji: "🌼", label: "국화" },
  { id: "bouquet",       emoji: "💐", label: "꽃다발" },
];

const EMOJI: Record<FlowerType, string> = Object.fromEntries(
  FLOWER_TYPES.map((f) => [f.id, f.emoji])
) as Record<FlowerType, string>;

const MAX_DISPLAY = 30;

// ── DEV 초기 샘플 데이터 ─────────────────────────────────────

const SAMPLE_FLOWERS: FlowerEntry[] = [
  { id: "s1", type: "rose",          message: "너무 아름다워요",   createdAt: 1, rotation: -8  },
  { id: "s2", type: "tulip",         message: "",                  createdAt: 2, rotation:  5  },
  { id: "s3", type: "cherry",        message: "감동받았습니다",    createdAt: 3, rotation: -3  },
  { id: "s4", type: "bouquet",       message: "",                  createdAt: 4, rotation:  10 },
  { id: "s5", type: "sunflower",     message: "작가님 응원해요!",  createdAt: 5, rotation: -6  },
  { id: "s6", type: "chrysanthemum", message: "",                  createdAt: 6, rotation:  2  },
  { id: "s7", type: "rose",          message: "또 오고 싶어요",    createdAt: 7, rotation: -11 },
  { id: "s8", type: "tulip",         message: "",                  createdAt: 8, rotation:  7  },
];

// ── Props ────────────────────────────────────────────────────

interface Props {
  /** Supabase 연동 시 사용 — 현재는 로컬 state */
  exhibitionId?: string;
  initialFlowers?: FlowerEntry[];
}

// ── 컴포넌트 ─────────────────────────────────────────────────

export default function FlowerGuestbook({ initialFlowers = SAMPLE_FLOWERS }: Props) {
  const [flowers, setFlowers] = useState<FlowerEntry[]>(initialFlowers);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<FlowerType>("rose");
  const [message, setMessage] = useState("");
  const [justGiven, setJustGiven] = useState<string | null>(null); // 방금 선물한 꽃 emoji

  const displayFlowers = flowers.slice(0, MAX_DISPLAY);
  const hiddenCount = Math.max(0, flowers.length - MAX_DISPLAY);

  const handleGive = useCallback(() => {
    const entry: FlowerEntry = {
      id: Math.random().toString(36).slice(2),
      type: selectedType,
      message: message.trim(),
      createdAt: Date.now(),
      rotation: Math.round((Math.random() - 0.5) * 24),
    };
    setFlowers((prev) => [...prev, entry]);
    setJustGiven(EMOJI[selectedType]);
    setMessage("");
    setModalOpen(false);

    setTimeout(() => setJustGiven(null), 2200);
  }, [selectedType, message]);

  return (
    <div className="flower-guestbook">

      {/* 꽃밭 */}
      <div className="flower-garden">
        {flowers.length === 0 ? (
          <p className="flower-garden__empty">아직 꽃이 없어요. 첫 번째 꽃을 선물해보세요!</p>
        ) : (
          <>
            <div className="flower-garden__blooms">
              {displayFlowers.map((f) => (
                <span
                  key={f.id}
                  className={`flower-bloom${f.message ? " flower-bloom--msg" : ""}`}
                  style={{ "--rot": `${f.rotation}deg` } as React.CSSProperties}
                  title={f.message || undefined}
                >
                  {EMOJI[f.type]}
                </span>
              ))}
              {hiddenCount > 0 && (
                <span className="flower-bloom flower-bloom--more">+{hiddenCount}</span>
              )}
            </div>
            <p className="flower-garden__count">
              {flowers.length}송이의 꽃이 피어있어요
            </p>
          </>
        )}
      </div>

      {/* 선물하기 버튼 */}
      <button className="flower-give-btn" onClick={() => setModalOpen(true)}>
        🌸 꽃 선물하기
      </button>

      {/* 방금 선물 토스트 */}
      {justGiven && (
        <div className="flower-toast">
          {justGiven} 꽃을 선물했어요!
        </div>
      )}

      {/* 모달 */}
      {modalOpen && (
        <div className="flower-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="flower-modal" onClick={(e) => e.stopPropagation()}>

            <h3 className="flower-modal__title">꽃 선물하기</h3>
            <p className="flower-modal__desc">전시가 마음에 들었나요? 꽃을 남겨보세요.</p>

            {/* 꽃 선택 */}
            <div className="flower-picker">
              {FLOWER_TYPES.map((f) => (
                <button
                  key={f.id}
                  className={`flower-picker__item${selectedType === f.id ? " flower-picker__item--selected" : ""}`}
                  onClick={() => setSelectedType(f.id)}
                >
                  <span className="flower-picker__emoji">{f.emoji}</span>
                  <span className="flower-picker__label">{f.label}</span>
                </button>
              ))}
            </div>

            {/* 메시지 */}
            <div className="flower-modal__field">
              <label className="flower-modal__label">짧은 메시지 (선택)</label>
              <input
                className="flower-modal__input"
                type="text"
                placeholder="ex. 너무 아름다워요"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={30}
              />
            </div>

            <div className="flower-modal__actions">
              <button className="flower-modal__cancel" onClick={() => setModalOpen(false)}>
                취소
              </button>
              <button className="flower-modal__submit" onClick={handleGive}>
                {EMOJI[selectedType]} 선물하기
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
