import { Page } from '@/components/layout/Page';
import { Band, BandHead } from '@/components/ui/Band';
import { prose, split } from '@/components/ui/classes';
import { Entry } from '@/components/ui/Entry';
import { Harness } from '@/components/ui/Harness';
import { ClosingBand, PageHead } from '@/components/ui/PageHead';

const TITLE_SIZE = 'text-[clamp(28px,3.6vw,42px)]';

export default function AiDlcPage() {
  return (
    <Page>
      <PageHead
        title="Put AI-DLC into everyday engineering."
        lead="The AI-Driven Development Life Cycle (AI-DLC) brings AI into planning, building, testing and operating software. We engineer the environment around your teams, and we are building the skill programs to go with it."
        crumbs={[
          ['#harness', 'Custom harness engineering'],
          ['#skills', 'Skill programs'],
        ]}
      />
      <Band inner={split}>
        <h2 className="text-title">AI across the life cycle, with people accountable for the result.</h2>
        <div className={prose}>
          <p>
            Most teams already have AI assistants. Fewer have made them part of how software is planned, built, reviewed and run. That takes two things an
            assistant does not bring with it.
          </p>
          <p>
            The first is an environment: the context the AI works from, the tools it may use, the steps it follows, the points where a person decides, and the
            checks that make its work acceptable. We call that a harness.
          </p>
          <p>
            The second is skill: engineers, testers, architects and delivery leaders who understand the mechanics and can judge what the AI produces. The
            environment and the skills belong together, so we work on both.
          </p>
        </div>
      </Band>
      <Band tone="navy">
        <BandHead
          title="A harness is the working environment around AI."
          lead="Five parts, each one shaped around your codebase, standards and delivery process. The last part matters most: it decides what counts as done."
        />
        <Harness />
      </Band>
      <Band>
        <Entry
          id="harness"
          level="h2"
          titleSize={TITLE_SIZE}
          title="Custom AI-DLC harness engineering"
          sub="A harness for your teams"
          status={{ kind: 'service', label: 'Custom engineering service' }}
          body="Build a delivery environment around your teams, codebase and standards. We connect AI assistants with the context, tools, review steps and evidence your engineering work requires."
          start="Start with a selected engineering workflow. Define what the AI may do, what needs review and what evidence makes the work acceptable."
          listHeading="What we can build with you"
          listLevel="h3"
          items={[
            'Project context, engineering instructions, reusable workflows and persistent project state.',
            'Tool integration, scoped access and review steps suited to your delivery process.',
            'Verification, evidence capture and clear handoffs between AI assistance and accountable engineers.',
          ]}
          cta={{ to: '/contact?topic=harness', label: 'Discuss your AI-DLC harness' }}
        />
        <Entry
          id="skills"
          level="h2"
          titleSize={TITLE_SIZE}
          title="AI-DLC skill programs"
          sub="Skills for real engineering work"
          status={{ kind: 'dev', label: 'Programs in development' }}
          body="We are building serious skill programs for our teams and clients. The focus is practical AI-DLC capability: understanding the mechanics, applying them in real work and developing independent engineering judgement."
          start="The programs are in development. Tell us about your audience, current capability and intended work, and we will shape a relevant learning path."
          listHeading="The program design includes"
          listLevel="h3"
          items={[
            'Role-relevant learning for engineers, QE teams, architects, product and delivery leaders.',
            'Guided exercises spanning planning, context, implementation, review, verification and operations.',
            'Scenario-based assessments and applied work that test decisions as well as tool use.',
          ]}
          cta={{ to: '/contact?topic=skills', label: 'Discuss your team’s skill needs' }}
          className="mt-18"
        />
      </Band>
      <ClosingBand
        title="Shape the harness around real work. Help your teams learn through it."
        lead="Bring one engineering workflow. We will work out what the AI may do, what needs review and what evidence makes the result acceptable."
        cta={{ to: '/contact?topic=harness', label: 'Discuss AI-DLC' }}
      />
    </Page>
  );
}
