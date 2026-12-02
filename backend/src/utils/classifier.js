const CATEGORY_RULES = [
  {
    category: 'crashes',
    keywords: ['crash', 'freeze', 'froze', 'force close', 'close', 'bug', 'stuck', 'black screen', 'export']
  },
  {
    category: 'billing',
    keywords: ['charge', 'billed', 'billing', 'refund', 'subscription', 'cancel', 'price', 'expensive', 'pay', 'restore']
  },
  {
    category: 'auth',
    keywords: ['login', 'log in', 'password', 'faceid', 'biometric', '2fa', 'otp', 'sign in', 'logout', 'account']
  },
  {
    category: 'sync',
    keywords: ['sync', 'bluetooth', 'watch', 'wearos', 'backup', 'cloud', 'offline', 'disconnect', 'pair']
  },
  {
    category: 'performance',
    keywords: ['slow', 'lag', 'battery', 'drain', 'heat', 'hot', 'memory', 'loading', 'sluggish']
  },
  {
    category: 'ads',
    keywords: ['ad', 'ads', 'commercial', 'popup', 'pop-up', 'interstitial', 'spam']
  },
  {
    category: 'feature_request',
    keywords: ['please add', 'wish', 'feature', 'would love', 'support for', 'widget', 'dark mode', 'integration', 'notion']
  }
];

export function classifyReviewText(text = '', rating = 3) {
  const lower = text.toLowerCase();

  let category = 'ui';
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      category = rule.category;
      break;
    }
  }

  let sentiment = 'neutral';
  if (Number(rating) >= 4) sentiment = 'positive';
  else if (Number(rating) <= 2) sentiment = 'negative';
  else {
    const negWords = ['crash', 'terrible', 'broken', 'worst', 'hate', 'scam', 'fail', 'drain', 'bug'];
    const posWords = ['love', 'great', 'awesome', 'clean', 'fast', 'best', 'helpful'];
    if (negWords.some((w) => lower.includes(w))) sentiment = 'negative';
    else if (posWords.some((w) => lower.includes(w))) sentiment = 'positive';
  }

  return { category, sentiment };
}
