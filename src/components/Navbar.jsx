import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/context/useAuth';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Play', path: '/play' },
  { name: 'Chatbot', path: '/chatbot' },
  { name: 'Analysis', path: '/userID' },
  {name: 'Battle',path: '/Battle'}
];

export const Navbar = () => {
  const { authError, isSigningIn, loading, signInWithGoogle, signOut, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-black/65 backdrop-blur-md border-b border-white/[0.06]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
        {/* Left: Crisp high-contrast wordmark (no AuroraText) */}
        <div className="flex items-center justify-self-start">
          <NavLink
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group inline-flex items-center gap-2.5 font-IBMPlexBold tracking-tight select-none"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-xs text-cyan-300 transition-colors group-hover:border-cyan-300/40">
              &lt;/&gt;
            </span>
            <span className="text-xl leading-none">
              <span className="text-white">Code</span>
              <span className="text-white/60 transition-colors group-hover:text-cyan-200">
                Sphere
              </span>
            </span>
          </NavLink>
        </div>

        {/* Center: Clean floating links, dead-center */}
        <div className="hidden md:flex items-center gap-7 justify-self-center font-IBMPlexBold">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-white/55 hover:text-white/90'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.name}</span>
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-1 mx-auto h-[2px] w-4 rounded-full bg-cyan-300" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Right: Auth controls + Mobile toggle */}
        <div className="flex items-center gap-3 justify-self-end">
          <div className="hidden md:flex items-center gap-3">
            {loading ? (
              <div
                className="h-8 w-24 animate-pulse rounded-md bg-white/10"
                aria-label="Loading session"
              />
            ) : user ? (
              <>
                <span
                  className="max-w-36 truncate text-sm text-white/75"
                  title={user.email || user.name}
                >
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="rounded-md border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm transition-colors hover:border-white/30 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={isSigningIn}
                className="rounded-md bg-white px-3.5 py-1.5 text-sm font-semibold text-black transition-colors hover:bg-white/90 disabled:opacity-60 cursor-pointer"
              >
                {isSigningIn ? 'Opening Google…' : 'Continue with Google'}
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden items-center justify-center rounded-md border border-white/15 bg-white/[0.04] p-2 text-white/85 hover:bg-white/10"
          >
            {mobileOpen ? (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-black/90 px-6 pb-5 pt-3 backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-1 font-IBMPlexBold">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>

          <div className="mt-3 border-t border-white/10 pt-3">
            {loading ? (
              <div className="h-9 w-full animate-pulse rounded-md bg-white/10" />
            ) : user ? (
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm text-white/75" title={user.email || user.name}>
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="shrink-0 rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void signInWithGoogle();
                }}
                disabled={isSigningIn}
                className="w-full rounded-md bg-white px-3.5 py-2 text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-60"
              >
                {isSigningIn ? 'Opening Google…' : 'Continue with Google'}
              </button>
            )}
          </div>
        </div>
      )}

      {authError && (
        <div role="alert" className="mx-auto max-w-7xl px-6 pb-2 sm:px-8">
          <p className="text-right text-xs text-rose-300">{authError}</p>
        </div>
      )}
    </header>
  );
};