import { describe, expect, it } from 'vitest';
import { mailtoHref, noteText, topicFromQuery } from './note';

const blank = { name: '', context: null, topic: '', idea: '', success: '' };

describe('contact note', () => {
  it('writes a short default note', () => {
    expect(noteText(blank)).toBe('Hello NAG,\n\nI would like to talk about putting AI to work in our business.\n\nCould we find a time to talk?');
  });

  it('includes everything the visitor filled in, trimmed', () => {
    const t = noteText({ name: ' Asha, Example Co ', context: 'a startup', topic: 'qivvera', idea: ' Release checks ', success: 'Fewer rollbacks' });
    expect(t).toContain('I am Asha, Example Co. We are a startup.');
    expect(t).toContain('I would like to talk about Qivvera.');
    expect(t).toContain('The workflow or idea: Release checks');
    expect(t).toContain('What success would look like: Fewer rollbacks');
  });

  it('phrases the Decision Grade topic naturally', () => {
    expect(noteText({ ...blank, topic: 'decision-grade' })).toContain('I would like to talk about a bet I ran through Decision Grade.');
  });

  it('accepts only known topics from the address', () => {
    expect(topicFromQuery('qivvera')).toBe('qivvera');
    expect(topicFromQuery('not-a-topic')).toBe('');
    expect(topicFromQuery('<script>')).toBe('');
    expect(topicFromQuery(null)).toBe('');
  });

  it('encodes the email link', () => {
    expect(mailtoHref('hello@example.com', 'a & b\nc')).toBe('mailto:hello@example.com?subject=A%20conversation%20with%20AscenexaAI&body=a%20%26%20b%0Ac');
  });
});
