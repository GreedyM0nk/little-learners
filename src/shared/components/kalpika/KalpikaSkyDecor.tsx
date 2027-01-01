/**
 * Lightweight pastel rainbow arcs, twinkling stars, and floating island
 * decorative layer for magical Kalpika hero headers. Always aria-hidden.
 */
export function KalpikaSkyDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Left soft pastel rainbow arc */}
      <svg
        viewBox="0 0 260 160"
        className="absolute -top-6 -left-10 w-52 opacity-55 sm:w-72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M18 152C18 82 74 26 144 26C190 26 226 48 246 82" stroke="#F28B70" strokeWidth="10" strokeLinecap="round" />
        <path d="M30 152C30 89 81 38 144 38C185 38 217 58 235 88" stroke="#FFC94A" strokeWidth="10" strokeLinecap="round" />
        <path d="M42 152C42 96 88 50 144 50C180 50 208 67 224 94" stroke="#8ED8C7" strokeWidth="10" strokeLinecap="round" />
        <path d="M54 152C54 102 94 62 144 62C175 62 199 77 213 100" stroke="#83C9D3" strokeWidth="10" strokeLinecap="round" />
        <path d="M66 152C66 109 101 74 144 74C169 74 190 86 202 106" stroke="#8E83C8" strokeWidth="10" strokeLinecap="round" />
      </svg>

      {/* Right soft pastel rainbow arc */}
      <svg
        viewBox="0 0 220 140"
        className="absolute -right-8 bottom-0 hidden w-48 opacity-45 sm:block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M16 132C16 74 63 26 122 26C162 26 196 47 214 78" stroke="#8E83C8" strokeWidth="9" strokeLinecap="round" />
        <path d="M28 132C28 80 70 38 122 38C156 38 186 56 202 84" stroke="#83C9D3" strokeWidth="9" strokeLinecap="round" />
        <path d="M40 132C40 86 77 50 122 50C151 50 176 66 190 90" stroke="#8ED8C7" strokeWidth="9" strokeLinecap="round" />
        <path d="M52 132C52 93 83 62 122 62C146 62 166 75 178 96" stroke="#FFC94A" strokeWidth="9" strokeLinecap="round" />
      </svg>

      {/* Floating twinkling stars */}
      <svg viewBox="0 0 24 24" className="kp-twinkle absolute top-5 right-8 h-5 w-5 text-[#FFC94A]" fill="currentColor">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
      </svg>
      <svg viewBox="0 0 24 24" className="kp-twinkle-delayed absolute top-14 left-1/4 h-4 w-4 text-[#8E83C8]/70" fill="currentColor">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
      </svg>
      <svg viewBox="0 0 24 24" className="kp-twinkle absolute bottom-6 left-10 h-4 w-4 text-[#F28B70]/75" fill="currentColor">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
      </svg>
    </div>
  );
}
