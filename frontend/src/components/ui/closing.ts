import type { ClosingBandProps } from './PageHead';

/** The standard closing invitation used on most pages. */
export const DEFAULT_CLOSING: ClosingBandProps = {
  title: 'What would you like AI to do for your business?',
  lead: 'Bring a product idea, a business workflow or an AI-DLC ambition. Let’s define a useful starting point.',
  cta: { to: '/contact', label: 'Start a conversation' },
};
