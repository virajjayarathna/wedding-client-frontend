// Tiny in-process stand-in for wedding-backend's public invite endpoints, so
// the real Next.js server (proxy.ts, route handlers, SSR) runs end to end in
// Playwright without Postgres/S3. Port 4100, prefix /v1 — matches
// playwright.config.ts's API_BASE_URL.
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

const PORT = Number(process.env.MOCK_BACKEND_PORT ?? 4100);
const ORIGIN = `http://localhost:${PORT}`;

export const TOKENS = {
  valid: 'valid-token-0001',
  family: 'family-token-0002',
  closed: 'closed-token-0003',
  expired: 'expired-token-0004',
  xss: 'xss-token-0005',
  midnight: 'midnight-token-0007',
  garden: 'garden-token-0008',
  gardenHome: 'garden-home-token-0009',
  adminPicked: 'admin-picked-token-0010',
  heirloom: 'heirloom-token-0011',
  pavilion: 'pavilion-token-0012',
  crimson: 'crimson-token-0013',
  lantern: 'lantern-token-0014',
  lanternMidnight: 'lantern-midnight-token-0015',
  lanternBare: 'lantern-bare-token-0016',
  snowglobe: 'snowglobe-token-0017',
  snowglobeMidnight: 'snowglobe-midnight-token-0018',
  snowglobeBare: 'snowglobe-bare-token-0019',
  enchanted: 'enchanted-token-0020',
  enchantedMidnight: 'enchanted-midnight-token-0021',
  enchantedBare: 'enchanted-bare-token-0022',
  silk: 'silk-token-0023',
  silkMidnight: 'silk-midnight-token-0024',
  silkBare: 'silk-bare-token-0025',
} as const;

const PHOTO = (label: string, hue: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},35%,62%)"/><stop offset="1" stop-color="hsl(${hue + 30},30%,30%)"/></linearGradient></defs><rect width="1200" height="1500" fill="url(#g)"/><text x="600" y="760" font-family="serif" font-size="72" fill="rgba(255,255,255,.6)" text-anchor="middle">${label}</text></svg>`;

const inFuture = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

function wedding(overrides: Record<string, unknown> = {}) {
  return {
    brideName: 'Ruwanthi',
    groomName: 'Kasun',
    ceremonyType: 'WEDDING',
    weddingDate: inFuture(60),
    weddingSlug: 'ruwanthi-kasun',
    loveStory: 'We met at university in Kandy and have been inseparable ever since.',
    coverPhotoUrl: `${ORIGIN}/v1/media/cover.svg`,
    heroPhotoUrl: `${ORIGIN}/v1/media/hero.svg`,
    sharePreviewUrl: null,
    galleryUrls: [1, 2, 3, 4, 5, 6].map((n) => `${ORIGIN}/v1/media/gallery-${n}.svg`),
    venueName: 'Cinnamon Grand Colombo',
    venueAddress: '77 Galle Road\nColombo 03',
    venueMapsUrl: 'https://maps.app.goo.gl/example',
    rsvpDeadline: inFuture(30),
    brideFatherName: 'Mr. Sunil Fernando',
    groomFatherName: 'Mr. Nimal Perera',
    timeline: [
      { time: '9:30 AM', title: 'Guests arrive', description: 'Welcome drinks in the lobby' },
      { time: '10:15 AM', title: 'Poruwa ceremony' },
      { time: '12:30 PM', title: 'Lunch & celebrations' },
    ],
    musicUrl: null,
    musicType: null,
    themePreset: 'classic-gold',
    primaryColor: null,
    accentColor: null,
    bgColor: null,
    surfaceColor: null,
    cardColor: null,
    textColor: null,
    mutedColor: null,
    fontFamily: null,
    bodyFont: null,
    pdfLogoUrl: null,
    pdfFont: null,
    ...overrides,
  };
}

function guest(overrides: Record<string, unknown> = {}) {
  return {
    id: 'guest-1',
    title: 'MR_AND_MRS',
    isFamily: false,
    firstName: 'Nuwan',
    lastName: 'Silva',
    maxAttendants: 3,
    rsvpStatus: 'PENDING',
    attendingCount: null,
    dietaryNotes: null,
    rsvpSubmittedAt: null,
    firstRsvpContact: { id: 'c1', name: 'Sunil Fernando', phone: '077 123 4567' },
    secondRsvpContact: { id: 'c2', name: 'Nimal Perera', phone: '+94 71 765 4321' },
    ...overrides,
  };
}

const INVITES: Record<string, unknown> = {
  [TOKENS.valid]: { guest: guest(), wedding: wedding() },
  [TOKENS.family]: {
    guest: guest({ title: 'FAMILY', isFamily: true, rsvpStatus: 'ATTENDING', attendingCount: 2, tableName: 'Table 7' }),
    wedding: wedding({ ceremonyType: 'HOME_COMING', themePreset: 'emerald' }),
  },
  [TOKENS.midnight]: {
    guest: guest({ id: 'guest-midnight' }),
    wedding: wedding({ themePreset: 'midnight', musicType: 'SPOTIFY', musicUrl: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC' }),
  },
  // Welcome template 2 ("garden"), enabled by slug via WELCOME_TEMPLATES in
  // playwright.config.ts. The homecoming one also carries long non-Latin names.
  [TOKENS.garden]: {
    guest: guest({ id: 'guest-garden' }),
    wedding: wedding({ brideName: 'Amaya', groomName: 'Kavin', weddingSlug: 'amaya-kavin', themePreset: 'sage' }),
  },
  [TOKENS.gardenHome]: {
    guest: guest({ id: 'guest-garden-home' }),
    wedding: wedding({
      ceremonyType: 'HOME_COMING',
      brideName: 'තිළිණි නිසංසලා වික්‍රමසිංහ',
      groomName: 'Kavindu Lakshan Senanayake Abeywardena',
      weddingSlug: 'amaya-kavin-homecoming',
      themePreset: 'blush-rose',
    }),
  },
  // Garden chosen in the admin Style tab (welcomeTemplate), not via the env map.
  [TOKENS.adminPicked]: {
    guest: guest({ id: 'guest-admin-picked' }),
    wedding: wedding({ weddingSlug: 'admin-picked', welcomeTemplate: 'garden' }),
  },
  // Template 3 ("heirloom"), picked in the admin: its own invitation body.
  [TOKENS.heirloom]: {
    guest: guest({ id: 'guest-heirloom' }),
    wedding: wedding({
      brideName: 'Sanduni',
      groomName: 'Ravindu',
      weddingSlug: 'sanduni-ravindu',
      welcomeTemplate: 'heirloom',
      dressCode: 'Traditional or formal attire',
      dressCodeNote: 'We would love to see you in ivory, pearl, champagne or soft gold.',
      dressCodeColors: ['#F7F3EA', '#E9E4D8', '#DCDAD3', '#D4C29A', '#A88B45'],
      loveStory:
        'We met on a rainy afternoon in Kandy, both sheltering under the same bookshop awning.\n\nA borrowed umbrella became coffee, coffee became long walks around the lake, and long walks became the realisation that this was it.\n\nFive years later, in the tea hills of Nuwara Eliya, he asked — and she said yes before he finished the question.',
      timeline: [
        { time: '9:15 AM', title: 'Poruwa ceremony', description: 'The auspicious Poruwa ceremony with the Jayamangala Gatha' },
        { time: '12:30 PM', title: 'Reception', description: 'Lunch, the dancing troupe and celebrations to follow' },
      ],
    }),
  },
  // Template 4 ("pavilion"), picked in the admin: its own invitation body.
  [TOKENS.pavilion]: {
    guest: guest({ id: 'guest-pavilion' }),
    wedding: wedding({
      brideName: 'Sanduni',
      groomName: 'Ravindu',
      weddingSlug: 'sanduni-ravindu-pavilion',
      welcomeTemplate: 'pavilion',
      dressCode: 'Traditional or formal attire',
      dressCodeNote: 'We would love to see you in ivory, pearl, champagne or soft gold.',
      dressCodeColors: ['#F7F3EA', '#E9E4D8', '#DCDAD3', '#D4C29A', '#A88B45'],
      loveStory:
        'We met on a rainy afternoon in Kandy, both sheltering under the same bookshop awning.\n\nA borrowed umbrella became coffee, coffee became long walks around the lake, and long walks became the realisation that this was it.\n\nFive years later, in the tea hills of Nuwara Eliya, he asked — and she said yes before he finished the question.',
      timeline: [
        { time: '9:15 AM', title: 'Poruwa ceremony', description: 'The auspicious Poruwa ceremony with the Jayamangala Gatha' },
        { time: '12:30 PM', title: 'Reception', description: 'Lunch, the dancing troupe and celebrations to follow' },
      ],
    }),
  },
  // Template 5 ("crimson"), picked in the admin: its own invitation body.
  [TOKENS.crimson]: {
    guest: guest({ id: 'guest-crimson' }),
    wedding: wedding({
      brideName: 'Dinithi',
      groomName: 'Sahan',
      ceremonyType: 'HOME_COMING',
      weddingSlug: 'dinithi-sahan-crimson',
      welcomeTemplate: 'crimson',
      dressCode: 'Evening formal',
      dressCodeNote: 'We would love to see you in red, blush, champagne or ivory.',
      dressCodeColors: ['#8E1B2E', '#C9707C', '#F7F3EA', '#D4C29A', '#A88B45'],
      loveStory:
        'Two friends of friends at a birthday dinner in Colombo, and a conversation that never really ended.\n\nA borrowed umbrella became coffee, coffee became long walks, and long walks became the realisation that this was it.\n\nHe asked on a quiet terrace by the sea — and she said yes before he finished.',
      timeline: [
        { time: '7:00 PM', title: 'Homecoming reception', description: 'The couple’s arrival, welcome drinks and toasts' },
        { time: '8:30 PM', title: 'Dinner & dancing', description: 'Dinner, the first dance and a night of celebration' },
      ],
    }),
  },
  // Template 6 ("lantern"), picked in the admin: its own invitation body.
  [TOKENS.lantern]: {
    guest: guest({ id: 'guest-lantern' }),
    wedding: wedding({
      brideName: 'Senuri',
      groomName: 'Ashan',
      weddingSlug: 'senuri-ashan',
      welcomeTemplate: 'lantern',
      dressCode: 'Garden formal',
      dressCodeNote: 'We would love to see you in ivory, blush, lavender or navy.',
      dressCodeColors: ['#F7F3EA', '#E8C4C4', '#B9A9CF', '#2A2E45'],
      loveStory:
        'We met on a rainy afternoon in Kandy, both sheltering under the same bookshop awning.\n\nA borrowed umbrella became coffee, coffee became long walks around the lake, and long walks became the realisation that this was it.\n\nFive years later, beside the same lake, he asked. She said yes before he finished the question.',
      timeline: [
        { time: '4:30 PM', title: 'Guests arrive', description: 'Welcome drinks by the water' },
        { time: '5:15 PM', title: 'Ceremony', description: 'Vows under the arch as the sun goes down' },
        { time: '7:00 PM', title: 'Dinner & dancing' },
      ],
    }),
  },
  // Same template on the dark preset, with long non-Latin names.
  [TOKENS.lanternMidnight]: {
    guest: guest({ id: 'guest-lantern-midnight', firstName: 'Kavindu Lakshan Senanayake', lastName: 'Abeywardena' }),
    wedding: wedding({
      brideName: 'තිළිණි නිසංසලා වික්‍රමසිංහ',
      groomName: 'Kavindu Lakshan Senanayake Abeywardena',
      ceremonyType: 'HOME_COMING',
      weddingSlug: 'lantern-midnight',
      themePreset: 'midnight',
      welcomeTemplate: 'lantern',
    }),
  },
  // Same template with every optional field empty.
  [TOKENS.lanternBare]: {
    guest: guest({ id: 'guest-lantern-bare', maxAttendants: 1, firstRsvpContact: null, secondRsvpContact: null }),
    wedding: wedding({
      weddingSlug: 'lantern-bare',
      welcomeTemplate: 'lantern',
      themePreset: 'emerald',
      loveStory: null,
      coverPhotoUrl: null,
      heroPhotoUrl: null,
      galleryUrls: [],
      venueName: null,
      venueAddress: null,
      venueMapsUrl: null,
      brideFatherName: null,
      groomFatherName: null,
      timeline: [],
    }),
  },
  // Template 7 ("snowglobe"), picked in the admin: its own invitation body.
  [TOKENS.snowglobe]: {
    guest: guest({ id: 'guest-snowglobe' }),
    wedding: wedding({
      brideName: 'Nethmi',
      groomName: 'Yasas',
      weddingSlug: 'nethmi-yasas',
      welcomeTemplate: 'snowglobe',
      venueName: 'Pine Lodge',
      venueAddress: 'Grand Hotel Road\nNuwara Eliya',
      dressCode: 'Winter formal',
      dressCodeNote: 'We would love to see you in navy, silver, ivory or deep red. Bring a shawl: the hills are cold after dark.',
      dressCodeColors: ['#1F2A4D', '#C3CAD6', '#F7F3EA', '#8E1B2E'],
      loveStory:
        'We met on a rainy afternoon in Kandy, both sheltering under the same bookshop awning.\n\nA borrowed umbrella became coffee, coffee became long walks around the lake, and long walks became the realisation that this was it.\n\nFive years later, on the coldest night Nuwara Eliya had seen in years, we promised each other forever.',
      timeline: [
        { time: '4:30 PM', title: 'Guests arrive', description: 'Hot chocolate by the fire' },
        { time: '5:15 PM', title: 'Ceremony', description: 'Vows in the chapel as the lanterns are lit' },
        { time: '7:00 PM', title: 'Dinner & dancing' },
      ],
    }),
  },
  // Same template on the dark preset, with long non-Latin names.
  [TOKENS.snowglobeMidnight]: {
    guest: guest({ id: 'guest-snowglobe-midnight', firstName: 'Kavindu Lakshan Senanayake', lastName: 'Abeywardena' }),
    wedding: wedding({
      brideName: 'තිළිණි නිසංසලා වික්‍රමසිංහ',
      groomName: 'Kavindu Lakshan Senanayake Abeywardena',
      ceremonyType: 'HOME_COMING',
      weddingSlug: 'snowglobe-midnight',
      themePreset: 'midnight',
      welcomeTemplate: 'snowglobe',
    }),
  },
  // Same template with every optional field empty.
  [TOKENS.snowglobeBare]: {
    guest: guest({ id: 'guest-snowglobe-bare', maxAttendants: 1, firstRsvpContact: null, secondRsvpContact: null }),
    wedding: wedding({
      weddingSlug: 'snowglobe-bare',
      welcomeTemplate: 'snowglobe',
      themePreset: 'emerald',
      loveStory: null,
      coverPhotoUrl: null,
      heroPhotoUrl: null,
      galleryUrls: [],
      venueName: null,
      venueAddress: null,
      venueMapsUrl: null,
      brideFatherName: null,
      groomFatherName: null,
      timeline: [],
    }),
  },
  // Template 8 ("enchanted"), picked in the admin: its own invitation body.
  [TOKENS.enchanted]: {
    guest: guest({ id: 'guest-enchanted' }),
    wedding: wedding({
      brideName: 'Amaya',
      groomName: 'Dinuka',
      ceremonyType: 'HOME_COMING',
      weddingSlug: 'amaya-dinuka',
      welcomeTemplate: 'enchanted',
      venueName: 'Water’s Edge',
      venueAddress: 'Parliament Road\nBattaramulla',
      dressCode: 'Formal attire',
      dressCodeNote: 'We would love to see you in rich shades of maroon, wine and gold.',
      dressCodeColors: ['#6B0F1A', '#A4161A', '#C9A44C', '#E8C4B8', '#F6EEDF'],
      loveStory:
        'From a chance meeting to a quiet promise, every frame of our story has led us to this day.\n\n2019 — A chance meeting on an ordinary day turned two strangers into inseparable friends.\n\n2021 — Long conversations and shared dreams slowly grew into something far deeper than friendship.\n\n2023 — Under a sky full of stars, one quiet question changed everything: forever, yes.\n\n2025 — From a first home to countless little adventures, we built a whole world of our own.',
      timeline: [
        { time: '6:30 PM', title: 'Guests arrive', description: 'Welcome drinks on the lawn' },
        { time: '7:15 PM', title: 'Couple’s entrance' },
        { time: '8:30 PM', title: 'Dinner & dancing' },
      ],
    }),
  },
  // Same template, a wedding with long non-Latin names and no year marks.
  [TOKENS.enchantedMidnight]: {
    guest: guest({ id: 'guest-enchanted-midnight', firstName: 'Kavindu Lakshan Senanayake', lastName: 'Abeywardena' }),
    wedding: wedding({
      brideName: 'තිළිණි නිසංසලා වික්‍රමසිංහ',
      groomName: 'Kavindu Lakshan Senanayake Abeywardena',
      weddingSlug: 'enchanted-midnight',
      welcomeTemplate: 'enchanted',
      galleryUrls: [1].map((n) => `${ORIGIN}/v1/media/gallery-${n}.svg`),
      loveStory: 'We met at university in Kandy.\n\nA borrowed umbrella became coffee, and coffee became forever.',
    }),
  },
  // Same template with every optional field empty.
  [TOKENS.enchantedBare]: {
    guest: guest({ id: 'guest-enchanted-bare', maxAttendants: 1, firstRsvpContact: null, secondRsvpContact: null }),
    wedding: wedding({
      weddingSlug: 'enchanted-bare',
      welcomeTemplate: 'enchanted',
      loveStory: null,
      coverPhotoUrl: null,
      heroPhotoUrl: null,
      galleryUrls: [],
      venueName: null,
      venueAddress: null,
      venueMapsUrl: null,
      brideFatherName: null,
      groomFatherName: null,
      timeline: [],
    }),
  },
  // Template 9 ("silk"), picked in the admin: its own invitation body.
  [TOKENS.silk]: {
    guest: guest({ id: 'guest-silk' }),
    wedding: wedding({
      brideName: 'Nethmi',
      groomName: 'Kavindu',
      weddingSlug: 'nethmi-kavindu',
      welcomeTemplate: 'silk',
      venueName: 'Hotel Green Court',
      venueAddress: '610 Galawila Rd\nHomagama',
      dressCode: 'Garden formal',
      dressCodeNote: 'Soft sage, ivory and gold would be lovely.',
      dressCodeColors: ['#8A9A7B', '#F4F1E8', '#C9A44C'],
      loveStory:
        'Every love story is beautiful, but ours is our favourite. A few of the moments that brought us here.\n\n2019 — We Met: A chance introduction through friends, and a conversation that didn’t end until sunrise.\n\n2021 — First Adventure: Two passports, one backpack, and the realisation that home is a person, not a place.\n\n2024 — The Question: A quiet evening, a trembling voice, and the easiest yes ever said.\n\n2025 — Forever Begins: And now, surrounded by everyone we love, we say I do.',
      timeline: [{ time: '5:30 PM', title: 'Reception', description: 'Dinner, dancing & a little magic' }],
    }),
  },
  // Same template, a homecoming with long non-Latin names and a story without years.
  [TOKENS.silkMidnight]: {
    guest: guest({ id: 'guest-silk-midnight', firstName: 'Kavindu Lakshan Senanayake', lastName: 'Abeywardena' }),
    wedding: wedding({
      brideName: 'තිළිණි නිසංසලා වික්‍රමසිංහ',
      groomName: 'Kavindu Lakshan Senanayake Abeywardena',
      ceremonyType: 'HOME_COMING',
      weddingSlug: 'silk-midnight',
      welcomeTemplate: 'silk',
      galleryUrls: [1].map((n) => `${ORIGIN}/v1/media/gallery-${n}.svg`),
      loveStory: 'We met at university in Kandy.\n\nA borrowed umbrella became coffee, and coffee became forever.',
    }),
  },
  // Same template with every optional field empty.
  [TOKENS.silkBare]: {
    guest: guest({ id: 'guest-silk-bare', maxAttendants: 1, firstRsvpContact: null, secondRsvpContact: null }),
    wedding: wedding({
      weddingSlug: 'silk-bare',
      welcomeTemplate: 'silk',
      loveStory: null,
      coverPhotoUrl: null,
      heroPhotoUrl: null,
      galleryUrls: [],
      venueName: null,
      venueAddress: null,
      venueMapsUrl: null,
      brideFatherName: null,
      groomFatherName: null,
      rsvpDeadline: null,
      timeline: [],
    }),
  },
  [TOKENS.closed]: { guest: guest(), wedding: wedding({ rsvpDeadline: inFuture(-1) }) },
  [TOKENS.xss]: {
    guest: guest({ firstName: '<img src=x onerror=alert(1)>' }),
    wedding: wedding({
      venueMapsUrl: 'javascript:alert(document.cookie)',
      coverPhotoUrl: 'javascript:alert(1)',
      primaryColor: '#fff;}</style><script>alert(1)</script>',
      fontFamily: "Inter'; } body { display:none",
    }),
  },
};

export const rsvpLog: unknown[] = [];

function send(res: ServerResponse, status: number, body: unknown, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(type === 'application/json' ? JSON.stringify(body) : (body as string | Buffer));
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', ORIGIN);
  const media = url.pathname.match(/^\/v1\/media\/([\w-]+)\.svg$/);
  if (media) {
    const name = media[1] ?? 'photo';
    const hue = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 360;
    return send(res, 200, PHOTO(name, hue), 'image/svg+xml');
  }

  if (url.pathname === '/__rsvps') return send(res, 200, rsvpLog);

  const match = url.pathname.match(/^\/v1\/invite\/([^/]+)(\/rsvp|\/pdf)?$/);
  if (!match) return send(res, 404, { success: false, message: 'Not found' });
  const token = decodeURIComponent(match[1] ?? '');
  const action = match[2];

  if (token === TOKENS.expired) {
    return send(res, 410, { success: false, message: 'This invitation is no longer active.' });
  }
  // Tests that mutate state ask for a fresh guest: any "fresh-…" token
  // gets its own pending invite on first use.
  // Admin preview links (signed `pv_` tokens on the real backend).
  if (/^pv_[\w-]+$/.test(token) && !INVITES[token]) {
    INVITES[token] = { guest: guest({ id: 'preview', firstName: 'Preview', lastName: 'Guest' }), wedding: wedding() };
  }
  if (/^fresh-[\w-]+$/.test(token) && !INVITES[token]) {
    INVITES[token] = { guest: guest({ id: `guest-${token}` }), wedding: wedding() };
  }
  const invite = INVITES[token];
  if (!invite) return send(res, 404, { success: false, message: 'This invitation link is invalid or has expired.' });

  if (!action && req.method === 'GET') return send(res, 200, { success: true, data: invite });

  if (action === '/rsvp' && req.method === 'POST') {
    if (token === TOKENS.closed) return send(res, 403, { success: false, message: 'The RSVP deadline has passed.' });
    const body = await readBody(req);
    rsvpLog.push({ token, body, internalKey: req.headers['x-internal-key'] ?? null, clientIp: req.headers['x-client-ip'] ?? null });
    // Persist like the real backend, so a refetch after RSVP shows the answer.
    const answer = body as { rsvpStatus?: string; attendingCount?: number; dietaryNotes?: string } | null;
    const stored = invite as { guest: Record<string, unknown> };
    if (answer?.rsvpStatus) {
      stored.guest = {
        ...stored.guest,
        rsvpStatus: answer.rsvpStatus,
        attendingCount: answer.rsvpStatus === 'ATTENDING' ? (answer.attendingCount ?? 1) : null,
        dietaryNotes: answer.dietaryNotes ?? null,
        rsvpSubmittedAt: new Date().toISOString(),
      };
    }
    return send(res, 200, { success: true, data: body, message: 'RSVP submitted successfully!' });
  }

  if (action === '/pdf' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="Ruwanthi & Kasun.pdf"' });
    return res.end('%PDF-1.4\n%mock\n');
  }

  return send(res, 405, { success: false, message: 'Method not allowed' });
});

server.listen(PORT, () => console.log(`mock wedding-backend on ${ORIGIN}`));
