export const COMPLAINT_CATEGORIES = [
  {
    id: 'crashes',
    name: 'Application Crashes',
    description: 'Sudden app terminations, freeze on launch, or unexpected closes during workouts or exports.',
    severity: 'critical',
    badgeColor: 'bg-neo-coral text-white',
    impactScore: 94
  },
  {
    id: 'auth',
    name: 'Login & Authentication',
    description: 'FaceID/Biometrics not recognized, 2FA code timeouts, and session logout loops.',
    severity: 'high',
    badgeColor: 'bg-orange-500 text-white',
    impactScore: 82
  },
  {
    id: 'sync',
    name: 'Data & Bluetooth Sync',
    description: 'WearOS and Apple Watch pairing drops, offline data overwriting cloud backups.',
    severity: 'high',
    badgeColor: 'bg-purple-600 text-white',
    impactScore: 78
  },
  {
    id: 'performance',
    name: 'Slow Performance & Lag',
    description: 'Stuttering UI animations, heavy battery drain in background, and delayed touch response.',
    severity: 'medium',
    badgeColor: 'bg-amber-400 text-black',
    impactScore: 65
  },
  {
    id: 'billing',
    name: 'Payment & Billing Issues',
    description: 'Double charges, subscription renewal disputes, and restore purchase failures.',
    severity: 'critical',
    badgeColor: 'bg-neo-coral text-white',
    impactScore: 91
  },
  {
    id: 'ads',
    name: 'Excessive Advertisements',
    description: 'Unskippable 30s video ads blocking critical user flows, popups after every action.',
    severity: 'medium',
    badgeColor: 'bg-neo-yellow text-black',
    impactScore: 58
  },
  {
    id: 'ui',
    name: 'UI & Usability Confusions',
    description: 'Hidden menus after recent redesign, low contrast text, and confusing navigation gestures.',
    severity: 'low',
    badgeColor: 'bg-neo-blue text-black',
    impactScore: 44
  },
  {
    id: 'feature_request',
    name: 'Feature Requests',
    description: 'Customer wishlist items, integration proposals, and missing workflow enhancements.',
    severity: 'opportunity',
    badgeColor: 'bg-neo-mint text-black',
    impactScore: 70
  }
];

export const RECURRING_CLUSTERS = [
  {
    id: 'cluster-1',
    category: 'crashes',
    title: 'Instant crash when exporting workout history to CSV',
    frequency: 24,
    severity: 'critical',
    trend: '+18% this week',
    affectedAppId: 'app-1',
    affectedVersion: 'v4.2.0',
    sampleExcerpt: 'App crashes immediately every single time I hit Export CSV in the settings tab!'
  },
  {
    id: 'cluster-2',
    category: 'auth',
    title: 'Biometric FaceID loop requires password entry on every cold launch',
    frequency: 19,
    severity: 'high',
    trend: '+12% this week',
    affectedAppId: 'app-2',
    affectedVersion: 'v3.5.2',
    sampleExcerpt: 'Face ID fails silently and forces me to type my 24-character master password every morning.'
  },
  {
    id: 'cluster-3',
    category: 'billing',
    title: 'Double billed upon switching from monthly to annual premium plan',
    frequency: 15,
    severity: 'critical',
    trend: '+5% this week',
    affectedAppId: 'app-2',
    affectedVersion: 'v3.5.1',
    sampleExcerpt: 'Upgraded to yearly and it charged my Apple account both $49.99 AND $6.99 monthly.'
  },
  {
    id: 'cluster-4',
    category: 'sync',
    title: 'Bluetooth disconnection during live workout stops tracking',
    frequency: 18,
    severity: 'high',
    trend: '-4% this week',
    affectedAppId: 'app-1',
    affectedVersion: 'v4.1.8',
    sampleExcerpt: 'Watch disconnects 10 minutes into my marathon run and loses all GPS coordinates.'
  },
  {
    id: 'cluster-5',
    category: 'performance',
    title: 'Severe battery drain while app is idling in background',
    frequency: 22,
    severity: 'medium',
    trend: '+8% this week',
    affectedAppId: 'app-3',
    affectedVersion: 'v2.8.4',
    sampleExcerpt: 'Phone gets burning hot in my pocket. Android battery stats say ZenTask used 34% battery.'
  },
  {
    id: 'cluster-6',
    category: 'ads',
    title: 'Full screen interstitial ads trigger unexpectedly while setting timers',
    frequency: 14,
    severity: 'medium',
    trend: '-10% this week',
    affectedAppId: 'app-3',
    affectedVersion: 'v2.8.0',
    sampleExcerpt: 'I clicked to pause a timer and a loud casino game ad started blasting in my meeting!'
  }
];

export const TOP_FEATURE_REQUESTS = [
  {
    id: 'feat-1',
    title: 'Dark Mode scheduled auto-switching with system theme',
    requestedCount: 38,
    category: 'UI & Personalization',
    priority: 'High Priority',
    priorityBadge: 'bg-neo-yellow text-black',
    sampleReview: 'Please add automatic dark theme! The white screen blinds me when working out at night.',
    appId: 'app-1'
  },
  {
    id: 'feat-2',
    title: 'Direct export to Notion, Obsidian, and Markdown tables',
    requestedCount: 29,
    category: 'Productivity & Integrations',
    priority: 'High Priority',
    priorityBadge: 'bg-neo-mint text-black',
    sampleReview: 'I really need an Obsidian markdown sync so my daily tasks link into my second brain note system.',
    appId: 'app-3'
  },
  {
    id: 'feat-3',
    title: 'Multi-currency budget conversion and split bill with contacts',
    requestedCount: 31,
    category: 'Fintech Capabilities',
    priority: 'Critical Value',
    priorityBadge: 'bg-neo-coral text-white',
    sampleReview: 'Traveling abroad often — please support automatic live currency conversion and roommate expense splitting.',
    appId: 'app-2'
  },
  {
    id: 'feat-4',
    title: 'Audio voice cues for rest intervals between exercise sets',
    requestedCount: 22,
    category: 'Fitness Experience',
    priority: 'Medium Priority',
    priorityBadge: 'bg-neo-blue text-black',
    sampleReview: 'A simple beep or chime when the 90-second rest timer ends so I do not have to stare at my phone.',
    appId: 'app-1'
  },
  {
    id: 'feat-5',
    title: 'Home screen lockscreen interactive widgets for iOS 17/18 and Android 14',
    requestedCount: 25,
    category: 'System Integration',
    priority: 'High Priority',
    priorityBadge: 'bg-neo-yellow text-black',
    sampleReview: 'Would love an interactive lockscreen widget to check off tasks without unlocking my phone.',
    appId: 'app-3'
  }
];

export const KEYWORD_DICTIONARY = [
  { keyword: 'crash', count: 42, sentiment: 'negative', category: 'crashes' },
  { keyword: 'battery drain', count: 35, sentiment: 'negative', category: 'performance' },
  { keyword: 'freeze', count: 28, sentiment: 'negative', category: 'crashes' },
  { keyword: 'bluetooth', count: 26, sentiment: 'negative', category: 'sync' },
  { keyword: 'dark mode', count: 38, sentiment: 'neutral', category: 'feature_request' },
  { keyword: 'subscription', count: 24, sentiment: 'negative', category: 'billing' },
  { keyword: 'login failed', count: 22, sentiment: 'negative', category: 'auth' },
  { keyword: 'ads', count: 19, sentiment: 'negative', category: 'ads' },
  { keyword: 'clean UI', count: 48, sentiment: 'positive', category: 'ui' },
  { keyword: 'export CSV', count: 25, sentiment: 'neutral', category: 'feature_request' },
  { keyword: 'sync error', count: 21, sentiment: 'negative', category: 'sync' },
  { keyword: 'love this app', count: 52, sentiment: 'positive', category: 'ui' },
  { keyword: 'widget', count: 27, sentiment: 'neutral', category: 'feature_request' },
  { keyword: 'refund', count: 16, sentiment: 'negative', category: 'billing' },
  { keyword: 'lag', count: 23, sentiment: 'negative', category: 'performance' }
];
