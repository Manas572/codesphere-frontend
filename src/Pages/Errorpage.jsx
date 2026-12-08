import { Navbar } from '@/components/Navbar';
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';


const Errorpage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="relative min-h-screen w-full flex flex-col overflow-hidden bg-[#081630] text-white"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* Subtle ambient background depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 82% 28%, rgba(75, 60, 101, 0.35) 0%, rgba(8, 22, 48, 0) 55%), radial-gradient(circle at 18% 80%, rgba(121, 183, 170, 0.08) 0%, rgba(8, 22, 48, 0) 50%)',
        }}
      />

      {/* Subtle night stars */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12%" cy="22%" r="1.2" fill="#FFFFFF" />
        <circle cx="28%" cy="15%" r="1.5" fill="#D1BD66" />
        <circle cx="44%" cy="28%" r="1" fill="#FFFFFF" />
        <circle cx="58%" cy="18%" r="1.3" fill="#79B7AA" />
        <circle cx="76%" cy="14%" r="1.2" fill="#FFFFFF" />
        <circle cx="88%" cy="24%" r="1.6" fill="#D1BD66" />
        <circle cx="35%" cy="76%" r="1" fill="#FFFFFF" />
        <circle cx="8%" cy="62%" r="1.2" fill="#79B7AA" />
      </svg>

      {/* Navbar */}
      <div className="relative z-20">
        <Navbar />
      </div>

      {/* Main full-height hero area */}
      <main className="relative z-10 flex-1 flex items-center max-w-7xl w-full mx-auto px-6 md:px-12 py-16">
        <div className="max-w-lg pb-24 lg:pb-8">
          <div className="inline-flex items-center gap-2.5 text-xs tracking-[0.26em] uppercase text-[#79B7AA] mb-4">
            <span>Error 404</span>
            <svg className="w-4 h-4 text-[#D1BD66]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.6}
                d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z"
              />
            </svg>
          </div>

          <h1
            className="text-5xl sm:text-6xl md:text-7xl leading-[1.06] text-white font-normal"
            style={{ fontFamily: "'DM Serif Display', serif" }}
          >
            Lost Off
            <span className="block">The Trail</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-white/70 leading-relaxed max-w-md">
            The page you are looking for doesn&apos;t exist or has moved. Take a breather and head back to base camp.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full bg-white text-[#081630] px-7 py-3 text-sm font-medium hover:bg-[#D1BD66] transition-colors"
            >
              Back to Home
            </Link>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center justify-center rounded-full border border-white/20 text-white/85 px-6 py-3 text-sm font-medium hover:border-[#79B7AA] hover:text-[#79B7AA] transition-colors cursor-pointer"
            >
              Go Back
            </button>
          </div>
        </div>
      </main>

      {/* Bottom-right campsite illustration in exact palette */}
      <svg
        viewBox="0 0 680 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute bottom-0 right-0 w-[95%] sm:w-[70%] lg:w-[54%] max-w-[700px] pointer-events-none select-none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="hill-frame">
            <path d="M55 420 C75 215, 195 105, 345 92 C455 82, 560 135, 650 225 C675 250, 680 320, 680 420 Z" />
          </clipPath>
          <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D1BD66" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#D1BD66" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fire-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D1BD66" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#D1BD66" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer organic arch */}
        <path
          d="M55 420 C75 215, 195 105, 345 92 C455 82, 560 135, 650 225 C675 250, 680 320, 680 420 Z"
          fill="#4B3C65"
          fillOpacity="0.55"
        />

        <g clipPath="url(#hill-frame)">
          {/* Night sky inside arch */}
          <rect x="40" y="70" width="660" height="360" fill="#182747" />

          {/* Moon & halo */}
          <circle cx="355" cy="172" r="78" fill="url(#moon-glow)" />
          <circle cx="355" cy="172" r="24" fill="#D1BD66" />
          <circle cx="355" cy="172" r="18" fill="#FFFFFF" fillOpacity="0.65" />

          {/* Distant mountain layers */}
          <path d="M40 315 L175 210 L290 285 L430 190 L570 280 L690 225 L690 420 L40 420 Z" fill="#4B3C65" fillOpacity="0.7" />
          <path d="M40 345 L140 260 L255 320 L380 235 L515 320 L690 265 L690 420 L40 420 Z" fill="#79B7AA" fillOpacity="0.32" />
          <path d="M40 370 L210 305 L345 348 L485 292 L690 340 L690 420 L40 420 Z" fill="#081630" fillOpacity="0.55" />

          {/* Pine silhouettes */}
          <polygon points="155,355 175,295 195,355" fill="#081630" fillOpacity="0.7" />
          <polygon points="182,360 198,312 214,360" fill="#081630" fillOpacity="0.55" />
          <polygon points="575,365 595,300 615,365" fill="#081630" fillOpacity="0.65" />

          {/* Ground plane */}
          <path d="M40 368 Q340 340 690 374 L690 425 L40 425 Z" fill="#081630" />

          {/* A-frame tent */}
          <polygon points="485,205 365,382 605,382" fill="#79B7AA" />
          <polygon points="485,205 425,382 545,382" fill="#4B3C65" />
          <polygon points="485,205 462,382 508,382" fill="#081630" fillOpacity="0.75" />
          <line x1="485" y1="205" x2="345" y2="385" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
          <line x1="485" y1="205" x2="625" y2="385" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />

          {/* Campfire */}
          <circle cx="315" cy="378" r="72" fill="url(#fire-glow)" />
          <rect x="292" y="392" width="46" height="8" rx="4" transform="rotate(-12 292 392)" fill="#4B3C65" />
          <rect x="294" y="388" width="46" height="8" rx="4" transform="rotate(14 294 388)" fill="#4B3C65" />
          <path d="M315 335 C332 355, 336 376, 315 392 C294 376, 298 355, 315 335 Z" fill="#D1BD66" />
          <path d="M315 352 C325 365, 326 379, 315 390 C304 379, 305 365, 315 352 Z" fill="#FFFFFF" fillOpacity="0.85" />
        </g>

        {/* Subtle arch outline */}
        <path
          d="M55 420 C75 215, 195 105, 345 92 C455 82, 560 135, 650 225 C675 250, 680 320, 680 420"
          stroke="#4B3C65"
          strokeWidth="3"
          fill="none"
        />
      </svg>
    </div>
  );
};

export default Errorpage;