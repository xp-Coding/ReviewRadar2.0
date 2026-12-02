export const COMPLAINT_CATEGORIES = [
  {
    id: 'crashes',
    name: 'Application Crashes',
    description: 'Sudden app terminations, freeze on launch, or unexpected closes during key actions.',
    severity: 'critical'
  },
  {
    id: 'auth',
    name: 'Login & Authentication',
    description: 'Biometric auth failures, 2FA code timeouts, and unexpected session logouts.',
    severity: 'high'
  },
  {
    id: 'sync',
    name: 'Data & Bluetooth Sync',
    description: 'Wearable pairing drops, sync delays, and cloud backup conflicts.',
    severity: 'high'
  },
  {
    id: 'performance',
    name: 'Slow Performance & Lag',
    description: 'Stuttering animations, heavy battery drain in background, and slow screen loads.',
    severity: 'medium'
  },
  {
    id: 'billing',
    name: 'Payment & Billing Issues',
    description: 'Double charges, subscription renewal disputes, and restore purchase failures.',
    severity: 'critical'
  },
  {
    id: 'ads',
    name: 'Excessive Advertisements',
    description: 'Unskippable interstitial ads blocking workflows or frequent popups.',
    severity: 'medium'
  },
  {
    id: 'ui',
    name: 'UI & Usability Confusions',
    description: 'Hidden menus, low contrast text, and confusing navigation gestures.',
    severity: 'low'
  },
  {
    id: 'feature_request',
    name: 'Feature Requests',
    description: 'Customer wishlist items, integration proposals, and workflow enhancements.',
    severity: 'opportunity'
  }
];

export const KEYWORD_DICTIONARY = [
  { keyword: 'crash', sentiment: 'negative', category: 'crashes' },
  { keyword: 'battery drain', sentiment: 'negative', category: 'performance' },
  { keyword: 'freeze', sentiment: 'negative', category: 'crashes' },
  { keyword: 'bluetooth', sentiment: 'negative', category: 'sync' },
  { keyword: 'dark mode', sentiment: 'neutral', category: 'feature_request' },
  { keyword: 'subscription', sentiment: 'negative', category: 'billing' },
  { keyword: 'login', sentiment: 'negative', category: 'auth' },
  { keyword: 'ads', sentiment: 'negative', category: 'ads' },
  { keyword: 'clean UI', sentiment: 'positive', category: 'ui' },
  { keyword: 'export CSV', sentiment: 'neutral', category: 'feature_request' },
  { keyword: 'sync', sentiment: 'negative', category: 'sync' },
  { keyword: 'love', sentiment: 'positive', category: 'ui' },
  { keyword: 'widget', sentiment: 'neutral', category: 'feature_request' },
  { keyword: 'refund', sentiment: 'negative', category: 'billing' },
  { keyword: 'lag', sentiment: 'negative', category: 'performance' }
];
