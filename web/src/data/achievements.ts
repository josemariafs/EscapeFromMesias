export interface Achievement {
  id: string;
  icon: string;
  name: string;
  description: string;
  requiredPerkIds?: string[];
  anyOf?: {
    perkIds: string[];
    count: number;
  };
  minPositive?: number;
  minNegative?: number;
  zeroPositive?: boolean;
  conflictingPerkIds?: string[];
}

/**
 * Logros de UNTAR Control que dependen de los modificadores personales.
 * Datos tomados de https://tarkovkit.com/en/seasons/untar-control
 */
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'speedrun',
    icon: '/achievements/speedrun.jpg',
    name: 'Speedrun',
    description:
      'Complete The Ticket story chapter within 30 days with the Deadline modifier selected.',
    requiredPerkIds: ['n20'],
  },
  {
    id: 'i-will-survive',
    icon: '/achievements/i-will-survive.jpg',
    name: 'I Will Survive',
    description: 'Survive 200 raids with the Schizo modifier selected.',
    requiredPerkIds: ['n6'],
  },
  {
    id: 'i-like-your-funny-words',
    icon: '/achievements/i-like-your-funny-words.jpg',
    name: 'I Like Your Funny Words',
    description:
      'Reach level 30 with your seasonal character with the Loose Tongue modifier selected.',
    requiredPerkIds: ['n8'],
  },
  {
    id: 'finders-keepers',
    icon: '/achievements/finders-keepers.jpg',
    name: 'Finders Keepers',
    description:
      'Find a LEDX, Graphics card, or any colored keycard in a raid and die in that same raid while carrying a secure container, with the Enhanced Secure Container modifier selected.',
    requiredPerkIds: ['p7'],
    conflictingPerkIds: ['p31', 'n11'],
  },
  {
    id: 'i-feel-quite-hungry',
    icon: '/achievements/i-feel-quite-hungry.jpg',
    name: 'I Feel Quite Hungry',
    description:
      'Consume every type of food and drink with the following modifiers selected: Allergic, Diet.',
    requiredPerkIds: ['n15', 'p5'],
  },
  {
    id: 'predator',
    icon: '/achievements/predator.jpg',
    name: 'Predator',
    description:
      'Locate and neutralize all bosses except Wedge and Shadow of Tagilla at night-time with the Cold-Blooded modifier selected.',
    requiredPerkIds: ['p19'],
  },
  {
    id: 'resourceful',
    icon: '/achievements/resourceful.jpg',
    name: 'Resourceful',
    description:
      'Have at least 5 T H I C C cases in your inventory at the same time with the Kleptomaniac modifier selected.',
    requiredPerkIds: ['p10'],
    conflictingPerkIds: ['p30', 'n11'],
  },
  {
    id: 'sniper-school-dropout',
    icon: '/achievements/sniper-school-dropout.jpg',
    name: 'Sniper School Dropout',
    description:
      'Eliminate 50 targets with bolt-action rifles from over 200 meters away with the following modifiers selected: Shaky Aim, The Tarkov Shooter.',
    requiredPerkIds: ['n17', 'p15'],
    conflictingPerkIds: ['p30', 'n11'],
  },
  {
    id: 'injured-hands',
    icon: '/achievements/injured-hands.jpg',
    name: 'Injured Hands',
    description:
      'Reach level 30 with your seasonal character with the following modifiers selected: Three-Fingered, Shaky Aim.',
    requiredPerkIds: ['n9', 'n17'],
  },
  {
    id: 'arena-champion',
    icon: '/achievements/arena-champion.jpg',
    name: 'Arena Champion',
    description:
      "Fully upgrade your Hideout, eliminate 1,000 targets in raids, and complete all of Ref's tasks during the season with the following modifiers selected: Average, Ref's Builders.",
    requiredPerkIds: ['p30', 'p9'],
    conflictingPerkIds: [
      'p3',
      'p2',
      'p10',
      'p15',
      'p8',
      'p25',
      'p28',
      'n16',
      'n11',
      'n24',
      'p20',
    ],
  },
  {
    id: 'easy-start',
    icon: '/achievements/easy-start.jpg',
    name: 'Easy Start',
    description:
      'Reach level 30 with your seasonal character with the following modifiers selected: The Tarkov Shooter, Tap Rack Roll, Fast Crafting, Kleptomaniac, Hercules.',
    requiredPerkIds: ['p15', 'p3', 'p8', 'p10', 'p28'],
    conflictingPerkIds: ['p30', 'n11', 'p9', 'p20'],
  },
  {
    id: 'fit-for-duty',
    icon: '/achievements/fit-for-duty.jpg',
    name: 'Fit for Duty',
    description:
      'Obtain Secure Container Kappa through the Collector task with any 5 of the following modifiers selected: Coagulopathy, Three-Fingered, Schizo, Hemophilia, Osteoporosis, Polydipsia, Chronic Fatigue Syndrome.',
    anyOf: {
      perkIds: ['n19', 'n9', 'n6', 'n12', 'n13', 'n2', 'n3'],
      count: 5,
    },
  },
  {
    id: 'lone-wolf',
    icon: '/achievements/lone-wolf.jpg',
    name: 'Lone Wolf',
    description:
      'Obtain Secure Container Kappa through the Collector task with the following modifiers selected: Heavyweight, Introvert, Tap Rack Roll, Hercules.',
    requiredPerkIds: ['p12', 'p2', 'p3', 'p28'],
    conflictingPerkIds: ['p24', 'n4', 'p25', 'p30', 'n16', 'n24', 'n11'],
  },
  {
    id: 'a-seasons-journey',
    icon: '/achievements/a-seasons-journey.jpg',
    name: "A Season's Journey",
    description:
      'Complete The Ticket story chapter with at least 4 positive and at least 4 negative modifiers selected.',
    minPositive: 4,
    minNegative: 4,
  },
  {
    id: 'true-hardcore',
    icon: '/achievements/true-hardcore.jpg',
    name: 'True Hardcore',
    description:
      'Complete The Ticket story chapter with zero positive modifiers selected and the following negative modifiers selected: Zero to Hero, No Scav Runs, No Flea Market, Broken Secure Container, No Repairs.',
    requiredPerkIds: ['n11', 'n18', 'n25', 'n23', 'n7'],
    zeroPositive: true,
    conflictingPerkIds: [
      'p3',
      'p10',
      'p14',
      'p15',
      'p8',
      'p7',
      'p28',
      'p30',
      'p31',
      'n10',
    ],
  },
  {
    id: 'keymaster',
    icon: '/achievements/keymaster.jpg',
    name: 'Keymaster',
    description:
      'Have 128 mechanical keys with Found in Raid status in your stash with the following modifiers selected: Safecracker, Lockpicker.',
    requiredPerkIds: ['p22', 'p1'],
  },
  {
    id: 'against-all-odds',
    icon: '/achievements/against-all-odds.jpg',
    name: 'Against All Odds',
    description:
      'Have 20,000,000 RUB, 50,000 USD, and 50,000 EUR simultaneously without selling anything to traders except Bitcoins, with the following modifiers selected: Unlucky, Street Tax, No Flea Market, Kleptomaniac, Personality Vacuum.',
    requiredPerkIds: ['n5', 'p14', 'n25', 'p10', 'n22'],
    conflictingPerkIds: ['p6', 'n11', 'n10', 'p30', 'n4'],
  },
  {
    id: 'rise-from-the-bottom',
    icon: '/achievements/rise-from-the-bottom.jpg',
    name: 'Rise from the Bottom',
    description:
      'Reach 6.0 or higher Fence reputation with the following modifiers selected: No Love from Fence, Zero to Hero.',
    requiredPerkIds: ['n10', 'n11'],
    conflictingPerkIds: [
      'p14',
      'n18',
      'p3',
      'p10',
      'p15',
      'p8',
      'p7',
      'p28',
      'p30',
      'p31',
    ],
  },
];
