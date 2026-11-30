import { Link } from 'react-router';
import { Page } from '@/components/layout/Page';

export default function NotFoundPage() {
  return (
    <Page>
      <div className="wrap plain-page">
        <h1>This page is not here.</h1>
        <p className="lead">The link may be old, or the address may have a typo.</p>
        <div className="actions" style={{ marginTop: '28px' }}>
          <Link className="button" to="/">
            Go to the home page
          </Link>
          <Link className="button button-line" to="/solutions">
            See our solutions
          </Link>
          <Link className="button button-line" to="/decision-grade">
            Open Decision Grade
          </Link>
        </div>
      </div>
    </Page>
  );
}
