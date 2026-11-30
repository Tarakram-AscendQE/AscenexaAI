import { Link } from 'react-router';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { Page } from '@/components/layout/Page';

export default function ServicesPage() {
  return (
    <Page>
      <section className="page-head on-navy">
        <HeroFacet />
        <div className="wrap">
          <h1 className="display">From a clear idea to useful software.</h1>
          <p className="lead">
            Four services. Each engagement is focused, starts with a real workflow, and keeps product thinking, implementation and quality in the same
            conversation.
          </p>
          <div className="crumbs">
            <a href="#product">AI product development</a>
            <a href="#agentic">Agentic workflow engineering</a>
            <a href="#integration">Enterprise integration &amp; modernisation</a>
            <a href="#assurance">AI assurance &amp; quality engineering</a>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <div className="svc-list">
            <article className="entry" id="product">
              <div className="entry-head">
                <h2 className="title" style={{ fontSize: 'clamp(26px,3.2vw,38px)' }}>
                  AI product development
                </h2>
              </div>
              <div className="entry-body">
                <div>
                  <p>
                    AI applications, internal tools and product features. Clear user journeys, practical integrations and a path from prototype to production.
                  </p>
                  <p className="start">Scope: product design, AI features, application engineering.</p>
                </div>
                <div>
                  <h3 className="eh">A first engagement might</h3>
                  <ul className="ticks on-light">
                    <li>Define the users, the journey and the outcome that matters.</li>
                    <li>Build a working version in small increments and review it early.</li>
                    <li>Evaluate important behaviours before more people depend on it.</li>
                  </ul>
                  <Link className="more" to="/contact?topic=product">
                    Discuss this service
                    <span className="vh">: AI product development</span>
                  </Link>
                </div>
              </div>
            </article>
            <article className="entry" id="agentic">
              <div className="entry-head">
                <h2 className="title" style={{ fontSize: 'clamp(26px,3.2vw,38px)' }}>
                  Agentic workflow engineering
                </h2>
              </div>
              <div className="entry-body">
                <div>
                  <p>Agent-assisted workflows with appropriate human decisions, reliable tool use, exception handling and a clear record of what happened.</p>
                  <p className="start">Scope: workflow design, tool integration, human oversight.</p>
                </div>
                <div>
                  <h3 className="eh">A first engagement might</h3>
                  <ul className="ticks on-light">
                    <li>Map the workflow, its handoffs and the points where a person should decide.</li>
                    <li>Connect the agent to the tools it needs, with scoped access.</li>
                    <li>Handle exceptions and keep a clear record of what happened.</li>
                  </ul>
                  <Link className="more" to="/contact?topic=agentic">
                    Discuss this service
                    <span className="vh">: Agentic workflow engineering</span>
                  </Link>
                </div>
              </div>
            </article>
            <article className="entry" id="integration">
              <div className="entry-head">
                <h2 className="title" style={{ fontSize: 'clamp(26px,3.2vw,38px)' }}>
                  Enterprise integration &amp; modernisation
                </h2>
              </div>
              <div className="entry-body">
                <div>
                  <p>
                    Connect AI with existing applications, data and business processes. Modernise selected workflows while preserving the behaviour your
                    business depends on.
                  </p>
                  <p className="start">Scope: APIs and data, enterprise workflows, modernisation.</p>
                </div>
                <div>
                  <h3 className="eh">A first engagement might</h3>
                  <ul className="ticks on-light">
                    <li>Identify the applications, data and processes the AI must work with.</li>
                    <li>Build the thinnest reliable route between them.</li>
                    <li>Modernise one selected workflow and confirm that what mattered before still holds.</li>
                  </ul>
                  <Link className="more" to="/contact?topic=integration">
                    Discuss this service
                    <span className="vh">: Enterprise integration &amp; modernisation</span>
                  </Link>
                </div>
              </div>
            </article>
            <article className="entry" id="assurance">
              <div className="entry-head">
                <h2 className="title" style={{ fontSize: 'clamp(26px,3.2vw,38px)' }}>
                  AI assurance &amp; quality engineering
                </h2>
              </div>
              <div className="entry-body">
                <div>
                  <p>
                    Evaluate software and AI against important business requirements. Combine focused testing, automation and change assurance to support
                    informed release decisions.
                  </p>
                  <p className="start">Scope: AI evaluation, test engineering, change assurance.</p>
                </div>
                <div>
                  <h3 className="eh">A first engagement might</h3>
                  <ul className="ticks on-light">
                    <li>Agree the business requirements that matter most.</li>
                    <li>Combine focused testing, automation and evaluation of AI behaviour.</li>
                    <li>State what the evidence establishes, and what remains open, before release.</li>
                  </ul>
                  <Link className="more" to="/contact?topic=assurance">
                    Discuss this service
                    <span className="vh">: AI assurance &amp; quality engineering</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="band band-navy on-navy" id="approach">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">Start focused. Build carefully. Keep improving.</h2>
            <p className="lead">Working software and useful evidence at every step.</p>
          </div>
          <ol className="steps3">
            <li>
              <h3>Understand the work</h3>
              <p>Agree on the users, outcome, constraints and current baseline. Choose a scope that can produce a meaningful result.</p>
            </li>
            <li>
              <h3>Build and evaluate</h3>
              <p>Develop in small increments. Review working software early. Test important behaviours and make uncertainty visible.</p>
            </li>
            <li>
              <h3>Put it to work</h3>
              <p>Support integration, deployment and handover. Use operational feedback to improve the solution and choose the next worthwhile step.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2 className="title">What we agree before we build.</h2>
            <p className="lead" style={{ marginTop: '18px' }}>
              Four things, written down. They are what makes the word dependable mean something in your engagement.
            </p>
          </div>
          <ul className="keylist">
            <li>
              <b>The workflow</b>
              <span>One real business workflow, mapped: where it starts, where it ends, who owns it and where a person decides.</span>
            </li>
            <li>
              <b>The baseline</b>
              <span>How the work performs today, measured in a way both sides accept.</span>
            </li>
            <li>
              <b>The acceptance criteria</b>
              <span>What the solution must do, and the evidence that will show it does.</span>
            </li>
            <li>
              <b>The responsibilities</b>
              <span>Who decides, who reviews and who operates the result after handover.</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2 className="title">Not sure the idea is ready for an engagement?</h2>
          </div>
          <div className="prose">
            <p>
              Run it through Decision Grade first. Seven questions give you a first read in two minutes. A full pass gives you a verdict, a payback month and a
              brief you can take to your steering committee.
            </p>
            <p>It is free, it runs in your browser, and nothing you type is sent to us.</p>
            <div className="actions" style={{ marginTop: '22px' }}>
              <Link className="button" to="/decision-grade">
                Open Decision Grade
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="closing on-navy">
        <HeroFacet />
        <div className="wrap">
          <div>
            <h2 className="title">What would you like AI to do for your business?</h2>
            <p className="lead">Bring a product idea, a business workflow or an AI-DLC ambition. Let’s define a useful starting point.</p>
          </div>
          <div className="actions">
            <Link className="button button-lime" to="/contact">
              Start a conversation
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
