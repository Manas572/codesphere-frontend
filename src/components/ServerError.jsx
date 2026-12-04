import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useServerError } from './ErrorContext';


const ServerError = ({
  message: propMessage,
  errorType: propType,
  detail: propDetail,
  onRetry,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { serverError, clearServerError } = useServerError();

  const resolvedType =
    propType ||
    serverError?.type ||
    location.state?.type ||
    'Server Error';

  const resolvedMessage =
    propMessage ||
    serverError?.message ||
    location.state?.message ||
    'Something went wrong while reaching the server. Please try again in a moment.';

  const resolvedDetail =
    propDetail ||
    serverError?.detail ||
    location.state?.detail ||
    '';

  const handleRetry = () => {
    clearServerError();
    if (onRetry) {
      onRetry();
    } else if (location.state?.from) {
      navigate(location.state.from, { replace: true });
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#09090b] text-zinc-100">
      <header className="w-full px-6 py-5">
        <Link to="/" className="text-2xl font-semibold text-white hover:text-[#f08c5c]">
          CodeSphere
        </Link>
      </header>

      <main className="flex-1 flex items-center max-w-5xl w-full mx-auto px-6 md:px-10 py-16">
        <div className="grid md:grid-cols-12 gap-12 md:gap-10 items-center w-full">
          {/* Left: Dark-mode stacked server & sleeping dog SVG */}
          <div className="md:col-span-6 flex justify-center">
            <svg
              viewBox="0 0 420 320"
              className="w-full max-w-[400px] h-auto select-none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Floor line */}
              <line
                x1="18"
                y1="232"
                x2="402"
                y2="232"
                stroke="#27272a"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Stacked server blades */}
              {[40, 78, 116, 154, 192].map((y, idx) => (
                <g key={y}>
                  {/* Blade body */}
                  <rect
                    x="44"
                    y={y}
                    width="174"
                    height="36"
                    rx="7"
                    fill="#121318"
                    stroke="#52525b"
                    strokeWidth="1.75"
                  />
                  {/* Bottom recessed tray */}
                  <path
                    d={`M54 ${y + 36} V${y + 30} C54 ${y + 27.5} 56 ${y + 26} 58.5 ${y + 26} H120 C123 ${y + 26} 125 ${y + 28} 126 ${y + 31} L128 ${y + 36}`}
                    fill="#1a1b23"
                    stroke="#3f3f46"
                    strokeWidth="1.4"
                  />
                  {/* Connector notch between blades */}
                  {idx < 4 && (
                    <>
                      <line
                        x1="66"
                        y1={y + 36}
                        x2="66"
                        y2={y + 38}
                        stroke="#52525b"
                        strokeWidth="1.75"
                      />
                      <line
                        x1="196"
                        y1={y + 36}
                        x2="196"
                        y2={y + 38}
                        stroke="#52525b"
                        strokeWidth="1.75"
                      />
                    </>
                  )}
                  {/* Left status dots */}
                  <circle cx="58" cy={y + 15} r="2.2" fill="#71717a" />
                  <circle cx="67" cy={y + 15} r="2.2" fill="#71717a" />
                  <circle
                    cx="76"
                    cy={y + 15}
                    r="2.2"
                    fill={idx === 0 ? '#f08c5c' : '#52525b'}
                  />
                  {/* Right vent line + indicator */}
                  <line
                    x1="142"
                    y1={y + 15}
                    x2="190"
                    y2={y + 15}
                    stroke="#3f3f46"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="203"
                    cy={y + 15}
                    r="2.4"
                    fill={idx === 0 ? '#f08c5c' : '#3f3f46'}
                  />
                </g>
              ))}

              {/* Wall power outlet */}
              <g>
                <rect
                  x="324"
                  y="176"
                  width="38"
                  height="38"
                  rx="7"
                  fill="#121318"
                  stroke="#52525b"
                  strokeWidth="1.75"
                />
                <circle
                  cx="343"
                  cy="195"
                  r="11"
                  stroke="#f08c5c"
                  strokeWidth="1.75"
                />
                <circle cx="339" cy="195" r="1.8" fill="#f08c5c" />
                <circle cx="347" cy="195" r="1.8" fill="#f08c5c" />
              </g>

              {/* Sleeping dog (dark fill masks the server behind it) */}
              <g
                stroke="#60a5fa"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Tail */}
                <path
                  d="M150 224 C132 230, 134 252, 158 258 C170 261, 174 268, 170 276 C184 268, 190 252, 184 240"
                  fill="#09090b"
                />
                {/* Curled body */}
                <path
                  d="M150 226 C144 202, 166 184, 198 184 C222 184, 236 192, 246 204 L248 236 C216 242, 172 242, 150 226 Z"
                  fill="#0b0d13"
                />
                {/* Hind leg contour */}
                <path d="M174 236 C174 216, 196 206, 212 214" />

                {/* Right ear peeking behind head */}
                <path
                  d="M278 188 C292 190, 304 204, 306 220 C298 222, 290 218, 286 208"
                  fill="#0b0d13"
                />
                {/* Head */}
                <path
                  d="M236 188 C248 174, 274 176, 286 194 C296 204, 296 218, 284 226 C270 234, 246 234, 234 222 Z"
                  fill="#0b0d13"
                />
                {/* Left floppy ear */}
                <path
                  d="M242 182 C226 186, 218 206, 224 224 C236 224, 248 218, 252 204 C252 194, 248 186, 242 182 Z"
                  fill="#0b0d13"
                />
                {/* Closed sleepy eyes */}
                <path d="M256 204 Q261 199 266 204" />
                <path d="M273 203 Q278 198 283 203" />
                {/* Nose */}
                <ellipse
                  cx="268"
                  cy="220"
                  rx="8"
                  ry="5.5"
                  fill="#0b0d13"
                />
                {/* Soft smile */}
                <path d="M247 218 Q252 223 259 221" />
                {/* Tucked front paws */}
                <path
                  d="M280 226 C284 222, 294 222, 298 228 C300 233, 296 237, 284 237 C278 237, 276 230, 280 226 Z"
                  fill="#0b0d13"
                />
                <path d="M288 228 L290 236" />
                <path d="M293 228 L295 235" />
              </g>

              {/* Unplugged power cord */}
              <path
                d="M284 238 C246 246, 198 246, 198 260 C198 273, 256 268, 256 283 C256 289, 250 293, 244 296"
                stroke="#a1a1aa"
                strokeWidth="2.1"
                strokeLinecap="round"
              />

              {/* Detached two-prong plug */}
              <g transform="translate(242 297) rotate(32)">
                <path
                  d="M-6 -6 H6 V2 C6 5 3.5 7 0 7 C-3.5 7 -6 5 -6 2 Z"
                  fill="#18181b"
                  stroke="#a1a1aa"
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <line
                  x1="-8"
                  y1="-6"
                  x2="8"
                  y2="-6"
                  stroke="#a1a1aa"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="-3"
                  y1="-6"
                  x2="-3"
                  y2="-13"
                  stroke="#f08c5c"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="3"
                  y1="-6"
                  x2="3"
                  y2="-13"
                  stroke="#f08c5c"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>

          {/* Right: Server Error typography + Context-driven message */}
          <div className="md:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#f08c5c]">
              {resolvedType}
            </p>

            <h1 className="mt-3 text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08]">
              Internal Server Error
            </h1>

            {/* Dynamic error message passed via ErrorContext */}
            <div className="mt-5 rounded-lg border border-zinc-800/90 bg-[#111114] px-4 py-3.5 max-w-md">
              <p role="alert" className="text-sm sm:text-base text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">
                {resolvedMessage}
              </p>
              {resolvedDetail && (
                <p className="mt-2 pt-2 border-t border-zinc-800/80 font-mono text-xs text-zinc-500 whitespace-pre-wrap break-words">
                  {resolvedDetail}
                </p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center justify-center rounded-lg bg-[#f08c5c] text-[#09090b] px-5 py-2.5 text-sm font-semibold hover:bg-[#f49d73] transition-colors cursor-pointer"
              >
                Try again
              </button>

              <Link
                to="/"
                onClick={clearServerError}
                className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 px-5 py-2.5 text-sm font-medium hover:border-zinc-600 hover:text-white transition-colors"
              >
                ← Back to home
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ServerError;