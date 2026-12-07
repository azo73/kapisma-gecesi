// English public pages. Guides are general study tips; for exam dates and rules always check the official announcements.
import { TRANSLATIONS } from '../../src/i18n/translations.js';
import { privacySectionsFor } from '../../src/lib/privacy.js';
import { esc } from './template.mjs';
import { moreGuidesEn } from './guides-en-2.mjs';
import { guidesEn3 } from './guides-en-3.mjs';

const cta = (text) => `<aside class="cta"><p>${text}</p><a class="btn" href="/">Open CORE</a></aside>`;

const BASE_GUIDES = [
  {
    id: 'pomodoro-technique',
    pair: 'guide-pomodoro',
    title: 'The Pomodoro Technique: What It Is and How to Use It',
    description: 'What the Pomodoro technique is, how to apply it step by step, and which work and break lengths to try when studying for exams.',
    summary: 'Split work into short focus rounds: steps, choosing the length, and common mistakes.',
    body: `
<p class="lead">The Pomodoro technique splits your work into short, clearly bounded focus rounds. In its classic form you work for 25 minutes without interruption and then rest for 5. It is simple, which is why it is one of the best-known methods among students.</p>

<h2>What is the Pomodoro technique?</h2>
<p>Francesco Cirillo developed it in the late 1980s while he was a university student. The name comes from the tomato-shaped kitchen timer he used; "pomodoro" is Italian for tomato. The idea: divide your work into small units called rounds, deal with one task only during a round, and really rest when it ends.</p>

<!--CORE-AD-->

<h2>How to do it, step by step</h2>
<ol>
<li><strong>Pick one task.</strong> Instead of "study maths", write something with a clear end, like "Derivatives: solve 20 problems".</li>
<li><strong>Set a 25-minute timer.</strong> Put your phone out of sight and close unrelated tabs.</li>
<li><strong>Work on that task only until the timer ends.</strong> If another task or a question pops into your head, jot it on paper and carry on.</li>
<li><strong>Take a 5-minute break.</strong> Stand up, drink some water, look out of the window.</li>
<li><strong>After four rounds, take a longer break</strong> of 15 to 30 minutes.</li>
</ol>

<h2>Why it tends to work</h2>
<ul>
<li><strong>It makes starting easier.</strong> "I'll do one round" is far easier to begin than "I'll study for six hours".</li>
<li><strong>It gives you a finish line.</strong> When your attention wanders, "let me finish this round" is easier to follow.</li>
<li><strong>It makes progress countable.</strong> You can describe a day as "eight rounds".</li>
<li><strong>It makes rest legitimate.</strong> A planned break comes without guilt, and it stops you from postponing rest.</li>
</ul>

<h2>Which lengths to try</h2>
<p>There is no single right length. Treat this table as a starting point: try it for a week, and if you still feel productive at the end of a round, lengthen it; if you drift in the middle, shorten it.</p>
<table>
<thead><tr><th>Situation</th><th>Suggested rhythm</th></tr></thead>
<tbody>
<tr><td>Just starting, or struggling to concentrate</td><td>25 minutes of work, 5 minutes of rest</td></tr>
<tr><td>Learning new material and solving problems</td><td>40 or 50 minutes of work, 10 minutes of rest</td></tr>
<tr><td>Memorising and revising</td><td>Short 25-minute rounds</td></tr>
<tr><td>Practice exams</td><td>The real exam length, no breaks. Do not cut a practice exam into rounds</td></tr>
</tbody>
</table>

<h2>Common mistakes</h2>
<ul>
<li><strong>Checking your phone during breaks.</strong> Five minutes easily becomes twenty-five. Keep breaks phone-free.</li>
<li><strong>Abandoning a round halfway.</strong> If a round gets interrupted, do not count it; start it again.</li>
<li><strong>Skipping breaks.</strong> Doing it once when you are in flow is fine; as a habit, fatigue builds up.</li>
<li><strong>Starting without a clear task.</strong> Decide what you will do before the round starts, not in its first five minutes.</li>
</ul>

<!--CORE-AD-->

${cta('In CORE you can set the timer to any length and earn XP for completed focus sessions. The official rooms follow a 50-minute focus and 10-minute break rhythm every hour, so you can join and work in the same rhythm as others.')}
`
  },
  {
    id: 'how-to-focus-while-studying',
    pair: 'guide-focus',
    title: 'How to Focus While Studying: 8 Practical Tips',
    description: 'If your attention drifts while you study: eight practical tips on preparing your space, working on one task, lowering the barrier to starting and planning breaks.',
    summary: 'Eight practical tips: your space, one task, starting small and a break routine.',
    body: `
<p class="lead">Struggling to focus is usually not a willpower problem; it is a problem of environment and routine. These eight tips are small, practical changes that help you protect your attention while you study.</p>

<h2>1. Take your phone out of sight</h2>
<p>Even with the screen off, a phone on your desk can pull at your attention. During a study round keep it in another room or in your bag. If you worry about missed calls, use a mode that only lets important contacts through.</p>

<h2>2. Define one task</h2>
<p>"I'll study a bit" is vague, and vagueness makes it easy to drift. Write your task before you start: "Reading: 25 questions", "Physics: summary of Newton's laws". Work with a clear end is easier to do.</p>

<!--CORE-AD-->

<h2>3. Lower the barrier to starting</h2>
<p>The hardest part is starting. Tell yourself "just two minutes": open the book, read the first question. Once you have begun, carrying on is usually easier. Prepare your desk and first task the evening before.</p>

<h2>4. Keep a distraction notebook</h2>
<p>When "I should look that up" or "I need to message them" comes to mind, do not act on it. Write it on a piece of paper beside you. Once it is written down, your mind lets go of it, and you can look at the list after the round.</p>

<h2>5. Limit the time</h2>
<p>Unlimited time spreads attention thin, while a limit gathers it. Rounds of 25 to 50 minutes with short breaks are a simple and popular way to refresh your focus. See the <a href="/en/guides/pomodoro-technique/">Pomodoro guide</a> for details.</p>

<h2>6. Choose background sound on purpose</h2>
<p>Music with lyrics disrupts reading and writing for many people. Silence, calm instrumental music or a steady sound such as rain often works better. It differs from person to person, so try a few options for a week and watch your own results.</p>

<h2>7. Look after your body</h2>
<p>Sleep, water and movement are the foundation of focus. After a sleepless night even the best method will not help much. Make it a habit to stand up and move a little between rounds.</p>

<h2>8. Study together if you struggle alone</h2>
<p>Working at the same time as others can make you feel more accountable. Studying at the same hours as a friend, or in an online study room, can reduce the urge to "just check my phone".</p>

<h2>When your mind wanders anyway</h2>
<p>However well you prepare, your attention will drift now and then. That is normal; what matters is how quickly you come back.</p>
<ul>
<li><strong>Notice it, without scolding yourself.</strong> Getting angry at yourself costs energy. The moment you notice is the moment you are back.</li>
<li><strong>Shrink the task.</strong> If the work feels too big, restart with something small, like "three questions".</li>
<li><strong>Stand up and drink some water.</strong> A two-minute pause is often better than half an hour of stubbornness.</li>
<li><strong>Start a fresh round.</strong> If you lost the round, do not try to make up for it; set the timer again.</li>
</ul>

<!--CORE-AD-->

${cta('In CORE you can start a focus session with the timer, pick a focus sound, and study at the same time as others in rooms.')}
`
  }
];
const GUIDES = [...BASE_GUIDES, ...moreGuidesEn(cta), ...guidesEn3(cta)];

export function enPages(ctx) {
  const pages = [];

  pages.push({
    id: 'guides-index', pair: 'guides-index', lang: 'en', kind: 'index', path: '/en/guides/', navKey: '/en/guides/', ads: false,
    title: 'Study Guides: Focus, Planning and Review | CORE', h1: 'Study guides',
    description: 'Simple guides for exam preparation and university study: Pomodoro, focus, spaced repetition, note-taking, procrastination and sleep.',
    body: `<p class="lead">Easy-to-apply guides for studying, each explaining one topic in plain language.</p>
<div class="cards">${GUIDES.map((g) => `<a class="card" href="/en/guides/${g.id}/"><strong>${esc(g.title)}</strong><span>${esc(g.summary)}</span></a>`).join('')}</div>
<p>The tips in these guides are general information and may not suit everyone. For exam dates and rules, follow the official announcements.</p>`
  });

  for (const g of GUIDES) {
    pages.push({
      id: g.id, pair: g.pair, lang: 'en', kind: 'guide', path: `/en/guides/${g.id}/`, navKey: '/en/guides/', ads: true,
      title: `${g.title} | CORE`, h1: g.title, description: g.description, summary: g.summary,
      body: `<p class="meta">Updated: December 2, 2026</p>${g.body}`
    });
  }

  pages.push({
    id: 'about', pair: 'about', lang: 'en', kind: 'info', path: '/en/about/', navKey: '/en/about/', ads: false,
    title: 'About | CORE', h1: 'About CORE',
    description: 'CORE is a free focus app for students: timer, XP, collection, focus rooms and a leaderboard.',
    body: `<p class="lead">CORE is a free focus app built for students. Work with a timer or a stopwatch, earn XP as you complete sessions, and grow a forest or a galaxy.</p>
<h2>What is inside?</h2>
<ul>
<li>Timer and stopwatch, break routine, daily goal and exam countdown</li>
<li>XP, levels, leagues, streaks and achievements</li>
<li>Forest or galaxy collection and an aura store</li>
<li>Shared focus in rooms with friends or in public rooms, plus official rooms for global focus, deep work, language learning and health sciences, and for Turkish university entrance exam tracks</li>
<li>A leaderboard</li>
<li>Focus sounds such as pink noise, rain and drone</li>
<li>Your own subject tags, focus reminders and invite links for rooms</li>
<li>Interface in Turkish, English, German, Kurdish (Kurmancî), Chinese and Russian; installable on your home screen and works offline</li>
</ul>
<h2>Who is it for?</h2>
<p>Students preparing for exams and anyone who wants a steady study habit. You can use CORE without an account; your progress is then stored only on this device.</p>
<h2>Automated members in rooms</h2>
<p>To keep official rooms from looking empty, they include automated study buddies marked with a "CORE" badge. They are not real users, and their profile cards say "automated account". The group XP bonus counts real members only.</p>
${ctx.adsenseClient ? `<h2>Ads</h2>\n<p>CORE is free, and its development is supported by ads. Ads appear on guide pages and on some calm screens of the app; there are none on the focus timer or in rooms. See the <a href="/en/privacy/">Privacy Notice</a> for details.</p>` : ''}
<h2>Your data</h2>
<p>The <a href="/en/privacy/">Privacy Notice</a> explains what we store and who can see it.</p>
<h2>Get in touch</h2>
<p>For suggestions, bug reports or questions, see the <a href="/en/contact/">Contact</a> page.</p>`
  });

  const sections = privacySectionsFor('en', { adsense: Boolean(ctx.adsenseClient), push: Boolean(ctx.push) });
  const contactLine = ctx.contact
    ? `<p>${esc(TRANSLATIONS.en.privacyContact.split('{email}')[0])}<a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a></p>`
    : '';
  pages.push({
    id: 'privacy', pair: 'privacy', lang: 'en', kind: 'legal', path: '/en/privacy/', navKey: '/en/privacy/', ads: false,
    title: 'Privacy Notice | CORE', h1: 'Privacy Notice',
    description: 'What data CORE stores, who can see it, third parties and how to ask for deletion.',
    body: `<p class="meta">${esc(TRANSLATIONS.en.privacyUpdated)}</p>
${sections.map((s) => `<h2>${esc(s.h)}</h2>\n${s.items.map((p) => `<p>${esc(p)}</p>`).join('\n')}`).join('\n')}
${contactLine}`
  });

  pages.push({
    id: 'contact', pair: 'contact', lang: 'en', kind: 'info', path: '/en/contact/', navKey: '/en/contact/', ads: false,
    title: 'Contact | CORE', h1: 'Contact',
    description: 'How to reach CORE with suggestions, bug reports, support and data deletion requests.',
    body: `<p class="lead">Write to us for suggestions, bug reports, support and data deletion requests.</p>
${ctx.contact ? `<p><strong>Email:</strong> <a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a></p>` : '<p>No contact address is set at the moment.</p>'}
<h2>When you write</h2>
<ul>
<li><strong>Bug reports:</strong> tell us what you tried, what happened, and which device and browser you use; add a screenshot if you can.</li>
<li><strong>Data correction and deletion:</strong> include the username you use in your account. Send your deletion request to this address.</li>
<li><strong>Ad complaints:</strong> tell us where you saw the ad and what it was.</li>
</ul>
<p>We try to reply as soon as we can.</p>`
  });

  return pages;
}
