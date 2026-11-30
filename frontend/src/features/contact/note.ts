/** Topics a visitor can raise. The value is also accepted as ?topic= on /contact. */
export const TOPICS: readonly (readonly [value: string, label: string])[] = [
  ['', 'Not sure yet'],
  ['pursuit-desk', 'Pursuit Desk'],
  ['agentic-b2b-commerce', 'Agentic B2B Commerce'],
  ['contract-revenue-intelligence', 'Contract & Revenue Intelligence'],
  ['delivery-scope-margin', 'Delivery Scope & Margin'],
  ['ai-economics', 'AI Economics & Outcomes'],
  ['production-investigation', 'Production Investigation'],
  ['qivvera', 'Qivvera'],
  ['agent-reliability', 'Agent & Tool Reliability'],
  ['ai-test-engineering', 'AI Test Engineering'],
  ['accessibility-operations', 'Accessibility Operations'],
  ['harness', 'Custom AI-DLC harness engineering'],
  ['skills', 'AI-DLC skill programs'],
  ['product', 'AI product development'],
  ['agentic', 'Agentic workflow engineering'],
  ['integration', 'Enterprise integration & modernisation'],
  ['assurance', 'AI assurance & quality engineering'],
  ['decision-grade', 'A bet I ran through Decision Grade'],
];

/** [what the visitor is, button label]. An empty value means "Something else". */
export const CONTEXTS: readonly (readonly [value: string, label: string])[] = [
  ['a GCC in India', 'A GCC in India'],
  ['a startup', 'A startup'],
  ['an enterprise IT team', 'An enterprise IT team'],
  ['', 'Something else'],
];

/** A ?topic= value is accepted only if it names a known topic. */
export function topicFromQuery(q: string | null): string {
  if (!q || !/^[a-z0-9-]{1,40}$/.test(q)) return '';
  return TOPICS.some(([v]) => v === q) ? q : '';
}

export interface NoteInput {
  name: string;
  context: string | null;
  topic: string;
  idea: string;
  success: string;
}

/** The note the visitor copies and sends. Built in the browser; nothing is transmitted. */
export function noteText(n: NoteInput): string {
  const label = TOPICS.find(([v]) => v === n.topic)?.[1] ?? '';
  const L = ['Hello NAG,', ''];
  const intro: string[] = [];
  if (n.name.trim()) intro.push('I am ' + n.name.trim() + '.');
  if (n.context) intro.push('We are ' + n.context + '.');
  if (intro.length) L.push(intro.join(' '));
  L.push(
    n.topic
      ? 'I would like to talk about ' + (n.topic === 'decision-grade' ? 'a bet I ran through Decision Grade' : label) + '.'
      : 'I would like to talk about putting AI to work in our business.',
  );
  if (n.idea.trim()) L.push('', 'The workflow or idea: ' + n.idea.trim());
  if (n.success.trim()) L.push('', 'What success would look like: ' + n.success.trim());
  L.push('', 'Could we find a time to talk?');
  return L.join('\n');
}

export function mailtoHref(email: string, body: string): string {
  return 'mailto:' + email + '?subject=' + encodeURIComponent('A conversation with AscenexaAI') + '&body=' + encodeURIComponent(body);
}
