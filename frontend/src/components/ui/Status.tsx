import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

/** Where an offering stands. Always shown next to its name. */
export type StatusKind = 'built' | 'dev' | 'service' | 'free' | 'area';

const BASE = 'inline-block rounded-[3px] border-[1.5px] px-[9px] py-[5px] text-[13px] leading-[1.2] font-bold whitespace-nowrap';

const LIGHT: Record<StatusKind, string> = {
  built: 'border-navy bg-navy text-lime',
  dev: 'border-green bg-lime-wash text-green',
  service: 'border-navy text-navy',
  free: 'border-lime bg-lime text-navy',
  area: 'border-slate text-slate',
};

const ON_NAVY: Record<StatusKind, string> = {
  built: 'border-[#8fa1ad] bg-navy text-on-navy',
  dev: 'border-lime text-lime',
  service: 'border-white text-white',
  free: 'border-lime bg-lime text-navy',
  area: 'border-[#8fa1ad] text-on-navy',
};

export function Status({ kind, onNavy, className, children }: { kind: StatusKind; onNavy?: boolean; className?: string; children: ReactNode }) {
  return <span className={cx(BASE, onNavy ? ON_NAVY[kind] : LIGHT[kind], className)}>{children}</span>;
}
