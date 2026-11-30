import { Link } from 'react-router';
import founderPhoto from '@/assets/images/nag-pusuluri-founder.webp';
import { Page } from '@/components/layout/Page';
import { Band } from '@/components/ui/Band';
import { buttons, more } from '@/components/ui/classes';
import { PageHead } from '@/components/ui/PageHead';
import { linkedinUrl, site } from '@/config/site';
import { NoteBuilder } from '@/features/contact/NoteBuilder';

export default function ContactPage() {
  return (
    <Page>
      <PageHead
        title="What would you like AI to do for your business?"
        lead="Bring a product idea, a business workflow or an AI-DLC ambition. Let’s define a useful starting point."
      />
      <Band tone="mist" inner="grid grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] items-start gap-x-16 gap-y-12 max-[900px]:grid-cols-[minmax(0,1fr)]">
        <div>
          <h2 className="text-[clamp(28px,3.4vw,40px)] leading-[1.05] tracking-[-.032em]">A conversation with NAG Pusuluri.</h2>
          <p className="mt-4 max-w-[60ch] text-lead">The quickest way to reach us today is LinkedIn. A short note about your workflow is enough to start.</p>
          <div className="mt-7.5 flex flex-col items-start gap-3.5">
            <a className={buttons.navy} href={linkedinUrl} target="_blank" rel="noopener noreferrer">
              Connect on LinkedIn
            </a>
            {site.email && (
              <a className={more} id="email-link" href={'mailto:' + site.email}>
                {site.email}
              </a>
            )}
          </div>
          <div className="mt-7 flex max-w-[420px] items-center gap-4.5 rounded-xl border border-line bg-white px-4.5 py-4" aria-label="NAG Pusuluri profile">
            <div className="flex size-26 flex-none items-end justify-center overflow-hidden rounded-xl bg-[linear-gradient(180deg,#f3f6f7_0%,#eef3ef_100%)]">
              <img
                className="block h-full w-full object-contain object-[center_bottom]"
                src={founderPhoto}
                alt="NAG Pusuluri"
                width="1388"
                height="1133"
                loading="lazy"
              />
            </div>
            <div>
              <p className="text-[22px] leading-[1.2] font-bold text-navy">NAG Pusuluri</p>
              <p className="text-[15px] text-slate">Founder &amp; CEO, AscenexaAI</p>
            </div>
          </div>
          <p className="mt-7 max-w-[44ch] text-[15px] text-slate">
            Not ready to talk? <Link to="/decision-grade">Run your idea through Decision Grade</Link> first. It is free and nothing you type is sent to us.
          </p>
        </div>
        <NoteBuilder />
      </Band>
    </Page>
  );
}
