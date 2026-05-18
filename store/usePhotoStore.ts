// store/usePhotoStore.ts
import { create } from 'zustand';

interface FrameType {
  id: string;
  category: string;
  text: string;
  overlayImage: string; // 투명 영역이 뚫려있는 PNG 프레임 이미지 경로
}

interface PhotoStore {
  photos: string[];
  selectedFrame: FrameType | null;
  setPhotos: (photos: string[]) => void;
  setSelectedFrame: (frame: FrameType) => void;
  clearStore: () => void;
}

export const usePhotoStore = create<PhotoStore>((set) => ({
  photos: [],
  selectedFrame: null,
  setPhotos: (photos) => set({ photos }),
  setSelectedFrame: (selectedFrame) => set({ selectedFrame }),
  clearStore: () => set({ photos: [], selectedFrame: null }),
}));