import { Headset, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { navigationItems } from '../../data/navigation.js';

export default function Sidebar({ mobile = false, onNavigate }) {
  return (
    <aside
      className={
        mobile
          ? 'flex h-full w-full flex-col bg-ink-950 text-white'
          : 'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/5 bg-ink-950 text-white md:flex md:w-[4.75rem] lg:w-64'
      }
    >
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-4 lg:px-5">
        <NavLink
          to="/dashboard"
          onClick={onNavigate}
          aria-label="HelpDesk Pro dashboard"
          className="flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm shadow-black/20">
            <Headset aria-hidden="true" size={21} strokeWidth={1.8} />
          </span>
          <span className="hidden min-w-0 lg:block">
            <span className="block truncate text-[15px] font-semibold tracking-tight text-white">
              HelpDesk Pro
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-stone-400">
              Support workspace
            </span>
          </span>
        </NavLink>
        {mobile && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation"
            className="flex size-10 items-center justify-center rounded-xl text-stone-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
          >
            <X aria-hidden="true" size={19} />
          </button>
        )}
      </div>

      <div className="px-4 pb-2 pt-6">
        <p className="hidden px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 lg:block">
          Workspace
        </p>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 px-3">
        <ul className="space-y-1">
          {navigationItems.map(({ label, to, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                title={!mobile ? label : undefined}
                className={({ isActive }) =>
                  [
                    'group flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-teal-300',
                    isActive
                      ? 'bg-white/10 text-white shadow-sm shadow-black/10'
                      : 'text-stone-300 hover:bg-white/[0.06] hover:text-white',
                    !mobile && 'justify-center px-0 lg:justify-start lg:px-3',
                  ]
                    .filter(Boolean)
                    .join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      aria-hidden="true"
                      size={18}
                      strokeWidth={isActive ? 2 : 1.8}
                      className={
                        isActive
                          ? 'shrink-0 text-teal-300'
                          : 'shrink-0 text-stone-400 transition group-hover:text-stone-200'
                      }
                    />
                    <span className={!mobile ? 'hidden lg:inline' : undefined}>
                      {label}
                    </span>
                    {isActive && (
                      <span className="ml-auto hidden size-1.5 rounded-full bg-teal-300 lg:block" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden border-t border-white/10 p-4 text-xs leading-5 text-stone-400 lg:block">
        <p className="font-medium text-stone-300">A quieter way to support.</p>
        <p className="mt-1">Frontend demo · No live integrations</p>
      </div>
    </aside>
  );
}
