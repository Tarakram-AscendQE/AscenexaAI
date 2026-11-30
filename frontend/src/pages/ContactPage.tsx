import { Link } from 'react-router';
import founderPhoto from '@/assets/images/nag-pusuluri-founder.webp';
import { Page } from '@/components/layout/Page';
import { HeroFacet } from '@/components/ui/HeroFacet';
import { linkedinUrl, site } from '@/config/site';
import { NoteBuilder } from '@/features/contact/NoteBuilder';

export default function ContactPage() {
  return (
    <Page>
      <section className="page-head on-navy">
        <HeroFacet />
        <div className="wrap">
          <h1 className="display">What would you like AI to do for your business?</h1>
          <p className="lead">Bring a product idea, a business workflow or an AI-DLC ambition. Let’s define a useful starting point.</p>
        </div>
      </section>
      <section className="band band-mist">
        <div className="wrap contact-grid">
          <div>
            <h2 className="title" style={{ fontSize: 'clamp(28px,3.4vw,40px)' }}>
              A conversation with NAG Pusuluri.
            </h2>
            <p className="lead" style={{ marginTop: '16px' }}>
              The quickest way to reach us today is LinkedIn. A short note about your workflow is enough to start.
            </p>
            <div className="contact-ways">
              <a className="button" href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                Connect on LinkedIn
              </a>
              {site.email && (
                <a className="more" id="email-link" href={'mailto:' + site.email}>
                  {site.email}
                </a>
              )}
            </div>
            <div className="contact-founder-card" aria-label="NAG Pusuluri profile">
              <div className="contact-founder-shot">
                <img src={founderPhoto} alt="NAG Pusuluri" width="1388" height="1133" loading="lazy" />
              </div>
              <div>
                <p className="contact-founder-name">NAG Pusuluri</p>
                <p className="muted small">Founder &amp; CEO, AscenexaAI</p>
              </div>
            </div>
            <p className="muted small" style={{ marginTop: '28px', maxWidth: '44ch' }}>
              Not ready to talk? <Link to="/decision-grade">Run your idea through Decision Grade</Link> first. It is free and nothing you type is sent to us.
            </p>
          </div>
          <NoteBuilder />
        </div>
      </section>
    </Page>
  );
}
