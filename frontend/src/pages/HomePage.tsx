import { useState } from 'react';
import { Link } from 'react-router';
import { Page } from '@/components/layout/Page';
import { Band, BandHead } from '@/components/ui/Band';
import { actions, buttons, more, trio, trioItem, wrap } from '@/components/ui/classes';
import { Harness } from '@/components/ui/Harness';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { DEFAULT_CLOSING } from '@/components/ui/closing';
import { ClosingBand } from '@/components/ui/PageHead';
import { RegArrow } from '@/components/ui/RegArrow';
import { Status, type StatusKind } from '@/components/ui/Status';
import { ContextSwitcher } from '@/features/home/ContextSwitcher';
import { HomeTriage } from '@/features/home/HomeTriage';
import { SampleDockets } from '@/features/home/SampleDockets';
import { cx } from '@/lib/cx';

type Context = 'gcc' | 'startup' | 'enterprise';

/** The portfolio register: every offering with its status, grouped by the problem it addresses. */
const REGISTER: readonly {
  id: string;
  title: string;
  lead: string;
  rows: readonly { id: string; name: string; desc: string; status: readonly [StatusKind, string] }[];
}[] = [
  {
    id: 'g-growth',
    title: 'Growth and commercial operations',
    lead: 'Put AI to work across the business.',
    rows: [
      {
        id: 'pursuit-desk',
        name: 'Pursuit Desk',
        desc: 'Agentic sales development workflows, built by our team for our own B2B business.',
        status: ['built', 'Built for internal use'],
      },
      {
        id: 'agentic-b2b-commerce',
        name: 'Agentic B2B Commerce',
        desc: 'Agent-assisted buying and selling, with clear commercial rules, approvals and checks on transaction outcomes.',
        status: ['area', 'Solution area'],
      },
      {
        id: 'contract-revenue-intelligence',
        name: 'Contract & Revenue Intelligence',
        desc: 'Connect contract terms, delivered work and billing to surface discrepancies and potential revenue leakage for review.',
        status: ['area', 'Solution area'],
      },
      {
        id: 'delivery-scope-margin',
        name: 'Delivery Scope & Margin',
        desc: 'Connect client commitments, scope changes and delivery effort, with clearer evidence for commercial conversations.',
        status: ['area', 'Solution area'],
      },
    ],
  },
  {
    id: 'g-operations',
    title: 'AI operations and business value',
    lead: 'Understand the work, its cost and its consequences.',
    rows: [
      {
        id: 'ai-economics',
        name: 'AI Economics & Outcomes',
        desc: 'The full cost of useful AI work, including retries, human review and exceptions, set against accepted outcomes.',
        status: ['area', 'Solution area'],
      },
      {
        id: 'production-investigation',
        name: 'Production Investigation',
        desc: 'Bring incidents, changes, logs and business context together to investigate failures and guide the next engineering action.',
        status: ['area', 'Solution area'],
      },
    ],
  },
  {
    id: 'g-engineering',
    title: 'Dependable software and AI',
    lead: 'Build confidence in important decisions and changes.',
    rows: [
      {
        id: 'qivvera',
        name: 'Qivvera',
        desc: 'Independent Change Assurance: what changed, what must remain true, and what the evidence establishes.',
        status: ['dev', 'Product in development'],
      },
      {
        id: 'agent-reliability',
        name: 'Agent & Tool Reliability',
        desc: 'Evaluate agent actions, tool behaviour, permissions, recovery and task completion in realistic scenarios.',
        status: ['area', 'Solution area'],
      },
      {
        id: 'ai-test-engineering',
        name: 'AI Test Engineering',
        desc: 'Connect meaningful business behaviour with test design, automation, diagnosis and maintenance.',
        status: ['area', 'Solution area'],
      },
      {
        id: 'accessibility-operations',
        name: 'Accessibility Operations',
        desc: 'Identify accessibility barriers, prioritise fixes and maintain evidence as applications and content change.',
        status: ['area', 'Solution area'],
      },
    ],
  },
];

const SERVICES = [
  [
    'AI product development',
    'AI applications, internal tools and product features. Clear user journeys, practical integrations and a path from prototype to production.',
    'Product design, AI features, application engineering',
  ],
  [
    'Agentic workflow engineering',
    'Agent-assisted workflows with appropriate human decisions, reliable tool use, exception handling and a clear record of what happened.',
    'Workflow design, tool integration, human oversight',
  ],
  [
    'Enterprise integration & modernisation',
    'Connect AI with existing applications, data and business processes. Modernise selected workflows while preserving the behaviour your business depends on.',
    'APIs and data, enterprise workflows, modernisation',
  ],
  [
    'AI assurance & quality engineering',
    'Evaluate software and AI against important business requirements. Combine focused testing, automation and change assurance to support informed release decisions.',
    'AI evaluation, test engineering, change assurance',
  ],
] as const;

const COMMITMENTS = [
  ['Start with the work', 'A real business workflow, a defined outcome, an agreed baseline and acceptance criteria. All of it settled before any build.'],
  [
    'Build environment and capability together',
    'A harness is only as useful as the people who use it, so we work on the engineering environment and the skills side by side.',
  ],
  ['Make important decisions reviewable', 'Scope, responsibilities, human decisions and evidence stay visible, including the gaps that are still open.'],
] as const;

type Start = readonly [to: string, label: string, status?: readonly [StatusKind, string]];

const CONTEXTS: readonly { id: Context; label: string; sub: string; heading: string; text: string; starts: readonly Start[] }[] = [
  {
    id: 'gcc',
    label: 'GCCs in India',
    sub: 'Team capability',
    heading: 'Build enterprise AI capability around your systems, standards and teams.',
    text: 'Integrate custom AI-DLC harnesses with your engineering environment and equip teams to work with AI across the development life cycle.',
    starts: [
      ['/ai-dlc#harness', 'Custom AI-DLC harness engineering', ['service', 'Custom engineering service']],
      ['/ai-dlc#skills', 'AI-DLC skill programs', ['dev', 'Programs in development']],
      ['/decision-grade', 'Decision Grade, to test an AI bet before funding it', ['free', 'Free tool']],
    ],
  },
  {
    id: 'startup',
    label: 'Startups',
    sub: 'Product ambition',
    heading: 'Turn a useful AI idea into a product people can use.',
    text: 'Move from an idea or prototype towards a usable product. Build AI features, business workflows and engineering practices that can grow with you.',
    starts: [
      ['/services#product', 'AI product development'],
      ['/services#agentic', 'Agentic workflow engineering'],
      ['/services#assurance', 'AI assurance & quality engineering'],
    ],
  },
  {
    id: 'enterprise',
    label: 'Enterprise IT',
    sub: 'Core systems',
    heading: 'Put AI to work in the systems your business already runs on.',
    text: 'Connect AI with existing applications, data and business processes. Build agent-assisted workflows with clear human decisions, and bring stronger evidence to important changes and releases.',
    starts: [
      ['/services#integration', 'Enterprise integration & modernisation'],
      ['/solutions#qivvera', 'Qivvera, for Independent Change Assurance', ['dev', 'Product in development']],
      ['/solutions#production-investigation', 'Production Investigation', ['area', 'Solution area']],
    ],
  },
];

const PANEL = 'flex flex-col items-start gap-4 rounded-lg border border-navy-line p-8';

export default function HomePage() {
  const [context, setContext] = useState<Context>('gcc');

  return (
    <Page>
      <section className="relative overflow-hidden bg-navy text-white theme-navy">
        <HeroFacet />
        <div
          className={cx(
            wrap,
            'relative grid grid-cols-[minmax(0,1.08fr)_minmax(0,.92fr)] items-center gap-14 pt-21 pb-19 max-[980px]:grid-cols-[minmax(0,1fr)] max-[980px]:gap-11 max-[980px]:pt-14 max-[980px]:pb-14',
          )}
        >
          <div>
            <h1 className="text-display">
              Build useful AI.
              <br />
              <span className="text-lime">Make it dependable.</span>
            </h1>
            <p className="mt-7 max-w-[46ch] text-lead">
              AI products, business solutions and AI-DLC engineering for GCCs, startups and enterprise IT. Turn a worthwhile idea into working software.
            </p>
            <div className={cx(actions, 'mt-8.5')}>
              <Link className={buttons.lime} to="/solutions">
                Explore solutions
              </Link>
              <Link className={buttons.lineOnNavy} to="/ai-dlc">
                Explore AI-DLC
              </Link>
            </div>
          </div>
          <HomeTriage />
        </div>
        <div className="relative border-t border-navy-line">
          <div className={cx(wrap, 'flex flex-wrap items-baseline gap-x-9 gap-y-2 pt-5 pb-5.5 text-[16px] text-on-navy')}>
            <b className="text-white">Built for</b>
            {CONTEXTS.map((c) => (
              <a
                key={c.id}
                href="#contexts"
                className="border-b border-[#5d7180] text-on-navy no-underline hover:border-lime hover:text-white"
                onClick={() => setContext(c.id)}
              >
                {c.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <Band id="solutions">
        <BandHead
          title={
            <>
              Focused solutions.
              <br />
              Important problems.
            </>
          }
          lead="From B2B growth and commerce to delivery economics and dependable software. Each solution carries its status, so you can see what is built, what is in development and what we scope with you."
        />
        <div className="border-t-2 border-navy">
          {REGISTER.map((g) => (
            <section
              key={g.id}
              className="grid grid-cols-[260px_minmax(0,1fr)] gap-x-10 border-b-2 border-navy max-[980px]:grid-cols-[minmax(0,1fr)]"
              aria-labelledby={g.id}
            >
              <div className="py-7.5 max-[980px]:pt-7 max-[980px]:pb-1.5">
                <h3 id={g.id} className="text-[22px] leading-[1.2] tracking-[-.015em]">
                  {g.title}
                </h3>
                <p className="mt-2 max-w-[24ch] text-[16px] text-slate max-[980px]:max-w-none">{g.lead}</p>
              </div>
              <div className="flex flex-col">
                {g.rows.map((r) => (
                  <Link
                    key={r.id}
                    to={'/solutions#' + r.id}
                    className="group grid grid-cols-[minmax(0,1fr)_auto_22px] items-center gap-x-6 gap-y-1.5 border-t border-line py-6 text-ink no-underline first:border-t-0 max-[980px]:first:border-t max-[640px]:grid-cols-[minmax(0,1fr)_22px]"
                  >
                    <span>
                      <span className="block text-[24px] leading-[1.2] font-bold tracking-[-.02em] text-navy decoration-2 underline-offset-[5px] group-hover:underline max-[640px]:text-[22px]">
                        {r.name}
                      </span>
                      <span className="mt-[5px] block max-w-[58ch] text-[16.5px] text-slate">{r.desc}</span>
                    </span>
                    <Status
                      kind={r.status[0]}
                      className="max-[640px]:col-start-1 max-[640px]:row-start-2 max-[640px]:justify-self-start max-[640px]:whitespace-normal"
                    >
                      {r.status[1]}
                    </Status>
                    <RegArrow />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-8 max-w-[60ch] text-lead">
          Our Venture Lab shapes these solution areas. Each engagement starts with your workflow, a defined scope and clear criteria for success.
        </p>
      </Band>

      <Band tone="navy" id="ai-dlc">
        <BandHead
          title="Put AI-DLC into everyday engineering."
          lead="The AI-Driven Development Life Cycle (AI-DLC) brings AI into planning, building, testing and operating software. We help organisations develop the engineering environment and the skills to use it well."
        />
        <h3 className="mb-5 text-subtitle">A harness is the working environment around AI.</h3>
        <Harness />
        <div className="mt-12 grid grid-cols-2 gap-6 max-[820px]:grid-cols-[minmax(0,1fr)]">
          <article className={PANEL}>
            <Status kind="service" onNavy>
              Custom engineering service
            </Status>
            <h3 className="text-[27px] leading-[1.15] tracking-[-.02em]">Custom AI-DLC harness engineering</h3>
            <p>
              Build a delivery environment around your teams, codebase and standards. Connect AI assistants with the context, tools, review steps and evidence
              your engineering work requires.
            </p>
            <Link className={cx(more, 'mt-auto pt-2')} to="/ai-dlc#harness">
              Discuss a custom harness
            </Link>
          </article>
          <article className={PANEL}>
            <Status kind="dev" onNavy>
              Programs in development
            </Status>
            <h3 className="text-[27px] leading-[1.15] tracking-[-.02em]">AI-DLC skill programs</h3>
            <p>
              Equip teams to practise AI-DLC through guided learning, realistic engineering exercises and assessments that test judgement as well as tool use.
            </p>
            <Link className={cx(more, 'mt-auto pt-2')} to="/ai-dlc#skills">
              Explore skill programs
            </Link>
          </article>
        </div>
      </Band>

      <Band tone="mist" id="decision-grade">
        <BandHead
          title={
            <>
              Test the bet
              <br />
              before you build it.
            </>
          }
          lead="Decision Grade is our free tool for CIOs, CTOs and their strategy leads. It turns an AI idea into a verdict, a payback month and a brief your steering committee can act on, with every claim marked as proven or assumed. Sometimes the verdict is “not this cycle”. Better to hear that before the build."
        />
        <SampleDockets />
        <div className={cx(actions, 'mt-8')}>
          <Link className={buttons.navy} to="/decision-grade">
            Open Decision Grade
          </Link>
          <span className="text-[15px] text-slate">
            The three samples are invented. Their verdicts are worked out in your browser by the same rules the tool applies to your own bet.
          </span>
        </div>
      </Band>

      <Band id="services">
        <BandHead
          title="From a clear idea to useful software."
          lead="Focused engagements that bring product thinking, implementation and quality into the same conversation."
        />
        <div className="grid grid-cols-2 gap-x-14 max-[760px]:grid-cols-[minmax(0,1fr)]">
          {SERVICES.map(([title, text, scope]) => (
            <article key={title} className="border-t-2 border-navy pt-7.5 pb-[34px]">
              <h3 className="mb-2.5 text-[25px] leading-[1.2] tracking-[-.02em]">{title}</h3>
              <p className="max-w-[52ch] text-slate">{text}</p>
              <p className="mt-3.5 text-[15.5px] font-bold text-ink">{scope}</p>
            </article>
          ))}
        </div>
        <div className={cx(actions, 'mt-5')}>
          <Link className={more} to="/services">
            See how an engagement runs
          </Link>
        </div>
      </Band>

      <Band tone="rule">
        <BandHead title="How we earn the word dependable." lead="Three commitments to hold us to. We expect to prove them one engagement at a time." />
        <div className={trio}>
          {COMMITMENTS.map(([title, text]) => (
            <article key={title} className={trioItem}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className={cx(actions, 'mt-7')}>
          <Link className={more} to="/about">
            How we keep our claims within the evidence
          </Link>
        </div>
      </Band>

      <Band tone="mist" id="contexts" className="scroll-mt-[-40px]">
        <BandHead
          title={
            <>
              Your context.
              <br />
              Our starting point.
            </>
          }
          lead="Different organisations need different ways to put AI to work. Choose yours to see where we would begin."
        />
        <ContextSwitcher
          tabs={CONTEXTS.map((c) => ({
            id: c.id,
            label: c.label,
            sub: c.sub,
            panel: (
              <>
                <h3 className="mb-3 text-[28px] leading-[1.15] tracking-[-.02em]">{c.heading}</h3>
                <p className="max-w-[60ch] text-slate">{c.text}</p>
                <h4 className="mt-6.5 mb-3 text-[16px]">Useful places to start</h4>
                <div className="flex flex-col border-t border-line">
                  {c.starts.map(([to, label, status]) => (
                    <Link
                      key={to}
                      to={to}
                      className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-3.5 font-bold text-navy no-underline hover:text-green"
                    >
                      <span>{label}</span>
                      {status && <Status kind={status[0]}>{status[1]}</Status>}
                    </Link>
                  ))}
                </div>
              </>
            ),
          }))}
          selected={context}
          onSelect={setContext}
        />
      </Band>
      <ClosingBand {...DEFAULT_CLOSING} />
    </Page>
  );
}
