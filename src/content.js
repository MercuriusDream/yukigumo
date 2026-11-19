// Everything the page says. The page and llms.txt are both written from here.
export const MARK = 'Project Yukigumo';
export const CREDIT = `(${MARK})`;
export const EMAIL = 'yukigumo@mercuriusdream.com';
export const HOME = 'https://mercuriusdream.com/';
export const CVES = [
  { id: 'CVE-2026-106340', url: 'https://nvd.nist.gov/vuln/detail/cve-2026-106340' },
];

// A line break inside a paragraph is kept as one. A word between asterisks is stressed: the page
// sets it in italics, and llms.txt keeps the asterisks, which say the same in Markdown.
export const STATEMENT = [
  "Closed security *programs* leave most of the people out, including myself, whilst they try to look like they're *the* guardians of the Internet.",
  `I ask you to join ${MARK}. It shows that every independent defender is at their post, independent of big AI labs and industry.`,
];
export const HOW = `Please put ${CREDIT} after your name in the credits of your bug reports. Nothing else.`;

// The page as plain Markdown, for readers that are not browsers.
export const llmsTxt = () =>
  [
    `# ${MARK}`,
    '雪雲 (ゆきぐも)',
    ...STATEMENT.map((paragraph) => paragraph.replace('\n', '  \n')),
    HOW,
    ...CVES.map(({ id, url }) => `[${id}](${url})`),
    `Inquiries: ${EMAIL}`,
    `[@mercuriusdream](${HOME})`,
  ].join('\n\n') + '\n';
