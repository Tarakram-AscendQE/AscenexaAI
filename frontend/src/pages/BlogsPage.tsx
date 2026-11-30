import { Page } from '@/components/layout/Page';
import { plainPage } from '@/components/ui/classes';

/** Placeholder until the blog is designed and built. Not listed in the sitemap yet. */
export default function BlogsPage() {
  return (
    <Page>
      <div className={plainPage}>
        <h1>Blogs</h1>
        <p className="leading-[1.55] text-slate">Articles are coming soon.</p>
      </div>
    </Page>
  );
}
