// Public copy shared by the page and its plain Markdown version.
export const MARK = 'Project Yukigumo';
export const CREDIT = `(${MARK})`;
export const EMAIL = 'yukigumo@mercuriusdream.com';
export const HOME = 'https://mercuriusdream.com/';
export const AUTHOR = 'Wooseok Sung';
export const EXAMPLE = `${AUTHOR} ${CREDIT}`;
export const RECORDS = [
  {
    id: 'CVE-2026-106340',
    url: 'https://nvd.nist.gov/vuln/detail/cve-2026-106340',
    note: 'In October 2026, Google credited me by name in the Chrome release notes and listed a $2,000 reward.',
  },
  {
    id: 'Chromium issue 576590782',
    url: 'https://issues.chromium.org/issues/576590782',
    note: 'In November 2026, the Chrome Vulnerability Rewards Program awarded me $10,000 for a separate report.',
  },
];
export const RELEASE = {
  label: 'Chrome release notes, October 6, 2026',
  url: 'https://chromereleases.googleblog.com/2026/10/stable-channel-update-for-desktop_086471744.html',
  credit: `Reported by ${AUTHOR} on 2026-04-17`,
};

// A line break inside a paragraph is kept as one. A word between asterisks is stressed: the page
// sets it in italics, and llms.txt keeps the asterisks, which say the same in Markdown.
export const STATEMENT = [
  "Closed security *programs* leave most of the people out, including myself, whilst they try to look like they're *the* guardians of the Internet.",
  `I ask you to join ${MARK}. It shows that every independent defender is at their post, independent of big AI labs and industry.`,
];
export const HOW = `Please put ${CREDIT} after your name in the credits of your bug reports. Nothing else.`;
export const SUMMARY = 'A shared credit for independent security researchers.';
export const RECORDS_TITLE = 'Public records';
export const ABOUT = {
  title: 'Why two words?',
  introduction: `I’m ${AUTHOR}, an independent security researcher in Seoul. Here’s how Google credited one of my reports in the Chrome release notes for October 2026.`,
  paragraphs: [
    'You can tell who sent the report and on what day. Can you tell I worked independently? How would you find the other people who did the same?',
    `When several people at the same lab get credit, the lab’s name makes it easy to spot their work across different projects. Those of us working on our own can give each other that same visibility. That’s why I’m asking you to put *${MARK}* after your name.`,
    'I’d like a researcher working alone to come across a name they’ve never seen before, recognise the words beside it and think, “Oh, you too.”',
  ],
};
export const JOIN = {
  title: 'What to put after your name',
  paragraphs: [
    `Keep the name or handle you usually publish under. Add a space and ${CREDIT}, including the parentheses. When a maintainer asks how you’d like to be credited, give them that line.`,
    'Your name comes first because the work is yours. You can use the credit once or keep using it. There’s no sign-up, and you don’t need to send me your report.',
  ],
  label: 'Try your name or handle',
  example: 'Example',
  note: 'Your name stays in this browser. Enter it above, then press the line below to copy your credit.',
};
export const WORK = {
  title: 'What the records show',
  intro: 'These are two examples of my own research. You can read the original public records below.',
  closing: 'For Yukigumo, I care about how many different people choose to use the credit. One person could write a hundred reports. I’d be happier to see a hundred names, each with a single report.',
};
export const QUESTIONS = {
  title: 'Questions about joining',
  items: [
    {
      question: 'What does Yukigumo mean?',
      answer: '雪雲 is Japanese for “snow cloud”. The smaller letters above it, ゆきぐも, tell you how to read it. In a credit, use the English spelling so people can find the same phrase across projects.',
    },
    {
      question: 'Do I need an invitation or a CVE?',
      answer: 'No. A thank-you in a changelog counts just as much here as a line in a browser release. If you did the work independently and the project offers a public credit, you’re welcome to use the name.',
    },
    {
      question: 'Can I use a pseudonym?',
      answer: 'Yes. A handle is enough. If you’d rather stay anonymous, keep your name private. You can always use the shared credit another time.',
    },
    {
      question: 'What if we worked together?',
      answer: `Each person chooses their own credit. Put ${CREDIT} beside your name and leave your collaborators’ names exactly as they asked for them to appear.`,
    },
    {
      question: 'Does this make me part of a team?',
      answer: `It’s a way to recognise each other. You choose what you work on and speak for yourself. Using the credit doesn’t mean that I or anyone else in ${MARK} worked on your report.`,
    },
    {
      question: 'I maintain a project. How can I help?',
      answer: 'Ask each contributor how they’d like to appear in your release notes. If they include the parentheses, keep those words with their name. That little bit of extra text is what makes the credit searchable.',
    },
  ],
};
export const CONTACT = 'Seen the credit somewhere? I’d love to hear where. A link to a public acknowledgement is enough.';
export const SECTIONS = { about: ABOUT, credit: JOIN, records: WORK, questions: QUESTIONS };

// The page as plain Markdown, for readers that are not browsers.
export const llmsTxt = () =>
  [
    `# ${MARK}`,
    '雪雲 (ゆきぐも)',
    SUMMARY,
    ...STATEMENT.map((paragraph) => paragraph.replaceAll('\n', '  \n')),
    HOW,
    `## ${ABOUT.title}`,
    ABOUT.introduction,
    `> ${RELEASE.credit}\n>\n> [${RELEASE.label}](${RELEASE.url})`,
    ...ABOUT.paragraphs,
    `## ${JOIN.title}`,
    JOIN.paragraphs[0],
    `${JOIN.example}: ${EXAMPLE}`,
    JOIN.paragraphs[1],
    `## ${WORK.title}`,
    WORK.intro,
    ...RECORDS.map(({ id, url, note }) => `[${id}](${url}) — ${note}`),
    WORK.closing,
    `## ${QUESTIONS.title}`,
    ...QUESTIONS.items.flatMap(({ question, answer }) => [`### ${question}`, answer]),
    '## Inquiries',
    CONTACT,
    `Inquiries: ${EMAIL}`,
    `[@mercuriusdream](${HOME})`,
  ].join('\n\n') + '\n';
