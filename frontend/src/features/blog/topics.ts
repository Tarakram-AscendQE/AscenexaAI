/**
 * The topics and article types offered in the studio. Edit freely: the API stores whatever text is
 * chosen, and the public blog builds its topic filter from the articles that exist.
 */
export const TOPICS = [
  'AI products',
  'Agentic workflows',
  'AI-DLC',
  'Enterprise integration',
  'AI assurance',
  'Decision Grade',
  'Engineering practice',
  'Company news',
] as const;

export const TYPES = ['Field note', 'Technical guide', 'Architecture deep dive', 'Case study', 'Executive brief', 'Product update'] as const;
