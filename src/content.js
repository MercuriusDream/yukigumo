// Everything the page says. The page and llms.txt are both written from here.
export const MARK = 'Project Yukigumo';
export const CREDIT = `(${MARK})`;
export const EMAIL = 'yukigumo@mercuriusdream.com';
export const HOME = 'https://mercuriusdream.com/';

// A line break inside a paragraph is kept as one.
export const STATEMENT = [
  'Closed security is bad. In Daybreak and Glasswing, a big AI lab decides who gets to defend.',
  `I am independent, and I have earned over 10 million KRW in bounties.\nI ask you to join ${MARK}. It shows that every independent defender is at their post, independent of big AI labs and industry.`,
];
export const HOW = `Please put ${CREDIT} after your name in the credits of your bug reports. Nothing else.`;

// The page as plain Markdown, for readers that are not browsers.
export const llmsTxt = () =>
  [
    `# ${MARK}`,
    '雪雲 (ゆきぐも)',
    ...STATEMENT.map((paragraph) => paragraph.replace('\n', '  \n')),
    HOW,
    `Inquiries: ${EMAIL}`,
    `[@mercuriusdream](${HOME})`,
  ].join('\n\n') + '\n';
