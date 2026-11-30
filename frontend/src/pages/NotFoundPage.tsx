import { Link } from 'react-router';
import { Page } from '@/components/layout/Page';
import { actions, buttons, plainPage } from '@/components/ui/classes';
import { cx } from '@/lib/cx';

export default function NotFoundPage() {
  return (
    <Page>
      <div className={plainPage}>
        <h1>This page is not here.</h1>
        <p className="leading-[1.55] text-slate">The link may be old, or the address may have a typo.</p>
        <div className={cx(actions, 'mt-7')}>
          <Link className={buttons.navy} to="/">
            Go to the home page
          </Link>
          <Link className={buttons.line} to="/solutions">
            See our solutions
          </Link>
          <Link className={buttons.line} to="/decision-grade">
            Open Decision Grade
          </Link>
        </div>
      </div>
    </Page>
  );
}
