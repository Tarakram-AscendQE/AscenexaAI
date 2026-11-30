import { Link } from 'react-router';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { Page } from '@/components/layout/Page';

export default function AiDlcPage() {
  return (
    <Page>
      <section className="page-head on-navy">
        <HeroFacet />
        <div className="wrap">
          <h1 className="display">Put AI-DLC into everyday engineering.</h1>
          <p className="lead">
            The AI-Driven Development Life Cycle (AI-DLC) brings AI into planning, building, testing and operating software. We engineer the environment around
            your teams, and we are building the skill programs to go with it.
          </p>
          <div className="crumbs">
            <a href="#harness">Custom harness engineering</a>
            <a href="#skills">Skill programs</a>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2 className="title">AI across the life cycle, with people accountable for the result.</h2>
          <div className="prose">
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
        </div>
      </section>

      <section className="band band-navy on-navy">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">A harness is the working environment around AI.</h2>
            <p className="lead">
              Five parts, each one shaped around your codebase, standards and delivery process. The last part matters most: it decides what counts as done.
            </p>
          </div>
          <ol className="harness" aria-label="The five parts of an AI-DLC harness">
            <li>
              <b>Context</b>
              <span>Project knowledge, engineering standards and instructions.</span>
            </li>
            <li>
              <b>Tools</b>
              <span>Scoped access to the systems the work needs.</span>
            </li>
            <li>
              <b>Workflows</b>
              <span>Reusable steps for planning, building and review.</span>
            </li>
            <li>
              <b>Human decisions</b>
              <span>Named people who review and approve.</span>
            </li>
            <li className="accept">
              <b>Checks</b>
              <span>Verification and evidence that make the work acceptable.</span>
            </li>
          </ol>
          <p className="figure-note">An illustration of the idea. Each harness is engineered around one client’s codebase, standards and delivery process.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <article className="entry" id="harness" style={{ marginTop: '0' }}>
            <div className="entry-head">
              <div>
                <h2 className="title" style={{ fontSize: 'clamp(28px,3.6vw,42px)' }}>
                  Custom AI-DLC harness engineering
                </h2>
                <p className="sub">A harness for your teams</p>
              </div>
              <span className="status status-service">Custom engineering service</span>
            </div>
            <div className="entry-body">
              <div>
                <p>
                  Build a delivery environment around your teams, codebase and standards. We connect AI assistants with the context, tools, review steps and
                  evidence your engineering work requires.
                </p>
                <p className="start">
                  Start with a selected engineering workflow. Define what the AI may do, what needs review and what evidence makes the work acceptable.
                </p>
              </div>
              <div>
                <h3 className="eh">What we can build with you</h3>
                <ul className="ticks on-light">
                  <li>Project context, engineering instructions, reusable workflows and persistent project state.</li>
                  <li>Tool integration, scoped access and review steps suited to your delivery process.</li>
                  <li>Verification, evidence capture and clear handoffs between AI assistance and accountable engineers.</li>
                </ul>
                <Link className="more" to="/contact?topic=harness">
                  Discuss your AI-DLC harness
                </Link>
              </div>
            </div>
          </article>
          <article className="entry" id="skills" style={{ marginTop: '72px' }}>
            <div className="entry-head">
              <div>
                <h2 className="title" style={{ fontSize: 'clamp(28px,3.6vw,42px)' }}>
                  AI-DLC skill programs
                </h2>
                <p className="sub">Skills for real engineering work</p>
              </div>
              <span className="status status-dev">Programs in development</span>
            </div>
            <div className="entry-body">
              <div>
                <p>
                  We are building serious skill programs for our teams and clients. The focus is practical AI-DLC capability: understanding the mechanics,
                  applying them in real work and developing independent engineering judgement.
                </p>
                <p className="start">
                  The programs are in development. Tell us about your audience, current capability and intended work, and we will shape a relevant learning
                  path.
                </p>
              </div>
              <div>
                <h3 className="eh">The program design includes</h3>
                <ul className="ticks on-light">
                  <li>Role-relevant learning for engineers, QE teams, architects, product and delivery leaders.</li>
                  <li>Guided exercises spanning planning, context, implementation, review, verification and operations.</li>
                  <li>Scenario-based assessments and applied work that test decisions as well as tool use.</li>
                </ul>
                <Link className="more" to="/contact?topic=skills">
                  Discuss your team’s skill needs
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
      <section className="closing on-navy">
        <HeroFacet />
        <div className="wrap">
          <div>
            <h2 className="title">Shape the harness around real work. Help your teams learn through it.</h2>
            <p className="lead">
              Bring one engineering workflow. We will work out what the AI may do, what needs review and what evidence makes the result acceptable.
            </p>
          </div>
          <div className="actions">
            <Link className="button button-lime" to="/contact?topic=harness">
              Discuss AI-DLC
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
