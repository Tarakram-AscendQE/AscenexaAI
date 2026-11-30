import founderPhoto from '@/assets/images/nag-pusuluri-founder.webp';
import { Link } from 'react-router';
import { linkedinUrl } from '@/config/site';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { Page } from '@/components/layout/Page';

export default function AboutPage() {
  return (
    <Page>
      <section className="page-head on-navy">
        <HeroFacet />
        <div className="wrap">
          <h1 className="display">Engineering depth. Clear business thinking.</h1>
          <p className="lead">
            AscenexaAI is an AI development and engineering firm. We build AI applications, agentic business workflows and custom environments for the AI-Driven
            Development Life Cycle (AI-DLC), for GCCs in India, startups and enterprise IT.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2 className="title">Make useful AI part of everyday business and engineering work.</h2>
          <div className="prose">
            <p>
              That is our purpose. Our promise is to turn business priorities into working systems, with clear responsibilities and evidence for important
              decisions.
            </p>
            <p>
              Our work connects business workflows, product development and engineering capability. We build useful AI with clear controls and evidence, and
              help teams develop the skills to keep improving it.
            </p>
            <p>
              The word dependable is a delivery commitment. Each engagement still needs its own scope, controls, evidence and acceptance criteria, and we agree
              those with you before we build.
            </p>
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">Three commitments to hold us to.</h2>
            <p className="lead">These are things to demonstrate through delivery, one engagement at a time.</p>
          </div>
          <div className="trio">
            <article>
              <h3>Start with the work</h3>
              <p>
                We begin with a real business workflow and a defined outcome. A workflow map, an agreed baseline and acceptance criteria connect the solution to
                useful work.
              </p>
            </article>
            <article>
              <h3>Build environment and capability together</h3>
              <p>A custom AI-DLC harness is only as useful as the people who use it. We connect the environment with the skills needed to use it well.</p>
            </article>
            <article>
              <h3>Make important decisions reviewable</h3>
              <p>
                Scope, responsibilities, human decisions and evidence stay visible: review records, verification results, unresolved gaps and operational
                feedback.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="band-head">
            <h2 className="title">Let the evidence carry the claim.</h2>
            <p className="lead">We describe what is built, what is proposed and what is still developing. This is how we hold our own language to that.</p>
          </div>
          <div className="say">
            <article>
              <h3>Pursuit Desk</h3>
              <p className="not">An autonomous SDR platform that grows revenue around the clock.</p>
              <p className="yes">Pursuit Desk supports agentic SDR workflows and was built for our own B2B business.</p>
            </article>
            <article>
              <h3>Qivvera</h3>
              <p className="not">Enterprise-ready assurance for every AI-generated change.</p>
              <p className="yes">Qivvera is being developed to connect consequential changes with business obligations, evidence and unresolved gaps.</p>
            </article>
            <article>
              <h3>AI-DLC skill programs</h3>
              <p className="not">Certified AI-DLC mastery in eight weeks.</p>
              <p className="yes">AI-DLC skill programs are in development, with practical exercises, assessments and applied work.</p>
            </article>
            <article>
              <h3>Custom harnesses</h3>
              <p className="not">Seamless end-to-end AI transformation.</p>
              <p className="yes">Connect project context, tool access, review steps and verification within your delivery environment.</p>
            </article>
          </div>
          <p className="lead" style={{ marginTop: '32px' }}>
            Client names, case studies and quantified results will appear on this site when there is evidence to support them and permission to share them.
            Until then, every offering carries a <Link to="/solutions#status-key">status label</Link>.
          </p>
        </div>
      </section>

      <section className="band band-navy on-navy">
        <div className="wrap split">
          <h2 className="title">One brand, one portfolio.</h2>
          <ul className="keylist" style={{ borderColor: 'var(--navy-line)' }}>
            <li style={{ borderColor: 'var(--navy-line)' }}>
              <b>Named products</b>
              <span style={{ color: 'var(--on-navy)' }}>Pursuit Desk, for agentic SDR workflows, and Qivvera, for Independent Change Assurance.</span>
            </li>
            <li style={{ borderColor: 'var(--navy-line)' }}>
              <b>Solution areas</b>
              <span style={{ color: 'var(--on-navy)' }}>Eight areas named for the client problem they address, each scoped around your workflow.</span>
            </li>
            <li style={{ borderColor: 'var(--navy-line)' }}>
              <b>Services and AI-DLC</b>
              <span style={{ color: 'var(--on-navy)' }}>Four engineering services, custom AI-DLC harness engineering and AI-DLC skill programs.</span>
            </li>
            <li style={{ borderColor: 'var(--navy-line)' }}>
              <b>Venture Lab</b>
              <span style={{ color: 'var(--on-navy)' }}>Our exploration program. It shapes the solution areas and informs what we offer next.</span>
            </li>
            <li style={{ borderColor: 'var(--navy-line)' }}>
              <b>Decision Grade</b>
              <span style={{ color: 'var(--on-navy)' }}>
                A free tool for testing an AI bet before it is funded. <Link to="/decision-grade">Open it</Link>.
              </span>
            </li>
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap leadership-grid">
          <div className="leader-shot">
            <img src={founderPhoto} alt="NAG Pusuluri, Founder of AscenexaAI" width="1388" height="1133" loading="lazy" />
          </div>
          <div className="prose">
            <h2 className="title">Leadership</h2>
            <p style={{ marginTop: '18px' }}>
              AscenexaAI is led by <strong>NAG Pusuluri</strong>, a technology business leader with experience in enterprise technology, quality engineering and
              organisational leadership.
            </p>
            <div className="actions" style={{ marginTop: '22px' }}>
              <a className="button button-line" href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                Meet NAG Pusuluri on LinkedIn
              </a>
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
