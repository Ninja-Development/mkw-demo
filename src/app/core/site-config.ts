/** Fixed site structure and company facts (docs/site-map.md §2, §3.3, §6). */

export const COMPANY = {
  name: 'My Kleine Winkel',
  phone: '(061) 939 0148',
  tel: '+27619390148',
  email: 'verkope@mkwinkel.co.za',
  address: '17 Abraham Greyling Str., Wilgehof, Bloemfontein, 9301',
  logo: 'https://mkwinkel.co.za/wp-content/uploads/2023/08/cropped-My-Kleine-Winkel-Logo.png',
};

export const PROVINCES = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'Northern Cape',
  'North West',
  'Western Cape',
];

const cat = (path: string) => `/product-category/${path}`;
const PPG = 'personal-protection-gear';
const SOLAR = 'solar-flood-lights-and-lighting';
const CABLES = 'extension-cables-multiplugs-batteries';
const NET = 'network-and-wi-fi-equipment-in-sa';

export const CATEGORY_NAMES: Record<string, string> = {
  'backup-battery-solutions': 'Backup Battery Solutions',
  'backup-battery-solutions/battery-backup-globes': 'Battery Backup Globes',
  'bundled-deals': 'Solar Alarm Bundled Deals',
  'cctv-cameras': 'CCTV Cameras',
  'cctv-cameras/discreet-cameras': 'Discreet Cameras',
  'cctv-cameras/ezviz': 'Ezviz',
  'cctv-cameras/guardme-camera': 'GuardME Camera',
  'cctv-cameras/hikvision-cameras-kits': 'Hikvision Camera Kits',
  'cctv-cameras/hilook-cameras': 'Hilook Camera Kits',
  'cctv-cameras/solar-cameras': 'Solar Cameras',
  'cctv-cameras/tenda-cameras': 'Tenda Cameras',
  [CABLES]: 'Extension Cables, Multiplugs & Batteries',
  [`${CABLES}/batteries`]: 'Batteries',
  [`${CABLES}/extension-cables`]: 'Extension Cables',
  [`${CABLES}/multiplugs`]: 'Multiplugs',
  [`${CABLES}/protection-plugs`]: 'Protection Plugs',
  'guard-monitoring-system': 'Guard Monitoring System',
  'monthly-specials': 'Monthly Specials',
  'most-popular': 'Most Popular',
  [NET]: 'Network & Wi-Fi Equipment',
  [`${NET}/range-extenders-and-access-points`]: 'Range Extenders & Access Points',
  [PPG]: 'Personal Protection Gear',
  [`${PPG}/air-horns`]: 'Air Horns',
  [`${PPG}/batton`]: 'Baton',
  [`${PPG}/bullet-proof-vests`]: 'Bullet Proof Vests',
  [`${PPG}/fire-extinguisher`]: 'Fire Extinguisher',
  [`${PPG}/gun-cleaners`]: 'Gun Cleaners',
  [`${PPG}/panic-button`]: 'Panic Button',
  [`${PPG}/pepper-spray`]: 'Pepper Spray',
  [`${PPG}/riot-gear`]: 'Riot Gear',
  [`${PPG}/taser`]: 'Taser',
  'sim-card': 'Sim Card Deal',
  'solar-alarms-and-trigger-alarm': 'Solar Alarms',
  [SOLAR]: 'Solar Flood Lights & Lighting',
  [`${SOLAR}/easton-solar-lights`]: 'Easton Solar Lights',
  [`${SOLAR}/easton-solar-lights/indoor-solar-light`]: 'Indoor Solar Light',
  [`${SOLAR}/easton-solar-lights/motion-solar-lights`]: 'Motion Solar Lights',
  [`${SOLAR}/easton-solar-lights/solar-floodlights`]: 'Solar Floodlights',
  [`${SOLAR}/hoselect-solar-lights`]: 'HoSelect Solar Lights',
  [`${SOLAR}/huyandai-solar-lights`]: 'Hyundai Solar Lights',
  [`${SOLAR}/telescopic-light`]: 'Telescopic Light',
  'spotbot-range': 'SPOTBOT Range',
};

/** Old URLs that content still links to. */
export const CATEGORY_ALIASES: Record<string, string> = {
  'self-defence': PPG,
  'self-defence-panic-button/batton': `${PPG}/batton`,
  'self-defence-panic-button/panic-button': `${PPG}/panic-button`,
  'self-defence-panic-button/pepper-spray': `${PPG}/pepper-spray`,
  'self-defence-panic-button/taser': `${PPG}/taser`,
  'cctv-cameras/hikvision-cameras/hikvision-cameras-kits': 'cctv-cameras/hikvision-cameras-kits',
  'multiplugs-and-extension-cords': CABLES,
  'solar-alarms-trigger-alarm': 'solar-alarms-and-trigger-alarm',
  'solar-flood-lights': SOLAR,
  'solar-lights-lighting': SOLAR,
};

export interface MenuLink {
  label: string;
  url?: string;
  children?: MenuLink[];
}

const link = (path: string, children?: MenuLink[]): MenuLink => ({
  label: CATEGORY_NAMES[path],
  url: cat(path),
  children,
});

export const MENU: MenuLink[] = [
  {
    label: 'About Us',
    children: [
      { label: 'About Us', url: '/about-us' },
      { label: 'Contact Us', url: '/contact-us' },
      { label: 'Join Us', url: '/join-us' },
      { label: 'Reviews', url: '/my-kleine-winkel-reviews' },
      { label: 'Our Blog', url: '/our-blog' },
    ],
  },
  {
    label: 'Connectivity',
    url: '/connectivity',
    children: [link(NET, [link(`${NET}/range-extenders-and-access-points`)]), link('sim-card')],
  },
  {
    label: 'Solar Lights & Other',
    url: '/solar-lights-other',
    children: [
      link('backup-battery-solutions/battery-backup-globes'),
      {
        label: 'Solar Lights & Lighting',
        url: '/solar-lights-and-lighting',
        children: [
          link(`${SOLAR}/easton-solar-lights`),
          link(`${SOLAR}/easton-solar-lights/indoor-solar-light`),
          link(`${SOLAR}/easton-solar-lights/motion-solar-lights`),
          link(`${SOLAR}/easton-solar-lights/solar-floodlights`),
          link(`${SOLAR}/hoselect-solar-lights`),
          link(`${SOLAR}/huyandai-solar-lights`),
        ],
      },
      {
        label: 'Cables, Plugs & Batteries',
        url: '/extension-cables-multiplugs-batteries',
        children: [
          link(`${CABLES}/batteries`),
          link(`${CABLES}/multiplugs`),
          link(`${CABLES}/protection-plugs`),
          link(`${CABLES}/extension-cables`),
        ],
      },
    ],
  },
  {
    label: 'Safety & Security',
    url: '/safety-security',
    children: [
      link('cctv-cameras', [
        link('cctv-cameras/discreet-cameras'),
        link('cctv-cameras/ezviz'),
        link('cctv-cameras/guardme-camera'),
        link('cctv-cameras/hikvision-cameras-kits'),
        link('cctv-cameras/hilook-cameras'),
        link('cctv-cameras/solar-cameras'),
        link('cctv-cameras/tenda-cameras'),
      ]),
      link(
        PPG,
        [
          'air-horns',
          'bullet-proof-vests',
          'batton',
          'fire-extinguisher',
          'gun-cleaners',
          'panic-button',
          'pepper-spray',
          'riot-gear',
          'taser',
        ].map((p) => link(`${PPG}/${p}`)),
      ),
      link('guard-monitoring-system'),
      { label: 'Spotbot Explained', url: '/best-spotbot-solution-in-south-africa' },
      link('spotbot-range'),
      link('solar-alarms-and-trigger-alarm'),
      link('bundled-deals'),
    ],
  },
  { label: 'Monthly Specials', url: cat('monthly-specials') },
  { label: 'Our Blog', url: '/our-blog' },
];

export interface Tile {
  label: string;
  url: string;
  /** Category whose first product pictures the tile. */
  image: string;
}

const tile = (path: string): Tile => ({ label: CATEGORY_NAMES[path], url: cat(path), image: path });
const group = (label: string, url: string, image: string): Tile => ({ label, url, image });

const CCTV_GROUP = group('CCTV Cameras', '/cctv-cameras', 'cctv-cameras');
const PPG_GROUP = group('Personal Protection Gear', '/personal-protection-gear-2', PPG);
const SOLAR_GROUP = group('Solar Lights & Lighting', '/solar-lights-and-lighting', SOLAR);
const CABLE_GROUP = group(
  'Cables, Plugs & Batteries',
  '/extension-cables-multiplugs-batteries',
  CABLES,
);
const NET_GROUP = group('Network & Wi-Fi', '/network-and-wi-fi-equipment-sub-category', NET);

export const LANDINGS: Record<string, { title: string; tiles: Tile[] }> = {
  shop: {
    title: 'Shop by Category',
    tiles: [
      group('Connectivity', '/connectivity', NET),
      group('Solar Lights & Other', '/solar-lights-other', SOLAR),
      group('Safety & Security', '/safety-security', 'cctv-cameras'),
      tile('monthly-specials'),
    ],
  },
  connectivity: { title: 'Connectivity', tiles: [NET_GROUP, tile('sim-card')] },
  'safety-security': {
    title: 'Safety & Security',
    tiles: [
      tile('bundled-deals'),
      CCTV_GROUP,
      tile('guard-monitoring-system'),
      PPG_GROUP,
      tile('spotbot-range'),
      tile('solar-alarms-and-trigger-alarm'),
    ],
  },
  'solar-lights-other': {
    title: 'Solar Lights & Other',
    tiles: [tile('backup-battery-solutions/battery-backup-globes'), CABLE_GROUP, SOLAR_GROUP],
  },
  'solar-lights-and-lighting': {
    title: 'Solar Lights & Lighting',
    tiles: [
      'easton-solar-lights/indoor-solar-light',
      'easton-solar-lights/motion-solar-lights',
      'easton-solar-lights/solar-floodlights',
      'huyandai-solar-lights',
      'hoselect-solar-lights',
      'telescopic-light',
    ].map((p) => tile(`${SOLAR}/${p}`)),
  },
  'cctv-cameras': {
    title: 'CCTV Cameras',
    tiles: [
      'discreet-cameras',
      'ezviz',
      'hikvision-cameras-kits',
      'hilook-cameras',
      'solar-cameras',
      'tenda-cameras',
    ].map((p) => tile(`cctv-cameras/${p}`)),
  },
  'personal-protection-gear-2': {
    title: 'Personal Protection Gear',
    tiles: [
      'panic-button',
      'pepper-spray',
      'taser',
      'batton',
      'air-horns',
      'fire-extinguisher',
      'bullet-proof-vests',
      'gun-cleaners',
      'riot-gear',
    ].map((p) => tile(`${PPG}/${p}`)),
  },
  'network-and-wi-fi-equipment-sub-category': {
    title: 'Network & Wi-Fi Equipment',
    tiles: [tile(`${NET}/range-extenders-and-access-points`)],
  },
  'extension-cables-multiplugs-batteries': {
    title: 'Cables, Multiplugs & Batteries',
    tiles: ['batteries', 'extension-cables', 'multiplugs', 'protection-plugs'].map((p) =>
      tile(`${CABLES}/${p}`),
    ),
  },
};

export const HOME_TILES: Tile[] = [
  tile('bundled-deals'),
  CCTV_GROUP,
  tile('guard-monitoring-system'),
  tile('monthly-specials'),
  NET_GROUP,
  PPG_GROUP,
  tile('spotbot-range'),
  tile('solar-alarms-and-trigger-alarm'),
  tile('sim-card'),
  CABLE_GROUP,
  SOLAR_GROUP,
  tile('backup-battery-solutions/battery-backup-globes'),
];

export const HERO_SLIDES = [
  {
    title: 'Feel unsafe?',
    text: 'Help is just a button away with our Portable Panic Button with GPS tracking.',
    url: '/product/portable-panic-button-with-gps',
    image: 'personal-protection-gear/panic-button',
  },
  {
    title: 'SPOTBOT',
    text: 'Human intruder detection for your CCTV cameras.',
    url: cat('spotbot-range'),
    image: 'spotbot-range',
  },
  {
    title: 'Solar alarms',
    text: 'Motion detector alarms powered by the sun.',
    url: cat('solar-alarms-and-trigger-alarm'),
    image: 'solar-alarms-and-trigger-alarm',
  },
  {
    title: 'Solar lights',
    text: 'Light up your home, farm or business.',
    url: '/solar-lights-and-lighting',
    image: SOLAR,
  },
  {
    title: 'CCTV cameras',
    text: 'Wi-Fi, 4G and solar cameras, and complete kits.',
    url: '/cctv-cameras',
    image: 'cctv-cameras',
  },
];

export interface InfoTopic {
  title: string;
  lines: string[];
}

export const INFO: Record<string, InfoTopic> = {
  order: {
    title: 'How to Order',
    lines: [
      'Browse by category or search for a product',
      'Add to cart',
      'Proceed to checkout',
      'Enter your information and delivery method',
      'Select a payment method',
      'Complete your purchase',
      'Purchase confirmation via WhatsApp',
    ],
  },
  payment: {
    title: 'Payment Methods',
    lines: ['PayGate', 'Visa and Mastercard (Verified by Visa)', 'EFT', 'Yoco'],
  },
  delivery: {
    title: 'Delivery & Courier Procedures',
    lines: [
      'Your order is placed',
      'Packed within one business day',
      'Collected by The Courier Guy or Pargo',
      'In transit for 2 to 7 business days',
      'You receive a tracking link via WhatsApp',
      'The courier notifies you by SMS or email on the day of delivery',
    ],
  },
  hours: {
    title: 'Support Hours',
    lines: [
      'Monday to Friday: 09:00 to 19:00',
      'Saturday: 09:00 to 13:00',
      'Sunday: Closed',
      'Public holidays: Closed',
    ],
  },
  company: {
    title: 'Company Details',
    lines: [
      'MKW Distribution SA (PTY) Ltd. t/a My Kleine Winkel',
      'Registration nr.: 2020/024805/07',
      'VAT nr.: 4530292947',
    ],
  },
  address: {
    title: 'Our Address',
    lines: [
      'We are an online shop from Bloemfontein, Free State, South Africa',
      COMPANY.address,
      `Cell: ${COMPANY.phone}`,
      `Email: ${COMPANY.email}`,
      'Self-collection can be arranged by appointment',
    ],
  },
};

export const SOCIAL = [
  { label: 'Facebook', url: 'https://web.facebook.com/mkwinkel' },
  { label: 'Instagram', url: 'https://www.instagram.com/mkwinkel.co.za/' },
  { label: 'YouTube', url: 'https://www.youtube.com/channel/UCRkrX4Rz4p8z0nx6WHaX1yQ' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@mkwinkel.co.za' },
];

/** South African time; public holidays are not taken into account. */
export function isOpen(now: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Johannesburg',
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const day = parts.find((p) => p.type === 'weekday')!.value;
  const hour = Number(parts.find((p) => p.type === 'hour')!.value);
  if (day === 'Sun') return false;
  return hour >= 9 && hour < (day === 'Sat' ? 13 : 19);
}
