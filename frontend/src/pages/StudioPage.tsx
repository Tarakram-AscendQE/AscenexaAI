import { Page } from '@/components/layout/Page';
import { Studio } from '@/features/blog/studio/Studio';

/** /blogs/login: the blog's sign-in and editing area. Not linked from the site; noindex. */
export default function StudioPage() {
  return (
    <Page className="min-h-dvh bg-mist">
      <Studio />
    </Page>
  );
}
