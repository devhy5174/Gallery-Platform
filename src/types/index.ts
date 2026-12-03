export type AppScreen = "setup" | "entry" | "gallery" | "media-room" | "payment" | "signup";

export type FlowerType = "rose" | "tulip" | "cherry" | "sunflower" | "chrysanthemum" | "bouquet";

export interface FlowerEntry {
  id: string;
  type: FlowerType;
  name: string;
  message: string;
  createdAt: number;
  rotation: number; // -12 ~ 12 deg (3D 살짝 기울기용)
}

export interface ArtworkItem {
  id: string;        // 로컬 React key
  dbId?: string;     // Supabase artworks.id (로드된 경우)
  title: string;
  description: string;
  imageUrl: string;  // blob URL (업로드 전) 또는 Storage public URL (저장 후)
  file?: File;       // 새로 업로드한 경우에만 존재
}

export interface ExhibitionData {
  title: string;
  description: string;
  artworks: ArtworkItem[];
  themeId?: string;
  bgm?: string;  // public/music/ 하위 파일명
}
