import type { ReactNode } from 'react';
import { linkedinUrl } from '@/config/site';
import { Page } from '@/components/layout/Page';
import { plainPage } from '@/components/ui/classes';

function NumberedSection({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="mt-0! mb-4 flex items-baseline gap-3">
        {/*<span className="font-mono text-[14px] font-normal text-green">{number}</span>*/}
        <span className="font-mono text-[23px] font-normal text-green">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <Page>
      <div className={plainPage}>
        <h1>Privacy</h1>
        <p className="mb-3 flex items-center gap-2 text-[15px] text-slate">
          <svg aria-hidden="true" className="size-4 text-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span>Last updated: 30 November 2026</span>
        </p>
        <div className="max-w-[72ch]">
          <NumberedSection number="01" title="This website">
            <p>
              This website sets cookies, runs no analytics and loads no fonts, scripts or images from third parties. We do not track you across pages or across
              sites.
            </p>
            <p>
              Like any website, the company that hosts these pages may keep standard server logs, such as the address your request came from and the page
              requested.
            </p>
          </NumberedSection>
          <NumberedSection number="02" title="Decision Grade">
            <p>
              Decision Grade runs entirely in your browser. The bets you enter, the scores you give and any logo you add are stored in your browser's local
              storage on your device, so that they are still there when you come back. They are never sent to AscenexaAI or to anyone else. The page contains no
              code that transmits what you type, and the site's security policy blocks connections to any other website.
            </p>
            <p>
              To remove your bets, use Delete inside the tool or clear this site's data in your browser. If you use Back up or restore, the backup is a file or
              text that you hold.
            </p>
          </NumberedSection>
          <NumberedSection number="03" title="The blog">
            <p>
              Blog articles are loaded from this website's own server as you read them. Reading the blog needs no account and sets no cookies; the requests
              appear in the standard server logs described above.
            </p>
            <p>
              Our authors sign in to a separate studio to write articles. Their sign-in is kept in the browser tab until it is closed. There is no public
              sign-up, and visitors are never asked to sign in.
            </p>
          </NumberedSection>
          <NumberedSection number="04" title="The contact page">
            <p>
              The note builder on the contact page sends nothing. It writes a note in your browser for you to copy. If you then send us that note through
              LinkedIn or email, that service's own privacy terms apply to the message.
            </p>
          </NumberedSection>
          <NumberedSection number="05" title="Questions">
            <p>
              Contact{' '}
              <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                NAG Pusuluri on LinkedIn
              </a>
              .
            </p>
          </NumberedSection>
        </div>
      </div>
    </Page>
  );
}
