"use client";

import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim"; // 성능 최적화를 위해 slim 사용
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function IntroPage() {
  const router = useRouter();
  const [init, setInit] = useState(false);

  // tsParticles v3 초기화 로직
  useEffect(() => {
    initParticlesEngine(async (engine) => {
      // 키오스크 메모리 최적화를 위해 loadFull 대신 loadSlim을 사용합니다.
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const handleTouch = () => {
    router.push("/capture");
  };

  // 파티클 엔진이 로드되기 전까지는 빈 검은 화면을 보여줍니다.
  if (!init) {
    return <div className="w-screen h-screen bg-black" />;
  }

  return (
    <div 
      className="relative w-screen h-screen bg-black overflow-hidden flex flex-col items-center justify-center cursor-pointer"
      onClick={handleTouch}
    >
      {/* 파티클 이펙트 백그라운드 */}
      <Particles
        id="tsparticles"
        options={{
          background: { color: { value: "#0a0a0a" } },
          fpsLimit: 60,
          particles: {
            color: { value: "#D4AF37" },
            number: { value: 60, density: { enable: true, width: 800, height: 800 } },
            opacity: { value: { min: 0.2, max: 0.6 } }, // ✨ 이 부분을 수정했습니다.
            size: { value: { min: 1, max: 3 } },
            move: {
              enable: true,
              speed: 0.8,
              direction: "top",
              outModes: { default: "out" },
            },
          },
        }}
        className="absolute inset-0 z-0"
      />

      {/* 포그라운드 컨텐츠 (로고 및 안내문구) */}
      <div className="z-10 flex flex-col items-center">
        {/* 임시 호텔 로고 영역 */}
        <div className="w-64 h-64 border-4 border-[#D4AF37] rounded-full flex items-center justify-center mb-12">
          <Image 
              src="/hotel-logo.png" 
              alt="Hotel Logo" 
              width={532} // 로고 크기에 맞게 조절
              height={584} 
              className="drop-shadow-md" // 배경이 밝아도 잘 보이도록 그림자 추가
            />
        </div>
        
        <h1 className="text-white text-4xl font-light tracking-widest animate-pulse mt-8">
          화면을 터치하여 촬영을 시작하세요
        </h1>
      </div>
    </div>
  );
}