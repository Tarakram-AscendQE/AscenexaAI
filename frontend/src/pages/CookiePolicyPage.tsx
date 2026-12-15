import { COOKIE_POLICY, type CookiePolicyBlock } from '@/features/legal/cookie-content';
import { COMPANY_CONTACT } from '@/app/companies';
import { Page } from '@/components/layout/Page';
import { plainPage } from '@/components/ui/classes';

function PolicyBlock({ block }: { block: CookiePolicyBlock }) {
  if (block.kind === 'p') return <p>{block.text}</p>;
  /*if (block.kind === 'h3') return <h3 className="mt-6 mb-2">{block.text}</h3>;*/
  if (block.kind === 'h3') {
    return <h3 className="mt-6 mb-2">{block.text}</h3>;
  }
  return (
    <ul className="my-3 max-w-[66ch] list-disc space-y-2 pl-6 text-[18px] marker:text-green">
      {block.items.map((item) => (
        <li key={typeof item === 'string' ? item : item.term}>
          {typeof item === 'string' ? (
            item
          ) : (
            <>
              <strong>{item.term}</strong> {item.text}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function ContactDetails() {
  return (
    <dl className="my-6 grid gap-4 rounded-2xl bg-mist p-5 sm:p-6">
      <div className="grid gap-2 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center sm:gap-8">
        <dt className="flex items-center gap-2.5 font-mono text-[14px] text-slate">
          <svg aria-hidden="true" className="size-[18px] shrink-0 text-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          Email
        </dt>
        <dd className="m-0">
          <a href={`mailto:${COMPANY_CONTACT.email}`}>{COMPANY_CONTACT.email}</a>
        </dd>
      </div>
      <div className="grid gap-2 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center sm:gap-8">
        <dt className="flex items-center gap-2.5 font-mono text-[14px] text-slate">
          <svg aria-hidden="true" className="size-[18px] shrink-0 text-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 11.19 18a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.09 3.18 2 2 0 0 1 4.08 1h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.05 8.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92Z" />
          </svg>
          Phone
        </dt>
        <dd className="m-0">
          <a href={COMPANY_CONTACT.phoneHref}>{COMPANY_CONTACT.phoneLabel}</a>
        </dd>
      </div>
      <div className="grid gap-2 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center sm:gap-8">
        <dt className="flex items-center gap-2.5 font-mono text-[14px] text-slate">
          <svg aria-hidden="true" className="size-[18px] shrink-0 text-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          Registered address
        </dt>
        <dd className="m-0">{COMPANY_CONTACT.address}</dd>
      </div>
    </dl>
  );
}

export default function CookiePolicyPage() {
  return (
    <Page>
      <article className={plainPage}>
        <h1>{COOKIE_POLICY.title}</h1>
        <p className="mb-8 flex items-center gap-2 text-[15px] text-slate">
          <svg aria-hidden="true" className="size-4 text-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          Last updated {COOKIE_POLICY.lastUpdated}
        </p>
        <div className="max-w-[72ch]">
          {COOKIE_POLICY.sections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 border-t border-line py-8 first:border-0 first:pt-0">
              <h2 className="mt-0! mb-4 flex items-baseline gap-3">
                {/*<span className="font-mono text-[14px] font-normal text-green">{String(index + 1).padStart(2, '0')}</span>*/}
                <span className="font-mono text-[23px] font-normal text-green">{String(index + 1).padStart(2, '0')}</span>
                {section.title}
              </h2>
              {section.blocks.map((block, blockIndex) => (
                <PolicyBlock key={blockIndex} block={block} />
              ))}
              {section.contact && <ContactDetails />}
              {section.after?.map((block, blockIndex) => (
                <PolicyBlock key={`after-${blockIndex}`} block={block} />
              ))}
            </section>
          ))}
        </div>
      </article>
    </Page>
  );
}
