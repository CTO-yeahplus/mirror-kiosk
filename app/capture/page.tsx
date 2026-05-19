// app/capture/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePhotoStore } from "../../store/usePhotoStore"; // ✨ Zustand 스토어 불러오기

export default function CapturePage() {
  const router = useRouter();
  
  // ✨ 스토어에서 사진 배열을 통째로 저장하는 setPhotos 함수 가져오기
  const { setPhotos } = usePhotoStore(); 
  
  // DOM 요소 참조 (비디오 스트림 및 이미지 캡처용)
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 상태 관리
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [phase, setPhase] = useState<"idle" | "countdown" | "flash">("idle");
  const [timeLeft, setTimeLeft] = useState(8); // 8초 카운트다운
  const [photoIndex, setPhotoIndex] = useState(0); // 현재 촬영 중인 사진 인덱스 (0 또는 1)
  
  // 촬영된 사진 임시 보관 배열
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);

  // 1. 카메라 스트림 초기화 및 정리
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        // 캡처보드로 연결된 캐논 200D를 웹캠으로 인식하여 불러옵니다.
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1920, height: 1080 },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraReady(true);
        }
      } catch (error: any) {
        console.error("카메라 연결 실패 상세 에러:", error.name, error.message);
      }
    };

    startCamera();

    // 컴포넌트가 언마운트될 때 카메라 자원 반환 (메모리 누수 방지)
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // 2. 카운트다운 타이머 로직
  useEffect(() => {
    if (phase === "countdown" && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (phase === "countdown" && timeLeft === 0) {
      takePhoto(); // 카운트가 0이 되면 촬영 실행
    }
  }, [phase, timeLeft]);

  // 3. 실제 촬영 로직 (비디오 화면을 캔버스로 복사하여 이미지 추출)
  const takePhoto = () => {
    setPhase("flash"); // 화면 번쩍임 효과 트리거
    
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // 캔버스 크기를 비디오 해상도에 맞춤
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // 비디오의 현재 프레임을 캔버스에 그리기
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // base64 형태의 이미지 데이터 추출 (고화질 PNG)
        const imageUrl = canvas.toDataURL("image/png");
        
        // 이전 상태(prev)를 기반으로 최신 사진을 배열에 추가
        setCapturedPhotos((prev) => {
          const newPhotos = [...prev, imageUrl];
          
          // 비동기적인 상태 업데이트 후 동작을 위해 setTimeout 활용
          setTimeout(() => {
            if (photoIndex === 0) {
              // 첫 번째 사진 촬영 완료 -> 두 번째 촬영 준비
              setPhotoIndex(1);
              setTimeLeft(8);
              setPhase("countdown");
            } else {
              // ✨ 핵심 수정: 두 장 모두 촬영 완료 시 Zustand 스토어에 저장 후 화면 이동
              setPhotos(newPhotos); 
              router.push("/frame-select");
            }
          }, 600); // 플래시 이펙트가 끝날 때쯤 실행되도록 딜레이

          return newPhotos;
        });
      }
    }
  };

  const handleStart = () => {
    setPhase("countdown");
    setTimeLeft(8);
  };

  return (
      <div 
        suppressHydrationWarning 
        className="relative w-screen h-screen bg-black overflow-hidden flex flex-col items-center justify-center"
      >      
      {/* 웹캠 라이브 뷰 */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
      />

      {/* 이미지 추출용 숨김 캔버스 */}
      <canvas ref={canvasRef} className="hidden" />

      {/* UI 오버레이 */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-between py-24 pointer-events-none">
        
        {/* 상단 컷 수 표시 */}
        <div className="bg-black/60 text-white text-3xl font-bold px-8 py-4 rounded-full backdrop-blur-sm">
          {photoIndex + 1} / 2 컷
        </div>

        {/* 중앙 카운트다운 텍스트 */}
        {phase === "countdown" && (
          <div className="text-white text-[250px] font-bold drop-shadow-[0_0_30px_rgba(0,0,0,1)] animate-pulse">
            {timeLeft}
          </div>
        )}

        {/* 하단 촬영 시작 버튼 (대기 중일 때만 노출) */}
        {phase === "idle" && isCameraReady && (
          <button
            onClick={handleStart}
            className="pointer-events-auto bg-[#D4AF37] text-white px-16 py-6 rounded-full text-4xl font-bold shadow-[0_0_40px_rgba(212,175,55,0.6)] active:scale-95 transition-transform"
          >
            촬영 시작하기
          </button>
        )}
      </div>

      {/* 전체화면 화이트 플래시 효과 */}
      {phase === "flash" && (
        <div className="absolute inset-0 bg-white z-50 animate-flash pointer-events-none" />
      )}
    </div>
  );
}