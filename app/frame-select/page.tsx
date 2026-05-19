// app/frame-select/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePhotoStore } from "../../store/usePhotoStore";

// 프레임 데이터 하드코딩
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

  // 2장 중 최종적으로 선택한 1장의 사진만 관리
  const [selectedPhoto, setSelectedPhoto] = useState<string>("");

  useEffect(() => {
    if (!tempPhotos || tempPhotos.length < 2) {
      alert("사진 데이터가 없습니다. 처음부터 다시 시도해주세요.");
      router.push("/");
    } else {
      // 페이지 로드 시 첫 번째 사진을 기본 선택값으로 지정
      if (!selectedPhoto) {
        setSelectedPhoto(tempPhotos[0]);
      }
    }
    
    // 기본 프레임 자동 선택
    if (!selectedFrame) {
      setSelectedFrame(FRAME_CATEGORIES[0].frames[0]);
    }
  }, [tempPhotos, router, selectedFrame, setSelectedFrame, selectedPhoto]);

  if (!tempPhotos || tempPhotos.length < 2) return null;

  const handlePrint = () => {
    if (!selectedFrame || !selectedPhoto) return;
    
    // TODO: 인쇄 로직에 selectedPhoto 1장만 전달하도록 구현 필요
    router.push("/print-ad");
  };

  return (
    <div className="w-screen h-screen bg-[#f5f5f5] flex flex-col">
      
      {/* --- 상단: 프리뷰 영역 (화면의 약 50% 차지) --- */}
      <div className="h-[50%] w-full bg-white flex flex-col items-center pt-6 pb-4 shadow-md z-10">
        <h2 className="text-2xl lg:text-3xl font-bold mb-4 text-gray-800 shrink-0">
          인쇄할 사진 1장과 프레임을 선택해 주세요
        </h2>
        
        {/* 중앙 프리뷰 컨테이너 (화면 높이에 맞춰 자동 축소되지만 1200x1600 비율 유지) */}
        <div className="flex-1 min-h-0 flex flex-row items-center justify-center gap-8 w-full pb-2">
          
          {/* 1. 촬영한 원본 사진 리스트 (클릭해서 1장 선택) */}
          <div className="flex flex-col items-center justify-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-inner h-full">
            <p className="text-gray-600 font-bold mb-1 text-sm">찍은 사진 (터치)</p>
            {tempPhotos.map((photo, idx) => (
              <div 
                key={idx} 
                onClick={() => setSelectedPhoto(photo)}
                className={`w-28 lg:w-32 aspect-[3/2] bg-gray-200 rounded-lg overflow-hidden cursor-pointer active:scale-95 transition-all border-4 shadow-md
                  ${selectedPhoto === photo ? 'border-[#D4AF37] scale-105' : 'border-transparent hover:border-gray-300'}
                `}
              >
                <img src={photo} alt={`썸네일 ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>

          {/* 2. 합성 프리뷰 컨테이너 (h-full과 aspect-[3/4]를 통해 반응형 1200x1600 구현) */}
          <div className="relative h-full aspect-[3/4] bg-gray-200 shadow-2xl border border-gray-300 rounded-sm overflow-hidden">
            
            {/* 사진 배치 영역 (y: 200 ~ 1265) */}
            {selectedPhoto && (
              <div 
                className="absolute bg-black z-0"
                style={{
                  top: '12.5%',        // 200 / 1600
                  height: '66.5625%',  // (1265 - 200) / 1600
                  left: '0%',          // X좌표 지정이 없어 좌우 여백 6%씩 임의 적용
                  width: '100%'         // 중앙 정렬
                }}
              >
                <img src={selectedPhoto} alt="선택된 사진" className="w-full h-full object-cover" />
              </div>
            )}
            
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
      <div className="h-[50%] w-full flex flex-col p-6 lg:p-8 overflow-y-auto">
        {FRAME_CATEGORIES.map((cat, index) => (
          <div key={index} className="mb-6 lg:mb-8">
            <div className="flex items-center mb-4">
              <span className="bg-[#D4AF37] text-white px-4 py-1 rounded-full text-base lg:text-lg font-bold mr-3">
                {cat.category}
              </span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 lg:gap-4">
              {cat.frames.map((frame) => (
                <div
                  key={frame.id}
                  onClick={() => setSelectedFrame(frame)}
                  className={`
                    flex flex-col items-center justify-center p-4 lg:p-6 bg-white rounded-2xl cursor-pointer
                    transition-all duration-200 border-4 
                    ${selectedFrame?.id === frame.id ? 'border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.4)] scale-[1.02]' : 'border-transparent shadow'}
                  `}
                >
                  <p className="text-xl lg:text-2xl font-semibold text-gray-800 text-center break-keep">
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
          className="mt-auto w-full py-6 lg:py-8 bg-gray-900 text-white text-3xl lg:text-4xl font-bold rounded-2xl active:bg-gray-700 transition-colors shadow-xl"
        >
          이 사진과 프레임으로 인쇄하기
        </button>
      </div>
    </div>
  );
}