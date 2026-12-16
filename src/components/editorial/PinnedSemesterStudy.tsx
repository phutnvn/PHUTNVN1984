"use client";

import { useEffect, useRef, useState } from "react";

interface PinnedSemesterStudyProps {
  totalSubmissions: number;
  totalResources: number;
  openAssignments: number;
}

export default function PinnedSemesterStudy({
  totalSubmissions,
  totalResources,
  openAssignments,
}: PinnedSemesterStudyProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setProgress(0.5);
      return;
    }

    let ticking = false;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
      } else {
        const raw = -rect.top / scrollable;
        setProgress(Math.min(Math.max(raw, 0), 1));
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Single stated mathematical model:
  // 15-week semester, 45 teaching periods, semi-circular arc theta in [0, pi]
  // Arc center (50, 78) in percentage coordinates; horizontal radius Rx = 36%, vertical Ry = 56%
  const thetaDeg = progress * 180;
  const thetaRad = (thetaDeg * Math.PI) / 180;

  // Percentage coordinates bound strictly to the stage container (0..100%)
  const cx = 50;
  const cy = 78;
  const rx = 36;
  const ry = 56;
  const markerX = cx - rx * Math.cos(thetaRad);
  const markerY = cy - ry * Math.sin(thetaRad);

  // Derived academic metrics from the exact same model
  const week = Math.round(1 + progress * 14);
  const periodsElapsed = (progress * 45).toFixed(1);
  const completionPct = Math.round(progress * 100);

  const phaseLabel =
    week <= 4
      ? "GIAI ĐOẠN 01 · XÂY DỰNG NỀN TẢNG LÝ THUYẾT"
      : week <= 9
      ? "GIAI ĐOẠN 02 · BÀI TẬP THỰC HÀNH & LAB"
      : week <= 13
      ? "GIAI ĐOẠN 03 · ĐỒ ÁN MÔN HỌC & NỘP BÀI TRỰC TUYẾN"
      : "GIAI ĐOẠN 04 · PHẢN BIỆN, CHẤM ĐIỂM & TỔNG KẾT";

  // SVG path on 1000x560 canvas matching percentage (cx=500, cy=436.8, rx=360, ry=313.6)
  const svgCx = cx * 10;
  const svgCy = cy * 5.6;
  const svgRx = rx * 10;
  const svgRy = ry * 5.6;
  const svgMx = markerX * 10;
  const svgMy = markerY * 5.6;

  return (
    <section
      ref={sectionRef}
      aria-label="Nghiên cứu tiến độ học kỳ theo mô hình cung học thuật"
      className="relative h-[220vh] bg-[#DCD7CB] border-b border-[rgba(26,25,23,0.16)]"
    >
      <div className="sticky top-[60px] h-[calc(100vh-60px)] flex flex-col justify-between max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-10 overflow-hidden">
        {/* Top Row: Heading & Phase */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[rgba(26,25,23,0.16)]">
          <div className="space-y-1.5">
            <p className="editorial-label text-[#9B3418]">
              02 · MÔ HÌNH HỌC KỲ 15 TUẦN (CUỘN ĐỂ QUAN SÁT)
            </p>
            <h2 className="editorial-serif text-[clamp(28px,3.6vw,48px)] leading-[1.05] text-[#1A1917]">
              Quỹ đạo <em className="editorial-italic">tiến độ</em> học phần &amp; thu bài.
            </h2>
          </div>
          <p className="editorial-label text-[#4A4741] tabular-nums">
            {phaseLabel}
          </p>
        </div>

        {/* Center Stage: Percentage-bound SVG Arc + Travelling Pigment Marker */}
        <div className="relative flex-1 w-full max-w-4xl mx-auto my-4 flex items-center justify-center">
          <div className="relative w-full aspect-[1000/560] max-h-[52vh]">
            <svg
              viewBox="0 0 1000 560"
              className="w-full h-full block overflow-visible"
              aria-hidden="true"
            >
              {/* Baseline hairline */}
              <line
                x1={svgCx - svgRx - 40}
                y1={svgCy}
                x2={svgCx + svgRx + 40}
                y2={svgCy}
                stroke="rgba(26,25,23,0.2)"
                strokeWidth="1"
              />
              {/* Vertical center construction line */}
              <line
                x1={svgCx}
                y1={svgCy - svgRy - 20}
                x2={svgCx}
                y2={svgCy + 16}
                stroke="rgba(26,25,23,0.16)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* Full semi-circle arc track */}
              <path
                d={`M ${svgCx - svgRx} ${svgCy} A ${svgRx} ${svgRy} 0 0 1 ${svgCx + svgRx} ${svgCy}`}
                fill="none"
                stroke="rgba(26,25,23,0.22)"
                strokeWidth="1.25"
              />

              {/* Travelled arc segment */}
              {progress > 0.002 && (
                <path
                  d={`M ${svgCx - svgRx} ${svgCy} A ${svgRx} ${svgRy} 0 0 1 ${svgMx.toFixed(1)} ${svgMy.toFixed(1)}`}
                  fill="none"
                  stroke="#1A1917"
                  strokeWidth="2"
                />
              )}

              {/* Radius vector from center to marker */}
              <line
                x1={svgCx}
                y1={svgCy}
                x2={svgMx}
                y2={svgMy}
                stroke="#9B3418"
                strokeWidth="1"
              />

              {/* Milestone ticks: Weeks 1, 5, 10, 15 */}
              {[0, 4 / 14, 9 / 14, 1].map((pTick, idx) => {
                const rad = pTick * Math.PI;
                const tx = svgCx - svgRx * Math.cos(rad);
                const ty = svgCy - svgRy * Math.sin(rad);
                return (
                  <circle
                    key={idx}
                    cx={tx}
                    cy={ty}
                    r="3.5"
                    fill="#E7E3DA"
                    stroke="#1A1917"
                    strokeWidth="1.25"
                  />
                );
              })}

              {/* Center pivot */}
              <circle cx={svgCx} cy={svgCy} r="3" fill="#1A1917" />
            </svg>

            {/* Container-percentage-bound pigment marker */}
            <div
              style={{
                left: `${markerX.toFixed(3)}%`,
                top: `${markerY.toFixed(3)}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#9B3418] border border-[#1A1917]"
              aria-hidden="true"
            />

            {/* Center readout inside arc */}
            <div className="absolute inset-x-0 bottom-[18%] text-center pointer-events-none">
              <p className="editorial-serif text-[clamp(36px,6vw,78px)] leading-none text-[#1A1917] tabular-nums">
                Tuần {week < 10 ? `0${week}` : week}
              </p>
              <p className="editorial-label text-[#6E6A61] mt-2">
                HỆ THỐNG GHI NHẬN: {totalSubmissions} BÀI NỘP · {totalResources} HỌC LIỆU · {openAssignments} ĐỢT ĐANG MỞ
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Computed Readouts Row — derived from the exact same model */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-[rgba(26,25,23,0.16)] pt-4 gap-y-4 gap-x-6">
          <div>
            <p className="editorial-label text-[#9B3418]">GÓC CUNG (θ)</p>
            <p className="editorial-serif text-2xl sm:text-3xl text-[#1A1917] tabular-nums mt-1">
              {thetaDeg.toFixed(1)}&deg;
            </p>
          </div>
          <div>
            <p className="editorial-label text-[#9B3418]">TUẦN HỌC KỲ</p>
            <p className="editorial-serif text-2xl sm:text-3xl text-[#1A1917] tabular-nums mt-1">
              {week} / 15
            </p>
          </div>
          <div>
            <p className="editorial-label text-[#9B3418]">THỜI LƯỢNG TÍCH LŨY</p>
            <p className="editorial-serif text-2xl sm:text-3xl text-[#1A1917] tabular-nums mt-1">
              {periodsElapsed} / 45 tiết
            </p>
          </div>
          <div>
            <p className="editorial-label text-[#9B3418]">TỶ LỆ HOÀN THÀNH</p>
            <p className="editorial-serif text-2xl sm:text-3xl text-[#1A1917] tabular-nums mt-1">
              {completionPct}%
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
