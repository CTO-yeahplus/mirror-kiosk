// store/usePhotoStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface FrameType {
  id: string;
  category: string;
  text: string;
  overlayImage: string; // 투명 영역이 뚫려있는 PNG 프레임 이미지 경로
}

// 1. 상태와 함수의 타입을 완벽하게 정의합니다.
interface PhotoStore {
  tempPhotos: string[]; // photos 대신 tempPhotos로 통일
  selectedFrame: FrameType | null;
  setPhotos: (photos: string[]) => void;
  addPhoto: (photo: string) => void; // 누락되었던 addPhoto 타입 추가
  setSelectedFrame: (frame: FrameType) => void;
  clearStore: () => void;
}

// 2. create<PhotoStore> 로 위에서 만든 인터페이스를 연결해 줍니다.
export const usePhotoStore = create<PhotoStore>()(
  persist(
    (set) => ({
      tempPhotos: [], // 초기 상태
      selectedFrame: null, // 초기 상태
      
      // 함수 구현부
      setPhotos: (photos) => set({ tempPhotos: photos }),
      addPhoto: (photo) => set((state) => ({ tempPhotos: [...state.tempPhotos, photo] })),
      setSelectedFrame: (selectedFrame) => set({ selectedFrame }),
      clearStore: () => set({ tempPhotos: [], selectedFrame: null }),
    }),
    {
      name: 'kiosk-storage', // localStorage에 저장될 키 이름
      
      // ✨ 핵심: 로컬 스토리지에 저장할 상태만 필터링 (용량 초과 방지)
      partialize: (state) => ({ 
        selectedFrame: state.selectedFrame,
      }),
    }
  )
);