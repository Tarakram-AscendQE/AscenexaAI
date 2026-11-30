import { linkedinUrl } from '@/config/site';
import { Page } from '@/components/layout/Page';
import { plainPage } from '@/components/ui/classes';

export default function PrivacyPage() {
  return (
    <Page>
      <div className={plainPage}>
        <h1>Privacy</h1>
        <p className="leading-[1.55] text-slate">Short, because there is little to tell. Last updated 30 November 2026.</p>
        <h2>This website</h2>
        <p>
          This website sets no cookies, runs no analytics and loads no fonts, scripts or images from third parties. We do not track you across pages or across
          sites.
        </p>
        <p>
          Like any website, the company that hosts these pages may keep standard server logs, such as the address your request came from and the page requested.
        </p>
        <h2>Decision Grade</h2>
        <p>
          Decision Grade runs entirely in your browser. The bets you enter, the scores you give and any logo you add are stored in your browser’s local storage
          on your device, so that they are still there when you come back. They are never sent to AscenexaAI or to anyone else. The page contains no code that
          transmits what you type, and the site’s security policy blocks connections to any other website.
        </p>
        <p>
          To remove your bets, use Delete inside the tool or clear this site’s data in your browser. If you use Back up or restore, the backup is a file or text
          that you hold.
        </p>
        <h2>The blog</h2>
        <p>
          Blog articles are loaded from this website’s own server as you read them. Reading the blog needs no account and sets no cookies; the requests appear
          in the standard server logs described above.
        </p>
        <p>
          Our authors sign in to a separate studio to write articles. Their sign-in is kept in the browser tab until it is closed. There is no public sign-up,
          and visitors are never asked to sign in.
        </p>
        <h2>The contact page</h2>
        <p>
          The note builder on the contact page sends nothing. It writes a note in your browser for you to copy. If you then send us that note through LinkedIn
          or email, that service’s own privacy terms apply to the message.
        </p>
        <h2>Questions</h2>
        <p>
          Contact{' '}
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
            NAG Pusuluri on LinkedIn
          </a>
          .
        </p>
      </div>
    </Page>
  );
}
