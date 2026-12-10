import { Link } from 'react-router';
import founderPhoto from '@/assets/images/nag-pusuluri-founder.webp';
import { Page } from '@/components/layout/Page';
import { Band, BandHead } from '@/components/ui/Band';
import { actions, buttons, prose, split, trio, trioItem } from '@/components/ui/classes';
import { DEFAULT_CLOSING } from '@/components/ui/closing';
import { ClosingBand, PageHead } from '@/components/ui/PageHead';
import { linkedinUrl } from '@/config/site';
import { cx } from '@/lib/cx';

const COMMITMENTS = [
  [
    'Start with the work',
    'We begin with a real business workflow and a defined outcome. A workflow map, an agreed baseline and acceptance criteria connect the solution to useful work.',
  ],
  [
    'Build environment and capability together',
    'A custom AI-DLC harness is only as useful as the people who use it. We connect the environment with the skills needed to use it well.',
  ],
  [
    'Make important decisions reviewable',
    'Scope, responsibilities, human decisions and evidence stay visible: review records, verification results, unresolved gaps and operational feedback.',
  ],
] as const;

/** How we describe offerings: the overclaim we avoid, and what we say instead. */
const LANGUAGE = [
  [
    'Pursuit Desk',
    'An autonomous SDR platform that grows revenue around the clock.',
    'Pursuit Desk supports agentic SDR workflows and was built for our own B2B business.',
  ],
  [
    'Qivvera',
    'Enterprise-ready assurance for every AI-generated change.',
    'Qivvera is being developed to connect consequential changes with business obligations, evidence and unresolved gaps.',
  ],
  [
    'AI-DLC skill programs',
    'Certified AI-DLC mastery in eight weeks.',
    'AI-DLC skill programs are in development, with practical exercises, assessments and applied work.',
  ],
  [
    'Custom harnesses',
    'Seamless end-to-end AI transformation.',
    'Connect project context, tool access, review steps and verification within your delivery environment.',
  ],
] as const;

const PORTFOLIO = [
  ['Named products', 'Pursuit Desk, for agentic SDR workflows, and Qivvera, for Independent Change Assurance.'],
  ['Solution areas', 'Eight areas named for the client problem they address, each scoped around your workflow.'],
  ['Services and AI-DLC', 'Four engineering services, custom AI-DLC harness engineering and AI-DLC skill programs.'],
  ['Venture Lab', 'Our exploration program. It shapes the solution areas and informs what we offer next.'],
] as const;

const NAVY_KEY_ITEM = 'grid grid-cols-[230px_minmax(0,1fr)] items-start gap-x-6 gap-y-2 border-b border-navy-line py-4.5 max-[640px]:grid-cols-[minmax(0,1fr)]';
const CLAIM_LABEL = 'before:mr-1.5 before:inline-block before:font-bold before:no-underline';

export default function AboutPage() {
  return (
    <Page>
      <PageHead
        title="Engineering depth. Clear business thinking."
        lead="AscenexaAI is an AI development and engineering firm. We build AI applications, agentic business workflows and custom environments for the AI-Driven Development Life Cycle (AI-DLC), for GCCs in India, startups and enterprise IT."
      />
      <Band inner={split}>
        <h2 className="text-title">Make useful AI part of everyday business and engineering work.</h2>
        <div className={prose}>
          <p>
            That is our purpose. Our promise is to turn business priorities into working systems, with clear responsibilities and evidence for important
            decisions.
          </p>
          <p>
            Our work connects business workflows, product development and engineering capability. We build useful AI with clear controls and evidence, and help
            teams develop the skills to keep improving it.
          </p>
          <p>
            The word dependable is a delivery commitment. Each engagement still needs its own scope, controls, evidence and acceptance criteria, and we agree
            those with you before we build.
          </p>
        </div>
      </Band>
      <Band tone="mist">
        <BandHead title="Three commitments to hold us to." lead="These are things to demonstrate through delivery, one engagement at a time." />
        <div className={trio}>
          {COMMITMENTS.map(([title, text]) => (
            <article key={title} className={trioItem}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </Band>
      <Band>
        <BandHead
          title="Let the evidence carry the claim."
          lead="We describe what is built, what is proposed and what is still developing. This is how we hold our own language to that."
        />
        <div className="grid grid-cols-2 gap-5 max-[760px]:grid-cols-[minmax(0,1fr)]">
          {LANGUAGE.map(([name, avoid, say]) => (
            <article key={name} className="rounded-lg border border-line bg-white p-6">
              <h3 className="mb-3 text-[19px]">{name}</h3>
              <p className={cx(CLAIM_LABEL, "text-[16.5px] text-slate line-through decoration-stop before:text-stop before:content-['We_avoid:']")}>{avoid}</p>
              <p className={cx(CLAIM_LABEL, "mt-2.5 text-[16.5px] before:text-green before:content-['We_say:']")}>{say}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 max-w-[60ch] text-lead">
          Client names, case studies and quantified results will appear on this site when there is evidence to support them and permission to share them. Until
          then, every offering carries a <Link to="/solutions#status-key">status label</Link>.
        </p>
      </Band>
      <Band tone="navy" inner={split}>
        <h2 className="text-title">One brand, one portfolio.</h2>
        <ul className="border-t border-navy-line">
          {PORTFOLIO.map(([term, text]) => (
            <li key={term} className={NAVY_KEY_ITEM}>
              <b>{term}</b>
              <span className="text-on-navy">{text}</span>
            </li>
          ))}
          <li className={NAVY_KEY_ITEM}>
            <b>Decision Grade</b>
            <span className="text-on-navy">
              A free tool for testing an AI bet before it is funded. <Link to="/decision-grade">Open it</Link>.
            </span>
          </li>
        </ul>
      </Band>
      <Band inner="grid grid-cols-[minmax(260px,320px)_minmax(0,1fr)] items-center gap-x-14 gap-y-10 max-[860px]:grid-cols-[minmax(0,1fr)]">
        <div className="flex h-[450px] items-end justify-center overflow-hidden rounded-2xl border border-line bg-[linear-gradient(180deg,#f3f6f7_0%,#eef3ef_100%)] px-4.5 pt-4.5 max-[640px]:h-[380px]">
          <img
            className="block h-full w-auto max-w-none object-contain"
            src={founderPhoto}
            alt="NAG Pusuluri, Founder of AscenexaAI"
            width="1388"
            height="1133"
            loading="lazy"
          />
        </div>
        <div className={prose}>
          <h2 className="text-title">Leadership</h2>
          <p className="mt-4.5">
            AscenexaAI is led by <strong>NAG Pusuluri</strong>, a technology business leader with experience in enterprise technology, quality engineering and
            organisational leadership.
          </p>
          <div className={cx(actions, 'mt-5.5')}>
            <a className={buttons.line} href={linkedinUrl} target="_blank" rel="noopener noreferrer">
              Meet NAG Pusuluri on LinkedIn
            </a>
          </div>
        </div>
      </Band>
      <ClosingBand {...DEFAULT_CLOSING} />
    </Page>
  );
}
