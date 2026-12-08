import { NavLink } from 'react-router-dom';

const PORTFOLIO_URL = 'https://portfolio-two-zeta-nh4yycy6wc.vercel.app/';
const GITHUB_URL = 'https://github.com/Manas572';
const LINKEDIN_URL = 'https://www.linkedin.com/in/manas-kumar-512523326/';

const exploreLinks = [
  { name: 'Home', path: '/' },
  { name: 'Play', path: '/play' },
  { name: 'Chatbot', path: '/chatbot' },
  { name: 'Analysis', path: '/userID' },
  { name: 'Battle', path: '/Battle' },
];

const developerLinks = [
  { name: 'Portfolio', href: PORTFOLIO_URL },
  { name: 'Projects', href: `${PORTFOLIO_URL}#projects` },
  { name: 'Contact', href: `${PORTFOLIO_URL}#contact` },
  { name: 'GitHub', href: GITHUB_URL },
  { name: 'LinkedIn', href: LINKEDIN_URL },
];

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full overflow-hidden border-t border-white/[0.06] bg-[#060809] text-white">
      {/* Soft center-left ambient teal glow matching the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 46% 72% at 45% 65%, rgba(20, 148, 132, 0.24), rgba(13, 88, 82, 0.08) 52%, transparent 78%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-10 pt-20 sm:px-8">
        {/* Main grid */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          {/* Left: Brand mark + vertical stem + description */}
          <div className="flex items-start gap-4 md:col-span-5">
            {/* Icon with vertical fading line underneath */}
            <div className="flex flex-col items-center pt-0.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-400/10 font-IBMPlexBold text-xs text-cyan-300">
                &lt;/&gt;
              </span>
              <span
                aria-hidden="true"
                className="mt-2 h-20 w-[1.5px] bg-gradient-to-b from-cyan-300/75 via-teal-400/30 to-transparent"
              />
            </div>

            <div className="max-w-xs">
              <NavLink
                to="/"
                className="inline-block font-IBMPlexBold text-xl tracking-tight leading-none"
              >
                <span className="text-white">Code</span>
                <span className="text-white/60">Sphere</span>
              </NavLink>

              <p className="mt-3 text-sm leading-relaxed text-white/55">
                An interactive coding platform with real-time execution,
                visualization, and competitive analytics.
              </p>
            </div>
          </div>

          {/* Right: Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7 md:justify-items-end">
            {/* Explore (App routes) */}
            <div className="w-full max-w-[160px]">
              <h3 className="font-IBMPlexBold text-xs uppercase tracking-[0.14em] text-white">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {exploreLinks.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `transition-colors ${
                          isActive
                            ? 'text-cyan-300'
                            : 'text-white/55 hover:text-white'
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Platform (Quick jump / highlights) */}
            <div className="w-full max-w-[160px]">
              <h3 className="font-IBMPlexBold text-xs uppercase tracking-[0.14em] text-white">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <NavLink
                    to="/play"
                    className="text-white/55 transition-colors hover:text-white"
                  >
                    Code Runner
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/chatbot"
                    className="text-white/55 transition-colors hover:text-white"
                  >
                    AI Assistant
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/userID"
                    className="text-white/55 transition-colors hover:text-white"
                  >
                    CP Analytics
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/Battle"
                    className="text-white/55 transition-colors hover:text-white"
                  >
                    Battle Rooms
                  </NavLink>
                </li>
              </ul>
            </div>

            {/* Developer / Portfolio */}
            <div className="w-full max-w-[160px]">
              <h3 className="font-IBMPlexBold text-xs uppercase tracking-[0.14em] text-white">
                Developer
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {developerLinks.map((item) => (
                  <li key={item.name}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 text-white/55 transition-colors hover:text-white"
                    >
                      <span>{item.name}</span>
                      <span
                        aria-hidden="true"
                        className="text-xs text-white/30 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300"
                      >
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar: Copyright — hairline — action icons */}
        <div className="mt-16 flex items-center gap-5">
          <p className="shrink-0 text-xs text-white/45">
            © {year} CodeSphere
          </p>

          <div
            aria-hidden="true"
            className="h-px flex-1 bg-white/[0.09]"
          />

          <div className="flex shrink-0 items-center gap-3.5 text-white/50">
            {/* Portfolio globe link */}
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Developer Portfolio"
              title="Portfolio"
              className="transition-colors hover:text-cyan-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </a>

            {/* Playground shortcut */}
            <NavLink
              to="/play"
              aria-label="Code Playground"
              title="Play"
              className="transition-colors hover:text-cyan-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
              </svg>
            </NavLink>

            {/* AI Chatbot shortcut */}
            <NavLink
              to="/chatbot"
              aria-label="AI Chatbot"
              title="Chatbot"
              className="transition-colors hover:text-cyan-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </NavLink>

            {/* Analytics shortcut */}
            <NavLink
              to="/userID"
              aria-label="Competitive Analytics"
              title="Analysis"
              className="transition-colors hover:text-cyan-300"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3v18h18" />
                <path d="m19 9-5 5-4-4-3 3" />
              </svg>
            </NavLink>
          </div>
        </div>
      </div>
    </footer>
  );
};