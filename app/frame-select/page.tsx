// app/frame-select/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePhotoStore } from "../../store/usePhotoStore";

// 프레임 데이터 하드코딩 (실제 서비스 시 /public/frames/ 폴더에 투명 PNG 준비 필요)
const FRAME_CATEGORIES = [
  {
    category: "웨딩",
    frames: [
      { id: "w1", category: "웨딩", text: "결혼을 축하합니다", overlayImage: "/frames/wedding_1.png" },
      { id: "w2", category: "웨딩", text: "HAPPY WEDDING DAY", overlayImage: "/frames/wedding_2.png" },
    ],
  },
  {
    category: "돌잔치",
    frames: [
      { id: "b1", category: "돌잔치", text: "HAPPY 1st BIRTHDAY", overlayImage: "/frames/baby_1.png" },
      { id: "b2", category: "돌잔치", text: "첫 번째 생일을 축하해♡", overlayImage: "/frames/baby_2.png" },
    ],
  },
  {
    category: "일반",
    frames: [
      { id: "n1", category: "일반", text: "반짝이는 오늘의 기록", overlayImage: "/frames/normal_1.png" },
    ],
  },
];

export default function FrameSelectPage() {
  const router = useRouter();
  const { tempPhotos, selectedFrame, setSelectedFrame } = usePhotoStore();

  // 프레임 안의 위/아래 슬롯에 들어갈 사진 상태 관리 (초기값은 찍은 순서대로)
  const [frameSlots, setFrameSlots] = useState<string[]>([]);
  // 현재 선택된 프레임 슬롯 (0: 위쪽 사진, 1: 아래쪽 사진)
  const [activeSlot, setActiveSlot] = useState<number>(0); 

  // 페이지 진입 시 사진 데이터가 없으면 인트로로 돌려보냄 (비정상 접근 방지)
  useEffect(() => {
    if (!tempPhotos || tempPhotos.length < 2) {
      alert("사진 데이터가 없습니다. 처음부터 다시 시도해주세요.");
      router.push("/");
    } else {
      // 초기 사진 세팅
      if (frameSlots.length === 0) {
        setFrameSlots([tempPhotos[0], tempPhotos[1]]);
      }
    }
    // 기본 프레임 자동 선택
    if (!selectedFrame) {
      setSelectedFrame(FRAME_CATEGORIES[0].frames[0]);
    }
  }, [tempPhotos, router, selectedFrame, setSelectedFrame, frameSlots]);

  if (!tempPhotos || tempPhotos.length < 2) return null;

  // 썸네일 클릭 시, 현재 활성화된 슬롯에 사진 적용
  const handleThumbnailClick = (photoUrl: string) => {
    const newSlots = [...frameSlots];
    newSlots[activeSlot] = photoUrl;
    setFrameSlots(newSlots);
    
    // 사진을 넣은 후, 다음 슬롯으로 자동 포커스 이동 (편의성)
    setActiveSlot((prev) => (prev === 0 ? 1 : 0));
  };

  const handlePrint = () => {
    if (!selectedFrame) return;
    
    // TODO: 최종적으로 합성할 때 frameSlots 배열의 순서대로 인쇄되도록 
    // Zustand 스토어에 업데이트 로직을 추가할 수 있습니다. (예: setFinalPhotos(frameSlots))
    
    // 다음 단계인 인쇄 및 광고 재생 화면으로 이동
    router.push("/print-ad");
  };

  return (
    <div className="w-screen h-screen bg-[#f5f5f5] flex flex-col">
      
      {/* --- 상단: 프리뷰 영역 (화면의 약 50% 차지) --- */}
      <div className="h-[50%] w-full bg-white flex flex-col items-center justify-center pt-8 pb-4 shadow-md z-10">
        <h2 className="text-3xl font-bold mb-4 text-gray-800">사진을 배치하고 프레임을 선택해 주세요</h2>
        
        <div className="flex flex-row items-center justify-center gap-12 h-full pb-4">
          
          {/* 1. 촬영한 원본 사진 리스트 (클릭해서 선택) */}
          <div className="flex flex-col items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-inner">
            <p className="text-gray-600 font-bold mb-2">찍은 사진 (터치)</p>
            {tempPhotos.map((photo, idx) => (
              <div 
                key={idx} 
                onClick={() => handleThumbnailClick(photo)}
                className="w-32 h-24 bg-gray-200 rounded-lg overflow-hidden cursor-pointer active:scale-95 transition-transform border-4 border-transparent hover:border-[#D4AF37] shadow-md"
              >
                <img src={photo} alt={`썸네일 ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
            <p className="text-xs text-gray-400 mt-2 text-center w-32 break-keep">
              원하는 위치(위/아래)를 누르고 사진을 선택하세요.
            </p>
          </div>

          {/* 2. 합성 프리뷰 컨테이너 (실제 인쇄될 1200x1600(3:4) 비율을 450x600으로 축소하여 흉내냄) */}
          <div className="relative w-[450px] h-[600px] bg-gray-200 shadow-2xl border border-gray-300 rounded-sm">
            
            {/* 상단 컷 (활성화 시 노란 테두리) */}
            <div 
              onClick={() => setActiveSlot(0)}
              className={`absolute top-[4%] left-[4%] w-[92%] h-[44%] bg-black cursor-pointer transition-all ${
                activeSlot === 0 ? 'ring-4 ring-offset-2 ring-[#D4AF37] z-20 scale-[1.01]' : 'z-0'
              }`}
            >
              {frameSlots[0] && <img src={frameSlots[0]} alt="컷 1" className="w-full h-full object-cover" />}
            </div>

            {/* 하단 컷 (활성화 시 노란 테두리) */}
            <div 
              onClick={() => setActiveSlot(1)}
              className={`absolute bottom-[4%] left-[4%] w-[92%] h-[44%] bg-black cursor-pointer transition-all ${
                activeSlot === 1 ? 'ring-4 ring-offset-2 ring-[#D4AF37] z-20 scale-[1.01]' : 'z-0'
              }`}
            >
              {frameSlots[1] && <img src={frameSlots[1]} alt="컷 2" className="w-full h-full object-cover" />}
            </div>
            
            {/* 선택된 프레임 오버레이 (가운데가 뚫린 투명 PNG) */}
            {selectedFrame && (
              <img 
                src={selectedFrame.overlayImage} 
                alt="프레임" 
                className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10" 
              />
            )}
          </div>

        </div>
      </div>

      {/* --- 하단: 프레임 디자인 선택 영역 (화면의 50% 차지) --- */}
      <div className="h-[50%] w-full flex flex-col p-8 overflow-y-auto">
        {FRAME_CATEGORIES.map((cat, index) => (
          <div key={index} className="mb-8">
            <div className="flex items-center mb-4">
              <span className="bg-[#D4AF37] text-white px-4 py-1 rounded-full text-lg font-bold mr-3">
                {cat.category}
              </span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {cat.frames.map((frame) => (
                <div
                  key={frame.id}
                  onClick={() => setSelectedFrame(frame)}
                  className={`
                    flex flex-col items-center justify-center p-6 bg-white rounded-2xl cursor-pointer
                    transition-all duration-200 border-4 
                    ${selectedFrame?.id === frame.id ? 'border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.4)] scale-[1.02]' : 'border-transparent shadow'}
                  `}
                >
                  <p className="text-2xl font-semibold text-gray-800 text-center break-keep">
                    {frame.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {/* 인쇄 버튼 */}
        <button
          onClick={handlePrint}
          className="mt-auto w-full py-8 bg-gray-900 text-white text-4xl font-bold rounded-2xl active:bg-gray-700 transition-colors shadow-xl"
        >
          이 사진과 프레임으로 인쇄하기
        </button>
      </div>
    </div>
  );
}