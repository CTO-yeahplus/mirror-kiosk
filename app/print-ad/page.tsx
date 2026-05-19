// app/print-ad/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePhotoStore } from "../../store/usePhotoStore";

export default function PrintAdPage() {
  const router = useRouter();
  const { tempPhotos, selectedFrame, clearStore } = usePhotoStore();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [adIndex, setAdIndex] = useState(0);
  const ads = ["/ads/ad1.mp4", "/ads/ad2.mp4"]; // public/ads/ 폴더에 영상 필요

  useEffect(() => {
    if (tempPhotos.length === 0 || !selectedFrame) {
      router.push("/");
      return;
    }

    // 1. 이미지 병합 및 인쇄 트리거
    mergeAndPrint();

    // 2. 비디오 재생 완료 이벤트 리스너
    const video = videoRef.current;
    if (video) {
      video.onended = () => {
        if (adIndex === 0) {
          setAdIndex(1); // 두 번째 광고로 전환
        } else {
          // 모든 광고 종료 후 초기화 및 인트로 이동
          finishSession();
        }
      };
    }
  }, [adIndex]);

  // [고화질 이미지 병합 로직]
  const mergeAndPrint = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedFrame) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // HiTi 525L 300dpi 권장 해상도 (4x6인치 = 1200x1800px)
    canvas.width = 1200;
    canvas.height = 1800;

    // 사진 1 로드 및 그리기
    const img1 = new Image();
    img1.src = tempPhotos[0];
    await img1.decode();
    ctx.drawImage(img1, 60, 90, 1080, 756); // 프레임 위치에 맞춰 조정 필요

    // 사진 2 로드 및 그리기
    const img2 = new Image();
    img2.src = tempPhotos[1];
    await img2.decode();
    ctx.drawImage(img2, 60, 954, 1080, 756);

    // 프레임(오버레이) 로드 및 그리기
    const frameImg = new Image();
    frameImg.src = selectedFrame.overlayImage;
    await frameImg.decode();
    ctx.drawImage(frameImg, 0, 0, 1200, 1800);

    // 최종 병합된 Base64 데이터를 Electron으로 전송
    const finalImage = canvas.toDataURL("image/png", 1.0);
    const { ipcRenderer } = window.require("electron");
    ipcRenderer.send("print-image", finalImage);
  };

  const finishSession = () => {
    clearStore(); // Zustand 데이터 초기화 (보안)
    router.push("/"); // 인트로로 복귀
  };

  return (
    <div className="w-screen h-screen bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* 병합용 숨김 캔버스 */}
      <canvas ref={canvasRef} className="hidden" />

      {/* 광고 영상 플레이어 */}
      <video
        ref={videoRef}
        src={ads[adIndex]}
        autoPlay
        muted
        className="w-full h-full object-cover"
      />

      {/* 하단 상태 바 */}
      <div className="absolute bottom-20 w-full px-20 z-10">
        <div className="bg-white/20 backdrop-blur-md rounded-full p-8 flex items-center justify-center border border-white/30">
          <div className="flex items-center space-x-6">
            <div className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full animate-spin" />
            <p className="text-white text-3xl font-medium tracking-wider">
              사진을 예쁘게 인쇄하고 있습니다. 잠시만 기다려 주세요...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}