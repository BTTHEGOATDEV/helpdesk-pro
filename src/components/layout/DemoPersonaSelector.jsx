import { ChevronDown, UserRound } from 'lucide-react';
import { demoPersonas } from '../../data/navigation.js';

export default function DemoPersonaSelector({ persona, onChange }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <UserRound
        aria-hidden="true"
        size={16}
        className="hidden shrink-0 text-ink-500 sm:block"
      />
      <label
        htmlFor="demo-persona"
        className="shrink-0 text-xs font-medium text-ink-600"
      >
        <span className="sm:hidden">Preview persona</span>
        <span className="hidden sm:inline">Viewing as</span>
      </label>
      <div className="relative min-w-0 flex-1 sm:flex-none">
        <select
          id="demo-persona"
          value={persona}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby="persona-demo-note"
          className="h-10 w-full appearance-none rounded-xl border border-warm-200 bg-white py-2 pl-3 pr-9 text-sm font-medium text-ink-900 shadow-sm outline-none transition focus-visible:border-teal-700 focus-visible:ring-2 focus-visible:ring-teal-700/20 sm:w-48"
        >
          {demoPersonas.map((demoPersona) => (
            <option key={demoPersona} value={demoPersona}>
              {demoPersona}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500"
        />
      </div>
      <span id="persona-demo-note" className="sr-only">
        Visual demo persona only. This does not provide authentication or
        enforce permissions.
      </span>
    </div>
  );
}
