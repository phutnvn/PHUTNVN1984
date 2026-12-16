"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface SplitWordmarkHeroProps {
  workplace: string;
  officeLocation: string;
  address: string;
  bio: string;
  activeCoursesCount: number;
  openAssignmentsCount: number;
  cutoutSrc?: string;
  cutoutWidth?: number;
  cutoutHeight?: number;
}

export default function SplitWordmarkHero({
  workplace,
  officeLocation,
  address,
  bio,
  activeCoursesCount,
  openAssignmentsCount,
  cutoutSrc = "/images/lecturer-cutout.png",
  cutoutWidth = 1024,
  cutoutHeight = 1024,
}: SplitWordmarkHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Reveal above-the-fold wordmark & subject on requestAnimationFrame (never observed)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);

    if (prefersReduced) {
      setLoaded(true);
      return;
    }

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setLoaded(true));
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  // Scroll-position-bound split wordmark & rising cut-out subject
  useEffect(() => {
    if (reducedMotion) return;

    let ticking = false;
    const update = () => {
      const el = heroRef.current;
      if (!el) return;
      const h = el.offsetHeight || window.innerHeight;
      const p = Math.min(Math.max(window.scrollY / h, 0), 1);
      setProgress(p);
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
  }, [reducedMotion]);

  const upperTransform = reducedMotion
    ? "none"
    : `translate3d(${(progress * 5).toFixed(2)}vw, ${(-progress * 20).toFixed(2)}vh, 0)`;

  const lowerTransform = reducedMotion
    ? "none"
    : `translate3d(${(-progress * 4).toFixed(2)}vw, ${(progress * 20).toFixed(2)}vh, 0)`;

  const subjectTransform = reducedMotion
    ? "none"
    : `translate3d(0, ${(-progress * 24).toFixed(2)}vh, 0) scale(${(1 + progress * 0.06).toFixed(3)})`;

  return (
    <section
      ref={heroRef}
      className="relative mt-[60px] min-h-[calc(100vh-60px)] bg-[#DCD7CB] overflow-hidden isolate border-b border-[rgba(26,25,23,0.16)] flex flex-col justify-between"
    >
      {/* SPLIT-WORDMARK BRACKET + CUT-OUT SUBJECT */}
      {/* Lower wordmark line: BENEATH subject (z-10) */}
      <div
        aria-hidden="true"
        style={{
          transform: lowerTransform,
          opacity: loaded ? 1 : 0,
          transition: loaded
            ? "opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1)"
            : "none",
        }}
        className="pointer-events-none select-none absolute inset-x-0 bottom-[6vh] sm:bottom-[8vh] z-10 px-4 sm:px-8 text-right will-change-transform"
      >
        <p className="editorial-serif text-[clamp(74px,17.5vw,258px)] leading-[0.82] tracking-[-0.02em] text-[#1A1917] whitespace-nowrap">
          MINH PHU<span className="text-[#9B3418]">.</span>
        </p>
      </div>

      {/* Cut-out Subject: BETWEEN upper (z-30) and lower (z-10) wordmark lines, sized by HEIGHT */}
      <div
        style={{
          transform: subjectTransform,
          opacity: loaded ? 1 : 0,
          transition: loaded
            ? "opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1) 0.08s"
            : "none",
        }}
        className="pointer-events-none select-none absolute bottom-0 right-[2vw] sm:right-[6vw] lg:right-[10vw] z-20 h-[44vh] sm:h-[58vh] lg:h-[74vh] max-h-[680px] flex items-end justify-end will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cutoutSrc}
          alt="ThS. Trịnh Minh Phú — Giảng viên Khoa Toán - Tin"
          width={cutoutWidth}
          height={cutoutHeight}
          style={{ height: "100%", width: "auto" }}
          className="max-w-[82vw] sm:max-w-[54vw] lg:max-w-[46vw] object-contain object-bottom cutout-subject-shadow"
        />
      </div>

      {/* Upper wordmark line: ABOVE subject (z-30) */}
      <div
        aria-hidden="true"
        style={{
          transform: upperTransform,
          opacity: loaded ? 1 : 0,
          transition: loaded
            ? "opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1)"
            : "none",
        }}
        className="pointer-events-none select-none absolute inset-x-0 bottom-[26vh] sm:bottom-[34vh] lg:bottom-[38vh] z-30 px-4 sm:px-8 text-right will-change-transform"
      >
        <p className="editorial-serif text-[clamp(74px,17.5vw,258px)] leading-[0.82] tracking-[-0.02em] text-[#1A1917] whitespace-nowrap">
          TRINH
        </p>
      </div>

      {/* LEFT COPY STACK (<= 44vw on desktop, above background layers) */}
      <div className="relative z-40 max-w-[1440px] w-full mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-8 flex-1 flex flex-col justify-between">
        <div
          style={{
            opacity: loaded ? 1 : 0,
            transform: loaded ? "translateY(0)" : "translateY(18px)",
            transition: reducedMotion
              ? "none"
              : "opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="w-full lg:max-w-[44vw] space-y-6 bg-[#DCD7CB]/75 lg:bg-transparent backdrop-blur-[2px] lg:backdrop-blur-0 p-1 lg:p-0"
        >
          <p className="editorial-label text-[#9B3418]">
            {workplace}
          </p>

          <h1 className="editorial-serif text-[clamp(30px,4vw,56px)] leading-[1.04] text-[#1A1917]">
            Giảng dạy công nghệ thông tin với{" "}
            <em className="editorial-italic">tư duy nền tảng</em> và thực hành chuẩn mực.
          </h1>

          <p className="editorial-body text-[#4A4741] max-w-[52ch]">
            {bio}
          </p>

          {/* Two square buttons — zero border-radius, zero pigment fill */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/submissions"
              className="editorial-label px-6 py-3.5 rounded-none bg-[#1A1917] text-[#E7E3DA] hover:bg-[#4A4741] transition-colors whitespace-nowrap"
            >
              Nộp bài tập trực tuyến
            </Link>
            <Link
              href="/about"
              className="editorial-label px-6 py-3.5 rounded-none border border-[#1A1917] text-[#1A1917] bg-[#DCD7CB]/80 hover:border-[#9B3418] hover:text-[#9B3418] transition-colors whitespace-nowrap"
            >
              Tìm hiểu về tôi
            </Link>
          </div>
        </div>

        {/* Corner-pinned monospaced caption */}
        <div className="pt-16 sm:pt-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2 max-w-[44vw]">
          <p className="editorial-label text-[#6E6A61]">
            {officeLocation} · {address}
          </p>
          <p className="editorial-label text-[#4A4741] tabular-nums">
            {activeCoursesCount} HỌC PHẦN · {openAssignmentsCount} BÀI TẬP ĐANG MỞ
          </p>
        </div>
      </div>
    </section>
  );
}
