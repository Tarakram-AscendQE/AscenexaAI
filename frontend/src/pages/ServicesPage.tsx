import { Link } from 'react-router';
import { Page } from '@/components/layout/Page';
import { Band, BandHead } from '@/components/ui/Band';
import { actions, buttons, keylist, keylistItem, prose, split, steps3 } from '@/components/ui/classes';
import { Entry } from '@/components/ui/Entry';
import { DEFAULT_CLOSING } from '@/components/ui/closing';
import { ClosingBand, PageHead } from '@/components/ui/PageHead';
import { cx } from '@/lib/cx';

const SERVICES = [
  {
    id: 'product',
    title: 'AI product development',
    body: 'AI applications, internal tools and product features. Clear user journeys, practical integrations and a path from prototype to production.',
    start: 'Scope: product design, AI features, application engineering.',
    items: [
      'Define the users, the journey and the outcome that matters.',
      'Build a working version in small increments and review it early.',
      'Evaluate important behaviours before more people depend on it.',
    ],
  },
  {
    id: 'agentic',
    title: 'Agentic workflow engineering',
    body: 'Agent-assisted workflows with appropriate human decisions, reliable tool use, exception handling and a clear record of what happened.',
    start: 'Scope: workflow design, tool integration, human oversight.',
    items: [
      'Map the workflow, its handoffs and the points where a person should decide.',
      'Connect the agent to the tools it needs, with scoped access.',
      'Handle exceptions and keep a clear record of what happened.',
    ],
  },
  {
    id: 'integration',
    title: 'Enterprise integration & modernisation',
    body: 'Connect AI with existing applications, data and business processes. Modernise selected workflows while preserving the behaviour your business depends on.',
    start: 'Scope: APIs and data, enterprise workflows, modernisation.',
    items: [
      'Identify the applications, data and processes the AI must work with.',
      'Build the thinnest reliable route between them.',
      'Modernise one selected workflow and confirm that what mattered before still holds.',
    ],
  },
  {
    id: 'assurance',
    title: 'AI assurance & quality engineering',
    body: 'Evaluate software and AI against important business requirements. Combine focused testing, automation and change assurance to support informed release decisions.',
    start: 'Scope: AI evaluation, test engineering, change assurance.',
    items: [
      'Agree the business requirements that matter most.',
      'Combine focused testing, automation and evaluation of AI behaviour.',
      'State what the evidence establishes, and what remains open, before release.',
    ],
  },
] as const;

const STEPS = [
  ['Understand the work', 'Agree on the users, outcome, constraints and current baseline. Choose a scope that can produce a meaningful result.'],
  ['Build and evaluate', 'Develop in small increments. Review working software early. Test important behaviours and make uncertainty visible.'],
  ['Put it to work', 'Support integration, deployment and handover. Use operational feedback to improve the solution and choose the next worthwhile step.'],
] as const;

const AGREED = [
  ['The workflow', 'One real business workflow, mapped: where it starts, where it ends, who owns it and where a person decides.'],
  ['The baseline', 'How the work performs today, measured in a way both sides accept.'],
  ['The acceptance criteria', 'What the solution must do, and the evidence that will show it does.'],
  ['The responsibilities', 'Who decides, who reviews and who operates the result after handover.'],
] as const;

export default function ServicesPage() {
  return (
    <Page>
      <PageHead
        title="From a clear idea to useful software."
        lead="Four services. Each engagement is focused, starts with a real workflow, and keeps product thinking, implementation and quality in the same conversation."
        crumbs={SERVICES.map((s) => ['#' + s.id, s.title] as const)}
      />
      <Band>
        <div>
          {SERVICES.map((s) => (
            <Entry
              key={s.id}
              {...s}
              level="h2"
              titleSize="text-[clamp(26px,3.2vw,38px)]"
              listHeading="A first engagement might"
              listLevel="h3"
              className="mb-16 last:mb-0"
              cta={{ to: '/contact?topic=' + s.id, label: 'Discuss this service', vh: ': ' + s.title }}
            />
          ))}
        </div>
      </Band>
      <Band tone="navy" id="approach">
        <BandHead title="Start focused. Build carefully. Keep improving." lead="Working software and useful evidence at every step." />
        <ol className={steps3}>
          {STEPS.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </Band>
      <Band inner={split}>
        <div>
          <h2 className="text-title">What we agree before we build.</h2>
          <p className="mt-4.5 max-w-[60ch] text-lead">Four things, written down. They are what makes the word dependable mean something in your engagement.</p>
        </div>
        <ul className={keylist}>
          {AGREED.map(([term, text]) => (
            <li key={term} className={keylistItem}>
              <b>{term}</b>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </Band>
      <Band tone="mist" inner={split}>
        <div>
          <h2 className="text-title">Not sure the idea is ready for an engagement?</h2>
        </div>
        <div className={prose}>
          <p>
            Run it through Decision Grade first. Seven questions give you a first read in two minutes. A full pass gives you a verdict, a payback month and a
            brief you can take to your steering committee.
          </p>
          <p>It is free, it runs in your browser, and nothing you type is sent to us.</p>
          <div className={cx(actions, 'mt-5.5')}>
            <Link className={buttons.navy} to="/decision-grade">
              Open Decision Grade
            </Link>
          </div>
        </div>
      </Band>
      <ClosingBand {...DEFAULT_CLOSING} />
    </Page>
  );
}
