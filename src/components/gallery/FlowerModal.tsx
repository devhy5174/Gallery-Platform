import { useState } from "react";
import type { FlowerType, FlowerEntry } from "../../types";
import "./FlowerModal.css";

const FLOWER_TYPES: { id: FlowerType; emoji: string; label: string }[] = [
  { id: "rose",          emoji: "🌹", label: "장미" },
  { id: "tulip",         emoji: "🌷", label: "튤립" },
  { id: "cherry",        emoji: "🌸", label: "벚꽃" },
  { id: "sunflower",     emoji: "🌻", label: "해바라기" },
  { id: "chrysanthemum", emoji: "🌼", label: "국화" },
  { id: "bouquet",       emoji: "💐", label: "꽃다발" },
];

interface Props {
  totalFlowers: number;
  onGive: (entry: FlowerEntry) => void;
  onClose: () => void;
}

export default function FlowerModal({ totalFlowers, onGive, onClose }: Props) {
  const [selectedType, setSelectedType] = useState<FlowerType>("rose");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    onGive({
      id: Math.random().toString(36).slice(2),
      type: selectedType,
      name: name.trim(),
      message: message.trim(),
      createdAt: Date.now(),
      rotation: Math.round((Math.random() - 0.5) * 24),
    });
    onClose();
  };

  return (
    <div className="flower-modal-backdrop" onClick={onClose}>
      <div className="flower-modal" onClick={(e) => e.stopPropagation()}>

        <div className="flower-modal__top">
          <div>
            <h3 className="flower-modal__title">꽃 선물하기</h3>
            <p className="flower-modal__count">
              {totalFlowers > 0
                ? `${totalFlowers}송이의 꽃이 피어있어요`
                : "첫 번째 꽃을 선물해보세요"}
            </p>
          </div>
          <button className="flower-modal__close" onClick={onClose}>✕</button>
        </div>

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

        {/* 이름 */}
        <div className="flower-modal__field">
          <label className="flower-modal__label">이름 (선택)</label>
          <input
            className="flower-modal__input"
            type="text"
            placeholder="ex. 홍길동"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
          />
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
            maxLength={40}
          />
        </div>

        <div className="flower-modal__actions">
          <button className="flower-modal__cancel" onClick={onClose}>취소</button>
          <button className="flower-modal__submit" onClick={handleSubmit}>
            {FLOWER_TYPES.find((f) => f.id === selectedType)?.emoji} 선물하기
          </button>
        </div>

      </div>
    </div>
  );
}
