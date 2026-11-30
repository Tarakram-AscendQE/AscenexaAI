import { Link } from 'react-router';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { Page } from '@/components/layout/Page';

export default function SolutionsPage() {
  return (
    <Page>
      <section className="page-head on-navy">
        <HeroFacet />
        <div className="wrap">
          <h1 className="display">Focused solutions. Important problems.</h1>
          <p className="lead">
            Ten offerings across growth, AI operations and dependable engineering. Each one is described by the problem it addresses, the work a focused
            engagement could cover, and where it stands today.
          </p>
          <div className="crumbs">
            <a href="#growth">Growth and commercial operations</a>
            <a href="#operations">AI operations and business value</a>
            <a href="#engineering">Dependable software and AI</a>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap sol-layout">
          <nav className="sol-nav" aria-label="Solutions on this page">
            <b>Growth and commercial operations</b>
            <a href="#pursuit-desk">Pursuit Desk</a>
            <a href="#agentic-b2b-commerce">Agentic B2B Commerce</a>
            <a href="#contract-revenue-intelligence">Contract &amp; Revenue Intelligence</a>
            <a href="#delivery-scope-margin">Delivery Scope &amp; Margin</a>
            <b>AI operations and business value</b>
            <a href="#ai-economics">AI Economics &amp; Outcomes</a>
            <a href="#production-investigation">Production Investigation</a>
            <b>Dependable software and AI</b>
            <a href="#qivvera">Qivvera</a>
            <a href="#agent-reliability">Agent &amp; Tool Reliability</a>
            <a href="#ai-test-engineering">AI Test Engineering</a>
            <a href="#accessibility-operations">Accessibility Operations</a>
            <b>Reference</b>
            <a href="#status-key">What the status labels mean</a>
          </nav>
          <div>
            <section className="sol-group" id="growth">
              <h2>Growth and commercial operations</h2>
              <p>Put AI to work across the business.</p>
              <article className="entry" id="pursuit-desk">
                <div className="entry-head">
                  <div>
                    <h3>Pursuit Desk</h3>
                    <p className="sub">Agentic SDR workflows, grounded in our own business</p>
                  </div>
                  <span className="status status-built">Built for internal use</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Our team built Pursuit Desk to support agentic sales development (SDR) workflows in our own B2B business. It gives us a concrete starting
                      point for conversations about AI-assisted sales operations.
                    </p>
                    <p className="start">
                      We would review your requirements and the relevant Pursuit Desk capabilities together before defining a client solution.
                    </p>
                  </div>
                  <div>
                    <h4>A similar engagement could explore</h4>
                    <ul className="ticks on-light">
                      <li>Map the SDR workflow, ownership and handoffs in your business.</li>
                      <li>Identify where AI assistance is useful and where a person should decide.</li>
                      <li>Define the systems, information and measures needed for a focused implementation.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=pursuit-desk">
                      Discuss an SDR workflow
                      <span className="vh">: Pursuit Desk</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="agentic-b2b-commerce">
                <div className="entry-head">
                  <div>
                    <h3>Agentic B2B Commerce</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Help B2B buyers and sellers move from product discovery towards a transaction with AI assistance, accurate information and clear
                      commercial rules.
                    </p>
                    <p className="start">
                      This offering draws on our Venture Lab work on agentic commerce and revenue assurance. The implementation is scoped around your buying or
                      selling workflow.
                    </p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Map a selected buying journey across product information, pricing, availability and policies.</li>
                      <li>Design quote or order workflows with explicit permissions and human approvals.</li>
                      <li>Check transaction outcomes and investigate where information or workflow failures may cause lost revenue.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=agentic-b2b-commerce">
                      Discuss this solution
                      <span className="vh">: Agentic B2B Commerce</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="contract-revenue-intelligence">
                <div className="entry-head">
                  <div>
                    <h3>Contract &amp; Revenue Intelligence</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Commercial commitments, delivery records and invoices often tell different parts of the same story. Bring them together to identify
                      discrepancies that deserve business review.
                    </p>
                    <p className="start">Start with an agreed set of contracts and records. Your team reviews findings before making commercial decisions.</p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Extract selected obligations, rates, milestones and commercial change terms.</li>
                      <li>Compare agreed work with delivery and billing evidence.</li>
                      <li>Surface potential leakage with source references and a reviewable explanation.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=contract-revenue-intelligence">
                      Discuss this solution
                      <span className="vh">: Contract &amp; Revenue Intelligence</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="delivery-scope-margin">
                <div className="entry-head">
                  <div>
                    <h3>Delivery Scope &amp; Margin</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>Give delivery and commercial teams a shared view of what was agreed, what changed and how the work is consuming effort.</p>
                    <p className="start">
                      Define the baseline and the available effort data first. Treat potential scope changes as findings for review, with a person accountable
                      for the decision.
                    </p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Connect statements of work with relevant backlog items, requests and delivery records.</li>
                      <li>Flag possible scope changes and unplanned effort with supporting evidence.</li>
                      <li>Prepare a reviewable basis for prioritisation, change requests and margin discussions.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=delivery-scope-margin">
                      Discuss this solution
                      <span className="vh">: Delivery Scope &amp; Margin</span>
                    </Link>
                  </div>
                </div>
              </article>
            </section>
            <section className="sol-group" id="operations">
              <h2>AI operations and business value</h2>
              <p>Understand the work, its cost and its consequences.</p>
              <article className="entry" id="ai-economics">
                <div className="entry-head">
                  <div>
                    <h3>AI Economics &amp; Outcomes</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Examine the full cost of completing useful AI-assisted work, including retries, review and rework. Connect that cost to accepted outcomes.
                    </p>
                    <p className="start">Begin with one use case, a defined outcome and accessible cost data.</p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Define the business task and the criteria for an accepted outcome.</li>
                      <li>Connect model and infrastructure use with review, rework and exceptions.</li>
                      <li>Separate measured cost and completed work from estimated benefits and future scenarios.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=ai-economics">
                      Discuss this solution
                      <span className="vh">: AI Economics &amp; Outcomes</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="production-investigation">
                <div className="entry-head">
                  <div>
                    <h3>Production Investigation</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Help engineers reconstruct what happened around an incident by connecting changes, telemetry, requirements and the business workflow
                      affected.
                    </p>
                    <p className="start">
                      Begin with a selected application and agreed data access. Engineers remain responsible for diagnosis and remediation decisions.
                    </p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Assemble a timeline from relevant incidents, changes, logs and delivery records.</li>
                      <li>Develop and challenge possible causes against available evidence.</li>
                      <li>Identify the next diagnostic action and preserve findings for the engineering team.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=production-investigation">
                      Discuss this solution
                      <span className="vh">: Production Investigation</span>
                    </Link>
                  </div>
                </div>
              </article>
            </section>
            <section className="sol-group" id="engineering">
              <h2>Dependable software and AI</h2>
              <p>Build confidence in important decisions and changes.</p>
              <article className="entry" id="qivvera">
                <div className="entry-head">
                  <div>
                    <h3>Qivvera</h3>
                    <p className="sub">Independent Change Assurance</p>
                  </div>
                  <span className="status status-dev">Product in development</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      A consequential software change deserves a clear account of what must remain true and what the available evidence actually establishes.
                      Qivvera is being developed around that question.
                    </p>
                    <p className="start">Qivvera has a working product foundation. Current scope and integrations are reviewed against your use case.</p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Identify the business obligations affected by a selected change.</li>
                      <li>Connect obligations to relevant evidence, findings and unresolved gaps.</li>
                      <li>Support an accountable release decision with a clear statement of scope.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=qivvera">
                      Discuss Qivvera<span className="vh">: Qivvera</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="agent-reliability">
                <div className="entry-head">
                  <div>
                    <h3>Agent &amp; Tool Reliability</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>Evaluate an agent’s actions, permissions, recovery and final outcome across the tools and systems it uses.</p>
                    <p className="start">Start with one important agent workflow and clear evaluation criteria.</p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Exercise realistic task scenarios in a controlled environment.</li>
                      <li>Evaluate tool behaviour, permission boundaries, failures and human escalation paths.</li>
                      <li>Assess task completion and the evidence needed to judge the result.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=agent-reliability">
                      Discuss this solution
                      <span className="vh">: Agent &amp; Tool Reliability</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="ai-test-engineering">
                <div className="entry-head">
                  <div>
                    <h3>AI Test Engineering</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Useful automation starts with knowing which business behaviours matter. This solution area brings testing intelligence, automation
                      engineering and AI assistance together.
                    </p>
                    <p className="start">We begin with a selected workflow and agree on test intent, evidence and maintenance needs.</p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Translate important business behaviour into meaningful test conditions.</li>
                      <li>Build and evaluate automation against agreed expected results.</li>
                      <li>Improve diagnosis and maintenance while preserving what the tests are meant to verify.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=ai-test-engineering">
                      Discuss this solution
                      <span className="vh">: AI Test Engineering</span>
                    </Link>
                  </div>
                </div>
              </article>
              <article className="entry" id="accessibility-operations">
                <div className="entry-head">
                  <div>
                    <h3>Accessibility Operations</h3>
                  </div>
                  <span className="status ">Solution area</span>
                </div>
                <div className="entry-body">
                  <div>
                    <p>
                      Build accessibility into ongoing engineering work as applications and content change. Combine assessment, remediation and checks that help
                      teams maintain progress.
                    </p>
                    <p className="start">Scope the journeys, platforms and acceptance criteria together. Findings inform an ongoing improvement plan.</p>
                  </div>
                  <div>
                    <h4>A focused engagement could cover</h4>
                    <ul className="ticks on-light">
                      <li>Assess selected user journeys with automated checks and human review.</li>
                      <li>Prioritise barriers, connect findings to fixes and verify the changes.</li>
                      <li>Integrate repeatable checks and evidence into the delivery workflow.</li>
                    </ul>
                    <Link className="more" to="/contact?topic=accessibility-operations">
                      Discuss this solution
                      <span className="vh">: Accessibility Operations</span>
                    </Link>
                  </div>
                </div>
              </article>
            </section>
            <section id="status-key">
              <h2 className="subtitle">What the status labels mean</h2>
              <p className="muted" style={{ margin: '8px 0 22px', maxWidth: '62ch' }}>
                Every offering carries one. We review them as the work develops.
              </p>
              <ul className="keylist">
                <li>
                  <span className="status status-built">Built for internal use</span>
                  <span>We built it and use it in our own business. A client solution starts with a review of your requirements.</span>
                </li>
                <li>
                  <span className="status status-dev">Product in development</span>
                  <span>A working product foundation exists. Scope and integrations are reviewed against your use case.</span>
                </li>
                <li>
                  <span className="status ">Solution area</span>
                  <span>A defined problem and approach, shaped by our Venture Lab. The implementation is scoped around your workflow.</span>
                </li>
                <li>
                  <span className="status status-service">Custom engineering service</span>
                  <span>Engineered for one client’s teams, codebase and delivery process.</span>
                </li>
                <li>
                  <span className="status status-dev">Programs in development</span>
                  <span>Being designed and built. Talk to us about your audience and we will shape a relevant learning path.</span>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </section>
      <section className="closing on-navy">
        <HeroFacet />
        <div className="wrap">
          <div>
            <h2 className="title">Which of these is closest to your problem?</h2>
            <p className="lead">Tell us about the workflow. We will tell you plainly whether we can help and what a first engagement would cover.</p>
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
