import type { Tone } from './tone';

export interface EasyVisionAttentionProps {
  count: number;
  label: string;
  tone?: Tone;
  href?: string;
  onClick?: () => void;
}

export function EasyVisionAttention({
  count,
  label,
  tone = 'negative',
  href,
  onClick,
}: EasyVisionAttentionProps) {
  if (!(Number.isFinite(count) && count > 0)) return null;
  const common = { className: 'ev-attention', 'data-tone': tone, title: `${count} ${label}` };
  const content = (
    <>
      <span className="ev-attention-mark" aria-hidden="true">!</span>
      <b className="ev-attention-count">{count}</b>
      <span className="ev-attention-label">{label}</span>
    </>
  );
  if (href) return <a {...common} href={href}>{content}</a>;
  if (onClick) return <button {...common} type="button" onClick={onClick}>{content}</button>;
  return <span {...common}>{content}</span>;
}
