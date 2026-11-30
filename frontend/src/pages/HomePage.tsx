import { useState } from 'react';
import { Link } from 'react-router';
import { ContextSwitcher } from '@/features/home/ContextSwitcher';
import { HomeTriage } from '@/features/home/HomeTriage';
import { SampleDockets } from '@/features/home/SampleDockets';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { RegArrow } from '@/components/ui/RegArrow';
import { Page } from '@/components/layout/Page';

type Context = 'gcc' | 'startup' | 'enterprise';

export default function HomePage() {
  const [context, setContext] = useState<Context>('gcc');
  return (
    <Page>
      <section className="hero-home on-navy">
        <HeroFacet />
        <div className="wrap hero-grid">
          <div>
            <h1 className="display">
              Build useful AI.
              <br />
              <span className="lime">Make it dependable.</span>
            </h1>
            <p className="lead">
              AI products, business solutions and AI-DLC engineering for GCCs, startups and enterprise IT. Turn a worthwhile idea into working software.
            </p>
            <div className="actions">
              <Link className="button button-lime" to="/solutions">
                Explore solutions
              </Link>
              <Link className="button button-line" to="/ai-dlc">
                Explore AI-DLC
              </Link>
            </div>
          </div>
          <HomeTriage />
        </div>
        <div className="hero-for">
          <div className="wrap">
            <b>Built for</b>
            <a href="#contexts" onClick={() => setContext('gcc')}>
              GCCs in India
            </a>
            <a href="#contexts" onClick={() => setContext('startup')}>
              Startups
            </a>
            <a href="#contexts" onClick={() => setContext('enterprise')}>
              Enterprise IT
            </a>
          </div>
        </div>
      </section>

      <section className="band" id="solutions">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">
              Focused solutions.
              <br />
              Important problems.
            </h2>
            <p className="lead">
              From B2B growth and commerce to delivery economics and dependable software. Each solution carries its status, so you can see what is built, what
              is in development and what we scope with you.
            </p>
          </div>
          <div className="register">
            <section className="reg-group" aria-labelledby="g-growth">
              <div className="reg-group-head">
                <h3 id="g-growth">Growth and commercial operations</h3>
                <p>Put AI to work across the business.</p>
              </div>
              <div className="reg-rows">
                <Link className="reg-row" to="/solutions#pursuit-desk">
                  <span>
                    <span className="reg-name">Pursuit Desk</span>
                    <span className="reg-desc">Agentic sales development workflows, built by our team for our own B2B business.</span>
                  </span>
                  <span className="status status-built">Built for internal use</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#agentic-b2b-commerce">
                  <span>
                    <span className="reg-name">Agentic B2B Commerce</span>
                    <span className="reg-desc">
                      Agent-assisted buying and selling, with clear commercial rules, approvals and checks on transaction outcomes.
                    </span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#contract-revenue-intelligence">
                  <span>
                    <span className="reg-name">Contract &amp; Revenue Intelligence</span>
                    <span className="reg-desc">
                      Connect contract terms, delivered work and billing to surface discrepancies and potential revenue leakage for review.
                    </span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#delivery-scope-margin">
                  <span>
                    <span className="reg-name">Delivery Scope &amp; Margin</span>
                    <span className="reg-desc">
                      Connect client commitments, scope changes and delivery effort, with clearer evidence for commercial conversations.
                    </span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
              </div>
            </section>
            <section className="reg-group" aria-labelledby="g-operations">
              <div className="reg-group-head">
                <h3 id="g-operations">AI operations and business value</h3>
                <p>Understand the work, its cost and its consequences.</p>
              </div>
              <div className="reg-rows">
                <Link className="reg-row" to="/solutions#ai-economics">
                  <span>
                    <span className="reg-name">AI Economics &amp; Outcomes</span>
                    <span className="reg-desc">
                      The full cost of useful AI work, including retries, human review and exceptions, set against accepted outcomes.
                    </span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#production-investigation">
                  <span>
                    <span className="reg-name">Production Investigation</span>
                    <span className="reg-desc">
                      Bring incidents, changes, logs and business context together to investigate failures and guide the next engineering action.
                    </span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
              </div>
            </section>
            <section className="reg-group" aria-labelledby="g-engineering">
              <div className="reg-group-head">
                <h3 id="g-engineering">Dependable software and AI</h3>
                <p>Build confidence in important decisions and changes.</p>
              </div>
              <div className="reg-rows">
                <Link className="reg-row" to="/solutions#qivvera">
                  <span>
                    <span className="reg-name">Qivvera</span>
                    <span className="reg-desc">Independent Change Assurance: what changed, what must remain true, and what the evidence establishes.</span>
                  </span>
                  <span className="status status-dev">Product in development</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#agent-reliability">
                  <span>
                    <span className="reg-name">Agent &amp; Tool Reliability</span>
                    <span className="reg-desc">Evaluate agent actions, tool behaviour, permissions, recovery and task completion in realistic scenarios.</span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#ai-test-engineering">
                  <span>
                    <span className="reg-name">AI Test Engineering</span>
                    <span className="reg-desc">Connect meaningful business behaviour with test design, automation, diagnosis and maintenance.</span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
                <Link className="reg-row" to="/solutions#accessibility-operations">
                  <span>
                    <span className="reg-name">Accessibility Operations</span>
                    <span className="reg-desc">
                      Identify accessibility barriers, prioritise fixes and maintain evidence as applications and content change.
                    </span>
                  </span>
                  <span className="status ">Solution area</span>
                  <RegArrow />
                </Link>
              </div>
            </section>
          </div>
          <p className="lead" style={{ marginTop: '32px' }}>
            Our Venture Lab shapes these solution areas. Each engagement starts with your workflow, a defined scope and clear criteria for success.
          </p>
        </div>
      </section>

      <section className="band band-navy on-navy" id="ai-dlc">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">Put AI-DLC into everyday engineering.</h2>
            <p className="lead">
              The AI-Driven Development Life Cycle (AI-DLC) brings AI into planning, building, testing and operating software. We help organisations develop the
              engineering environment and the skills to use it well.
            </p>
          </div>
          <h3 className="subtitle" style={{ marginBottom: '20px' }}>
            A harness is the working environment around AI.
          </h3>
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
          <div className="pair" style={{ marginTop: '48px' }}>
            <article className="panel">
              <span className="status status-service">Custom engineering service</span>
              <h3>Custom AI-DLC harness engineering</h3>
              <p>
                Build a delivery environment around your teams, codebase and standards. Connect AI assistants with the context, tools, review steps and evidence
                your engineering work requires.
              </p>
              <Link className="more" to="/ai-dlc#harness">
                Discuss a custom harness
              </Link>
            </article>
            <article className="panel">
              <span className="status status-dev">Programs in development</span>
              <h3>AI-DLC skill programs</h3>
              <p>
                Equip teams to practise AI-DLC through guided learning, realistic engineering exercises and assessments that test judgement as well as tool use.
              </p>
              <Link className="more" to="/ai-dlc#skills">
                Explore skill programs
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className="band band-mist" id="decision-grade">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">
              Test the bet
              <br />
              before you build it.
            </h2>
            <p className="lead">
              Decision Grade is our free tool for CIOs, CTOs and their strategy leads. It turns an AI idea into a verdict, a payback month and a brief your
              steering committee can act on, with every claim marked as proven or assumed. Sometimes the verdict is “not this cycle”. Better to hear that before
              the build.
            </p>
          </div>
          <SampleDockets />
          <div className="actions" style={{ marginTop: '32px' }}>
            <Link className="button" to="/decision-grade">
              Open Decision Grade
            </Link>
            <span className="muted small">
              The three samples are invented. Their verdicts are worked out in your browser by the same rules the tool applies to your own bet.
            </span>
          </div>
        </div>
      </section>

      <section className="band" id="services">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">From a clear idea to useful software.</h2>
            <p className="lead">Focused engagements that bring product thinking, implementation and quality into the same conversation.</p>
          </div>
          <div className="quad">
            <article>
              <h3>AI product development</h3>
              <p>AI applications, internal tools and product features. Clear user journeys, practical integrations and a path from prototype to production.</p>
              <p className="scope">Product design, AI features, application engineering</p>
            </article>
            <article>
              <h3>Agentic workflow engineering</h3>
              <p>Agent-assisted workflows with appropriate human decisions, reliable tool use, exception handling and a clear record of what happened.</p>
              <p className="scope">Workflow design, tool integration, human oversight</p>
            </article>
            <article>
              <h3>Enterprise integration &amp; modernisation</h3>
              <p>
                Connect AI with existing applications, data and business processes. Modernise selected workflows while preserving the behaviour your business
                depends on.
              </p>
              <p className="scope">APIs and data, enterprise workflows, modernisation</p>
            </article>
            <article>
              <h3>AI assurance &amp; quality engineering</h3>
              <p>
                Evaluate software and AI against important business requirements. Combine focused testing, automation and change assurance to support informed
                release decisions.
              </p>
              <p className="scope">AI evaluation, test engineering, change assurance</p>
            </article>
          </div>
          <div className="actions" style={{ marginTop: '20px' }}>
            <Link className="more" to="/services">
              See how an engagement runs
            </Link>
          </div>
        </div>
      </section>

      <section className="band band-rule">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">How we earn the word dependable.</h2>
            <p className="lead">Three commitments to hold us to. We expect to prove them one engagement at a time.</p>
          </div>
          <div className="trio">
            <article>
              <h3>Start with the work</h3>
              <p>A real business workflow, a defined outcome, an agreed baseline and acceptance criteria. All of it settled before any build.</p>
            </article>
            <article>
              <h3>Build environment and capability together</h3>
              <p>A harness is only as useful as the people who use it, so we work on the engineering environment and the skills side by side.</p>
            </article>
            <article>
              <h3>Make important decisions reviewable</h3>
              <p>Scope, responsibilities, human decisions and evidence stay visible, including the gaps that are still open.</p>
            </article>
          </div>
          <div className="actions" style={{ marginTop: '28px' }}>
            <Link className="more" to="/about">
              How we keep our claims within the evidence
            </Link>
          </div>
        </div>
      </section>

      <section className="band band-mist" id="contexts">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">
              Your context.
              <br />
              Our starting point.
            </h2>
            <p className="lead">Different organisations need different ways to put AI to work. Choose yours to see where we would begin.</p>
          </div>
          <ContextSwitcher
            tabs={[
              {
                id: 'gcc',
                label: 'GCCs in India',
                sub: 'Team capability',
                panel: (
                  <>
                    <h3>Build enterprise AI capability around your systems, standards and teams.</h3>
                    <p>
                      Integrate custom AI-DLC harnesses with your engineering environment and equip teams to work with AI across the development life cycle.
                    </p>
                    <h4>Useful places to start</h4>
                    <div className="starts">
                      <Link to="/ai-dlc#harness">
                        <span>Custom AI-DLC harness engineering</span>
                        <span className="status status-service">Custom engineering service</span>
                      </Link>
                      <Link to="/ai-dlc#skills">
                        <span>AI-DLC skill programs</span>
                        <span className="status status-dev">Programs in development</span>
                      </Link>
                      <Link to="/decision-grade">
                        <span>Decision Grade, to test an AI bet before funding it</span>
                        <span className="status status-free">Free tool</span>
                      </Link>
                    </div>
                  </>
                ),
              },
              {
                id: 'startup',
                label: 'Startups',
                sub: 'Product ambition',
                panel: (
                  <>
                    <h3>Turn a useful AI idea into a product people can use.</h3>
                    <p>
                      Move from an idea or prototype towards a usable product. Build AI features, business workflows and engineering practices that can grow
                      with you.
                    </p>
                    <h4>Useful places to start</h4>
                    <div className="starts">
                      <Link to="/services#product">
                        <span>AI product development</span>
                      </Link>
                      <Link to="/services#agentic">
                        <span>Agentic workflow engineering</span>
                      </Link>
                      <Link to="/services#assurance">
                        <span>AI assurance &amp; quality engineering</span>
                      </Link>
                    </div>
                  </>
                ),
              },
              {
                id: 'enterprise',
                label: 'Enterprise IT',
                sub: 'Core systems',
                panel: (
                  <>
                    <h3>Put AI to work in the systems your business already runs on.</h3>
                    <p>
                      Connect AI with existing applications, data and business processes. Build agent-assisted workflows with clear human decisions, and bring
                      stronger evidence to important changes and releases.
                    </p>
                    <h4>Useful places to start</h4>
                    <div className="starts">
                      <Link to="/services#integration">
                        <span>Enterprise integration &amp; modernisation</span>
                      </Link>
                      <Link to="/solutions#qivvera">
                        <span>Qivvera, for Independent Change Assurance</span>
                        <span className="status status-dev">Product in development</span>
                      </Link>
                      <Link to="/solutions#production-investigation">
                        <span>Production Investigation</span>
                        <span className="status ">Solution area</span>
                      </Link>
                    </div>
                  </>
                ),
              },
            ]}
            selected={context}
            onSelect={setContext}
          />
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
