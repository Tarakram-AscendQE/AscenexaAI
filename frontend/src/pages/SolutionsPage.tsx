import { Page } from '@/components/layout/Page';
import { keylist, keylistItem } from '@/components/ui/classes';
import { Entry, type EntryProps } from '@/components/ui/Entry';
import { ClosingBand, PageHead } from '@/components/ui/PageHead';
import { Band } from '@/components/ui/Band';
import { Status } from '@/components/ui/Status';

type Solution = Omit<EntryProps, 'cta' | 'listHeading'> & { title: string; cta?: string; ctaLabel?: string };

const AREA = { kind: 'area', label: 'Solution area' } as const;
const COVER = 'A focused engagement could cover';

const GROUPS: readonly { id: string; title: string; lead: string; items: readonly Solution[] }[] = [
  {
    id: 'growth',
    title: 'Growth and commercial operations',
    lead: 'Put AI to work across the business.',
    items: [
      {
        id: 'pursuit-desk',
        title: 'Pursuit Desk',
        sub: 'Agentic SDR workflows, grounded in our own business',
        status: { kind: 'built', label: 'Built for internal use' },
        body: 'Our team built Pursuit Desk to support agentic sales development (SDR) workflows in our own B2B business. It gives us a concrete starting point for conversations about AI-assisted sales operations.',
        start: 'We would review your requirements and the relevant Pursuit Desk capabilities together before defining a client solution.',
        items: [
          'Map the SDR workflow, ownership and handoffs in your business.',
          'Identify where AI assistance is useful and where a person should decide.',
          'Define the systems, information and measures needed for a focused implementation.',
        ],
        ctaLabel: 'Discuss an SDR workflow',
      },
      {
        id: 'agentic-b2b-commerce',
        title: 'Agentic B2B Commerce',
        status: AREA,
        body: 'Help B2B buyers and sellers move from product discovery towards a transaction with AI assistance, accurate information and clear commercial rules.',
        start:
          'This offering draws on our Venture Lab work on agentic commerce and revenue assurance. The implementation is scoped around your buying or selling workflow.',
        items: [
          'Map a selected buying journey across product information, pricing, availability and policies.',
          'Design quote or order workflows with explicit permissions and human approvals.',
          'Check transaction outcomes and investigate where information or workflow failures may cause lost revenue.',
        ],
      },
      {
        id: 'contract-revenue-intelligence',
        title: 'Contract & Revenue Intelligence',
        status: AREA,
        body: 'Commercial commitments, delivery records and invoices often tell different parts of the same story. Bring them together to identify discrepancies that deserve business review.',
        start: 'Start with an agreed set of contracts and records. Your team reviews findings before making commercial decisions.',
        items: [
          'Extract selected obligations, rates, milestones and commercial change terms.',
          'Compare agreed work with delivery and billing evidence.',
          'Surface potential leakage with source references and a reviewable explanation.',
        ],
      },
      {
        id: 'delivery-scope-margin',
        title: 'Delivery Scope & Margin',
        status: AREA,
        body: 'Give delivery and commercial teams a shared view of what was agreed, what changed and how the work is consuming effort.',
        start:
          'Define the baseline and the available effort data first. Treat potential scope changes as findings for review, with a person accountable for the decision.',
        items: [
          'Connect statements of work with relevant backlog items, requests and delivery records.',
          'Flag possible scope changes and unplanned effort with supporting evidence.',
          'Prepare a reviewable basis for prioritisation, change requests and margin discussions.',
        ],
      },
    ],
  },
  {
    id: 'operations',
    title: 'AI operations and business value',
    lead: 'Understand the work, its cost and its consequences.',
    items: [
      {
        id: 'ai-economics',
        title: 'AI Economics & Outcomes',
        status: AREA,
        body: 'Examine the full cost of completing useful AI-assisted work, including retries, review and rework. Connect that cost to accepted outcomes.',
        start: 'Begin with one use case, a defined outcome and accessible cost data.',
        items: [
          'Define the business task and the criteria for an accepted outcome.',
          'Connect model and infrastructure use with review, rework and exceptions.',
          'Separate measured cost and completed work from estimated benefits and future scenarios.',
        ],
      },
      {
        id: 'production-investigation',
        title: 'Production Investigation',
        status: AREA,
        body: 'Help engineers reconstruct what happened around an incident by connecting changes, telemetry, requirements and the business workflow affected.',
        start: 'Begin with a selected application and agreed data access. Engineers remain responsible for diagnosis and remediation decisions.',
        items: [
          'Assemble a timeline from relevant incidents, changes, logs and delivery records.',
          'Develop and challenge possible causes against available evidence.',
          'Identify the next diagnostic action and preserve findings for the engineering team.',
        ],
      },
    ],
  },
  {
    id: 'engineering',
    title: 'Dependable software and AI',
    lead: 'Build confidence in important decisions and changes.',
    items: [
      {
        id: 'qivvera',
        title: 'Qivvera',
        sub: 'Independent Change Assurance',
        status: { kind: 'dev', label: 'Product in development' },
        body: 'A consequential software change deserves a clear account of what must remain true and what the available evidence actually establishes. Qivvera is being developed around that question.',
        start: 'Qivvera has a working product foundation. Current scope and integrations are reviewed against your use case.',
        items: [
          'Identify the business obligations affected by a selected change.',
          'Connect obligations to relevant evidence, findings and unresolved gaps.',
          'Support an accountable release decision with a clear statement of scope.',
        ],
        ctaLabel: 'Discuss Qivvera',
      },
      {
        id: 'agent-reliability',
        title: 'Agent & Tool Reliability',
        status: AREA,
        body: 'Evaluate an agent’s actions, permissions, recovery and final outcome across the tools and systems it uses.',
        start: 'Start with one important agent workflow and clear evaluation criteria.',
        items: [
          'Exercise realistic task scenarios in a controlled environment.',
          'Evaluate tool behaviour, permission boundaries, failures and human escalation paths.',
          'Assess task completion and the evidence needed to judge the result.',
        ],
      },
      {
        id: 'ai-test-engineering',
        title: 'AI Test Engineering',
        status: AREA,
        body: 'Useful automation starts with knowing which business behaviours matter. This solution area brings testing intelligence, automation engineering and AI assistance together.',
        start: 'We begin with a selected workflow and agree on test intent, evidence and maintenance needs.',
        items: [
          'Translate important business behaviour into meaningful test conditions.',
          'Build and evaluate automation against agreed expected results.',
          'Improve diagnosis and maintenance while preserving what the tests are meant to verify.',
        ],
      },
      {
        id: 'accessibility-operations',
        title: 'Accessibility Operations',
        status: AREA,
        body: 'Build accessibility into ongoing engineering work as applications and content change. Combine assessment, remediation and checks that help teams maintain progress.',
        start: 'Scope the journeys, platforms and acceptance criteria together. Findings inform an ongoing improvement plan.',
        items: [
          'Assess selected user journeys with automated checks and human review.',
          'Prioritise barriers, connect findings to fixes and verify the changes.',
          'Integrate repeatable checks and evidence into the delivery workflow.',
        ],
      },
    ],
  },
];

const STATUS_KEY = [
  ['built', 'Built for internal use', 'We built it and use it in our own business. A client solution starts with a review of your requirements.'],
  ['dev', 'Product in development', 'A working product foundation exists. Scope and integrations are reviewed against your use case.'],
  ['area', 'Solution area', 'A defined problem and approach, shaped by our Venture Lab. The implementation is scoped around your workflow.'],
  ['service', 'Custom engineering service', 'Engineered for one client’s teams, codebase and delivery process.'],
  ['dev', 'Programs in development', 'Being designed and built. Talk to us about your audience and we will shape a relevant learning path.'],
] as const;

export default function SolutionsPage() {
  return (
    <Page>
      <PageHead
        title="Focused solutions. Important problems."
        lead="Ten offerings across growth, AI operations and dependable engineering. Each one is described by the problem it addresses, the work a focused engagement could cover, and where it stands today."
        crumbs={GROUPS.map((g) => ['#' + g.id, g.title] as const)}
      />
      <Band inner="grid grid-cols-[230px_minmax(0,1fr)] items-start gap-16 max-[940px]:grid-cols-[minmax(0,1fr)]">
        <nav className="sticky top-[104px] flex flex-col gap-0.5 text-[15.5px] max-[940px]:hidden" aria-label="Solutions on this page">
          {GROUPS.map((g) => (
            <SolNavGroup key={g.id} title={g.title} links={g.items.map((s) => [s.id, s.title] as const)} />
          ))}
          <SolNavGroup title="Reference" links={[['status-key', 'What the status labels mean']]} />
        </nav>
        <div>
          {GROUPS.map((g) => (
            <section key={g.id} className="mb-18" id={g.id}>
              <h2 className="text-[clamp(28px,3.4vw,38px)] leading-[1.1] tracking-[-.028em]">{g.title}</h2>
              <p className="mt-2 text-[19px] text-slate">{g.lead}</p>
              {g.items.map(({ ctaLabel, ...s }) => (
                <Entry
                  key={s.id}
                  {...s}
                  className="mt-9"
                  listHeading={s.id === 'pursuit-desk' ? 'A similar engagement could explore' : COVER}
                  cta={{ to: '/contact?topic=' + s.id, label: ctaLabel ?? 'Discuss this solution', vh: ': ' + s.title }}
                />
              ))}
            </section>
          ))}
          <section id="status-key">
            <h2 className="text-subtitle">What the status labels mean</h2>
            <p className="mt-2 mb-5.5 max-w-[62ch] text-slate">Every offering carries one. We review them as the work develops.</p>
            <ul className={keylist}>
              {STATUS_KEY.map(([kind, label, text]) => (
                <li key={label} className={keylistItem}>
                  <Status kind={kind}>{label}</Status>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Band>
      <ClosingBand
        title="Which of these is closest to your problem?"
        lead="Tell us about the workflow. We will tell you plainly whether we can help and what a first engagement would cover."
        cta={{ to: '/contact', label: 'Start a conversation' }}
      />
    </Page>
  );
}

function SolNavGroup({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return (
    <>
      <b className="mt-4 mb-1.5 text-[14.5px] text-navy first:mt-0">{title}</b>
      {links.map(([id, label]) => (
        <a key={id} href={'#' + id} className="border-l-2 border-line py-[5px] pl-3 text-slate no-underline hover:border-navy hover:text-navy">
          {label}
        </a>
      ))}
    </>
  );
}
