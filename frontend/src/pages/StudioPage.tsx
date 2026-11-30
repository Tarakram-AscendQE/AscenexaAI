import { Page } from '@/components/layout/Page';
import { wrap } from '@/components/ui/classes';
import { Studio } from '@/features/blog/studio/Studio';

/** /blogs/login: the blog's sign-in and editing area. Not linked from the site; noindex. */
export default function StudioPage() {
  return (
    <Page className="bg-white">
      <div className={`${wrap} pt-14 pb-24 max-[720px]:pt-10`}>
        <Studio />
      </div>
    </Page>
  );
}
