// app/frame-select/page.tsx
"use client";

import { useEffect } from "react";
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
      // 일반 프레임 하나 더 추가 가능
    ],
  },
];

export default function FrameSelectPage() {
  const router = useRouter();
  const { tempPhotos, selectedFrame, setSelectedFrame } = usePhotoStore();

  // 페이지 진입 시 사진 데이터가 없으면 인트로로 돌려보냄 (비정상 접근 방지)
  useEffect(() => {
    if (tempPhotos.length !== 2) {
      alert("사진 데이터가 없습니다. 처음부터 다시 시도해주세요.");
      router.push("/");
    }
    // 기본 프레임 자동 선택
    if (!selectedFrame) {
      setSelectedFrame(FRAME_CATEGORIES[0].frames[0]);
    }
  }, [tempPhotos, router, selectedFrame, setSelectedFrame]);

  if (tempPhotos.length !== 2) return null;

  const handlePrint = () => {
    if (!selectedFrame) return;
    // 다음 단계인 인쇄 및 광고 재생 화면으로 이동
    router.push("/print-ad");
  };

  return (
    <div className="w-screen h-screen bg-[#f5f5f5] flex flex-col">
      
      {/* --- 상단: 프리뷰 영역 (화면의 약 45% 차지) --- */}
      <div className="h-[45%] w-full bg-white flex flex-col items-center justify-center pt-8 pb-4 shadow-md z-10">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">프레임을 선택해 주세요</h2>
        
        {/* 합성 프리뷰 컨테이너 (실제 인쇄될 4x6 비율을 CSS로 흉내냄) */}
        <div className="relative w-[400px] h-[600px] bg-gray-200 shadow-xl border border-gray-300">
          {/* 촬영된 사진 2장 배치 */}
          <div className="absolute top-[5%] left-[5%] w-[90%] h-[42%] bg-black">
            <img src={tempPhotos[0]} alt="컷 1" className="w-full h-full object-cover" />
          </div>
          <div className="absolute bottom-[8%] left-[5%] w-[90%] h-[42%] bg-black">
            <img src={tempPhotos[1]} alt="컷 2" className="w-full h-full object-cover" />
          </div>
          
          {/* 선택된 프레임 오버레이 (가운데가 뚫린 투명 PNG) */}
          {selectedFrame && (
            <img 
              src={selectedFrame.overlayImage} 
              alt="프레임" 
              className="absolute inset-0 w-full h-full object-fill pointer-events-none" 
            />
          )}
        </div>
      </div>

      {/* --- 하단: 프레임 선택 영역 (화면의 55% 차지) --- */}
      <div className="h-[55%] w-full flex flex-col p-8 overflow-y-auto">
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
          className="mt-auto w-full py-8 bg-gray-900 text-white text-4xl font-bold rounded-2xl active:bg-gray-700 transition-colors"
        >
          이 프레임으로 인쇄하기
        </button>
      </div>
    </div>
  );
}