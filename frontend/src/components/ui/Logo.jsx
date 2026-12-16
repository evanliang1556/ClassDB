import { BookOpen, Star } from 'lucide-react';

/**
 * ClassDB logo mark + wordmark.
 *
 * Built from icons rather than an image: logo.png is 677x369 with the mark
 * floating in dead space, so it rendered tiny and off-centre wherever it was
 * used, and its purple gradient no longer matches the theme. This scales
 * cleanly, follows the design tokens, and ships no bytes.
 */
export function LogoMark({ className = 'w-9 h-9' }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/25 ${className}`}
    >
      <BookOpen className="w-[55%] h-[55%] text-white" strokeWidth={2.25} />
      <Star className="absolute top-[8%] right-[8%] w-[30%] h-[30%] text-amber-400 fill-amber-400" strokeWidth={2} />
    </span>
  );
}

export default function Logo({ className = 'w-9 h-9', textClass = 'text-xl' }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={className} />
      <span className={`font-extrabold tracking-tight ${textClass}`}>
        Class<span className="text-accent">DB</span>
      </span>
    </span>
  );
}
