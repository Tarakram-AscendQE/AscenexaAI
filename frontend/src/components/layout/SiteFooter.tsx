import { Link } from 'react-router';
import logoReverse from '@/assets/brand/ascenexaai-horizontal-reverse.svg';
import { linkedinUrl, site } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="site-footer on-navy">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Link className="logo-link" to="/" aria-label={`${site.name} home`}>
              <img src={logoReverse} alt={site.name} width="190" height="35" />
            </Link>
            <p className="foot-line">{site.brandLine}</p>
          </div>
          <div>
            <h2>Solutions</h2>
            <ul>
              <li>
                <Link to="/solutions#growth">Growth and commerce</Link>
              </li>
              <li>
                <Link to="/solutions#operations">AI operations and value</Link>
              </li>
              <li>
                <Link to="/solutions#engineering">Dependable software and AI</Link>
              </li>
              <li>
                <Link to="/solutions#status-key">What the status labels mean</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Engineering</h2>
            <ul>
              <li>
                <Link to="/ai-dlc#harness">Custom AI-DLC harnesses</Link>
              </li>
              <li>
                <Link to="/ai-dlc#skills">AI-DLC skill programs</Link>
              </li>
              <li>
                <Link to="/services">Services</Link>
              </li>
              <li>
                <Link to="/decision-grade">Decision Grade, a free tool</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li>
                <Link to="/about">About</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
              <li>
                <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <Link to="/privacy">Privacy</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="foot-base">
          <span>
            © {site.year} {site.name}. {site.descriptor}.
          </span>
          <span>This website sets no cookies and loads nothing from third parties.</span>
        </div>
      </div>
    </footer>
  );
}
