import { CircleDot } from 'lucide-react';

export default function DemoEnvironmentBadge() {
  return (
    <span className="inline-flex h-8 shrink-0 items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2.5 text-xs font-medium text-amber-900 sm:px-3">
      <CircleDot aria-hidden="true" size={14} className="text-amber-700" />
      <span className="sm:hidden">Demo</span>
      <span className="hidden sm:inline">Demo environment</span>
    </span>
  );
}
