import { BrandLoader } from './BrandLoader';

type Props = {
  /** Says what is loading; shown under the mark and announced to screen readers. */
  text?: string;
  className?: string;
};

/** The whole screen while an app view opens: the mark drawing itself on navy. */
export function LoadingScreen({ text = 'Loading…', className }: Props) {
  return (
    <div role="status" className={`brand-loading-screen fixed inset-0 z-50 flex items-center justify-center bg-navy px-4 ${className ?? ''}`}>
      <div className="flex flex-col items-center gap-6">
        <BrandLoader size={76} surface="dark" />
        <p className="text-[17px] text-on-navy">{text}</p>
      </div>
    </div>
  );
}

/** In place of content that is loading inside a page: the mark on its tile, the text beneath. */
export function LoadingBlock({ text = 'Loading…', className }: Props) {
  return (
    <div role="status" className={`brand-loading-block flex flex-col items-center gap-4 py-14 text-center ${className ?? ''}`}>
      <BrandLoader size={52} />
      <p className="text-[16px] text-slate">{text}</p>
    </div>
  );
}

export default LoadingScreen;
