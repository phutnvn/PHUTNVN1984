export default function CourseScaleDrawing() {
  // Strictly to scale: 1 standard university course = 45 periods (3 credits)
  // Scale factor: 1 period = 10 SVG units -> total width = 450 units (x: 55 to 505)
  // Theory = 30 periods = 300 units (66.7%), Practice/Lab = 15 periods = 150 units (33.3%)
  // Assessment bar (total 100% = 450 units): Process/Lab 40% = 180 units, Final Exam 60% = 270 units
  return (
    <div className="w-full bg-[#E7E3DA] border border-[rgba(26,25,23,0.16)] p-4 sm:p-6">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[rgba(26,25,23,0.16)]">
        <span className="editorial-label text-[#9B3418]">FIG. 01 · TỶ LỆ 1:10 TIẾT</span>
        <span className="editorial-label text-[#6E6A61]">45 TIẾT / 3 TÍN CHỈ</span>
      </div>

      <svg
        viewBox="0 0 560 360"
        className="w-full h-auto block"
        role="img"
        aria-label="Bản vẽ kỹ thuật tỷ lệ 1:10 cấu trúc học phần đại học 45 tiết gồm 30 tiết lý thuyết và 15 tiết thực hành"
      >
        {/* Construction grid hairlines (every 50 units = 5 periods) */}
        <g stroke="rgba(26,25,23,0.12)" strokeWidth="0.75">
          {[55, 105, 155, 205, 255, 305, 355, 405, 455, 505].map((x) => (
            <line key={x} x1={x} y1={32} x2={x} y2={310} />
          ))}
          {[60, 120, 180, 240, 300].map((y) => (
            <line key={y} x1={40} y1={y} x2={520} y2={y} />
          ))}
        </g>

        {/* Top total dimension line: 45 periods = 450 units */}
        <g stroke="rgba(26,25,23,0.45)" strokeWidth="0.75">
          <line x1={55} y1={46} x2={505} y2={46} />
          <line x1={55} y1={40} x2={55} y2={54} />
          <line x1={505} y1={40} x2={505} y2={54} />
        </g>
        <text
          x={280}
          y={38}
          textAnchor="middle"
          fill="#4A4741"
          fontSize="10"
          letterSpacing="0.14em"
          fontFamily="var(--font-azeret-mono), monospace"
        >
          TỔNG THỜI LƯỢNG = 45 TIẾT (450 ĐƠN VỊ)
        </text>

        {/* MAIN DRAWING GEOMETRY — Heavier stroke (1.75px) so it reads distinctly from leaders */}
        {/* Bar 1: Time allocation (30 periods Theory + 15 periods Lab) */}
        <g fill="none" stroke="#1A1917" strokeWidth="1.75">
          {/* Outer frame: 450 x 64 */}
          <rect x={55} y={84} width={450} height={64} />
          {/* Exact split at x = 55 + 300 = 355 (30 periods) */}
          <line x1={355} y1={84} x2={355} y2={148} />
          {/* Diagonal hatching inside Lab section (15 periods) */}
          <g stroke="rgba(26,25,23,0.22)" strokeWidth="0.75">
            <line x1={355} y1={148} x2={419} y2={84} />
            <line x1={385} y1={148} x2={449} y2={84} />
            <line x1={415} y1={148} x2={479} y2={84} />
            <line x1={445} y1={148} x2={505} y2={88} />
            <line x1={475} y1={148} x2={505} y2={118} />
          </g>
        </g>

        {/* Leaders & Pigment Markers for Bar 1 */}
        <circle cx={205} cy={116} r="3.5" fill="#9B3418" />
        <line x1={205} y1={116} x2={205} y2={174} stroke="rgba(26,25,23,0.4)" strokeWidth="0.75" />
        <text
          x={205}
          y={188}
          textAnchor="middle"
          fill="#1A1917"
          fontSize="10"
          letterSpacing="0.14em"
          fontFamily="var(--font-azeret-mono), monospace"
        >
          LÝ THUYẾT · 30 TIẾT (66.7%)
        </text>

        <circle cx={430} cy={116} r="3.5" fill="#9B3418" />
        <line x1={430} y1={116} x2={430} y2={174} stroke="rgba(26,25,23,0.4)" strokeWidth="0.75" />
        <text
          x={430}
          y={188}
          textAnchor="middle"
          fill="#9B3418"
          fontSize="10"
          letterSpacing="0.14em"
          fontFamily="var(--font-azeret-mono), monospace"
        >
          THỰC HÀNH · 15 TIẾT (33.3%)
        </text>

        {/* Bar 2: Assessment weight (40% Process = 180u, 60% Final = 270u) */}
        <g fill="none" stroke="#1A1917" strokeWidth="1.75">
          <rect x={55} y={224} width={450} height={46} />
          {/* Exact 40% split at x = 55 + 180 = 235 */}
          <line x1={235} y1={224} x2={235} y2={270} />
        </g>

        {/* Leaders & Pigment Markers for Bar 2 */}
        <circle cx={145} cy={247} r="3.5" fill="#9B3418" />
        <line x1={145} y1={247} x2={145} y2={296} stroke="rgba(26,25,23,0.4)" strokeWidth="0.75" />
        <text
          x={145}
          y={310}
          textAnchor="middle"
          fill="#9B3418"
          fontSize="10"
          letterSpacing="0.14em"
          fontFamily="var(--font-azeret-mono), monospace"
        >
          QUÁ TRÌNH &amp; BÀI NỘP · 40%
        </text>

        <circle cx={370} cy={247} r="3.5" fill="#1A1917" />
        <line x1={370} y1={247} x2={370} y2={296} stroke="rgba(26,25,23,0.4)" strokeWidth="0.75" />
        <text
          x={370}
          y={310}
          textAnchor="middle"
          fill="#1A1917"
          fontSize="10"
          letterSpacing="0.14em"
          fontFamily="var(--font-azeret-mono), monospace"
        >
          ĐÁNH GIÁ KẾT THÚC · 60%
        </text>

        {/* Scale Legend */}
        <text
          x={55}
          y={344}
          fill="#6E6A61"
          fontSize="9.5"
          letterSpacing="0.14em"
          fontFamily="var(--font-azeret-mono), monospace"
        >
          ĐƠN VỊ CHUẨN: 1 Ô LƯỚI = 5 TIẾT HỌC · 100% ĐÚNG TỶ LỆ
        </text>
      </svg>
    </div>
  );
}
