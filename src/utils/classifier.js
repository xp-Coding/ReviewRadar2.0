/**
 * On-device deterministic NLP classifier, simulated review generator,
 * and context-aware customer support reply drafter.
 */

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

  let detectedCategory = 'ui';
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      detectedCategory = rule.category;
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

  return { category: detectedCategory, sentiment };
}

const SAMPLE_TEMPLATES = {
  negative: [
    {
      category: 'crashes',
      title: 'App closes unexpectedly during background export',
      content: 'After the latest update, exporting logs or switching tabs causes an immediate crash. Please patch this regression soon.'
    },
    {
      category: 'billing',
      title: 'Subscription renewal charged twice',
      content: 'Upgraded to the annual plan and noticed two pending charges on my statement. Restore purchase button keeps spinning.'
    },
    {
      category: 'sync',
      title: 'Wearable sync keeps disconnecting',
      content: 'Bluetooth pairing drops after 10 minutes and recent entries fail to sync back to cloud storage.'
    },
    {
      category: 'performance',
      title: 'Noticeable lag and battery drain since update',
      content: 'Scrolling through history stutters badly and the app consumed 22% battery in the background overnight.'
    }
  ],
  neutral: [
    {
      category: 'feature_request',
      title: 'Solid core tool, needs automated dark mode',
      content: 'Works reliably day to day, though scheduled dark mode and quick home screen widgets would make it a 5-star app.'
    },
    {
      category: 'ui',
      title: 'Good features but navigation takes getting used to',
      content: 'Everything I need is here, just buried two menus deep after the last redesign. A customizable quick bar would help.'
    }
  ],
  positive: [
    {
      category: 'ui',
      title: 'Cleanest workflow in its category',
      content: 'Super intuitive layout, fast load times, and zero clutter. Easily part of my daily routine now.'
    },
    {
      category: 'feature_request',
      title: 'Love the latest update and reliability',
      content: 'Been using this for months without a single hiccup. Would love Notion export next, otherwise flawless!'
    }
  ]
};

const AUTHORS = [
  'Jordan M.', 'Priya Patel', 'Liam O’Connor', 'Sofia Alvarez', 'Noah Kim',
  'Hannah Brooks', 'Devon Carter', 'Mei Lin', 'Lucas Weber', 'Aria Singh'
];

export function generateSimulatedReviews({ app, count = 10, ratingFilter = 'all' }) {
  const generated = [];
  const todayStr = new Date().toISOString().split('T')[0];

  for (let i = 0; i < count; i++) {
    let sentimentPool = 'positive';
    if (ratingFilter === 'negative') sentimentPool = 'negative';
    else if (ratingFilter === 'neutral') sentimentPool = 'neutral';
    else if (ratingFilter === 'positive') sentimentPool = 'positive';
    else {
      const roll = Math.random();
      sentimentPool = roll < 0.3 ? 'negative' : roll < 0.5 ? 'neutral' : 'positive';
    }

    const templates = SAMPLE_TEMPLATES[sentimentPool];
    const tpl = templates[i % templates.length];
    const rating =
      sentimentPool === 'negative'
        ? (i % 2 === 0 ? 1 : 2)
        : sentimentPool === 'neutral'
        ? 3
        : (i % 3 === 0 ? 4 : 5);

    const d = new Date();
    d.setDate(d.getDate() - (i % 14));
    const dateStr = d.toISOString().split('T')[0] || todayStr;

    generated.push({
      id: `rev-sim-${Date.now()}-${i}`,
      appId: app.id,
      appName: app.name,
      store: app.store,
      author: AUTHORS[(i + Math.floor(Math.random() * AUTHORS.length)) % AUTHORS.length],
      rating,
      sentiment: sentimentPool,
      category: tpl.category,
      version: app.currentVersion || 'v1.0.0',
      date: dateStr,
      title: tpl.title,
      content: tpl.content,
      status: 'new',
      tags: ['simulated-ingest']
    });
  }

  return generated;
}

export function generateReplyDraft(review, appName) {
  const author = review.author || 'there';
  const cleanApp = (appName || review.appName || 'our app').split('-')[0].trim();

  if (review.sentiment === 'positive') {
    return `Hi ${author},\n\nThank you so much for the ${review.rating}-star review and for supporting ${cleanApp}! We're thrilled to hear you're enjoying the experience on ${review.version || 'the latest release'}. We've shared your feedback with our product team — stay tuned for upcoming improvements!`;
  }

  const categoryGuidance = {
    crashes: `We're actively investigating the crash behavior you experienced on ${review.version || 'this build'} and have prioritized a fix in our upcoming hotfix release.`,
    billing: `We apologize for the billing trouble. Please reach out to our support team with your store receipt ID so we can verify your subscription status and process any needed refund right away.`,
    auth: `Sorry about the login friction you ran into. Our engineering team is rolling out improvements to session persistence and biometric verification.`,
    sync: `We understand how frustrating sync drops can be. We're reviewing background connectivity logs for ${review.version || 'this version'} to stabilize pairing and cloud backup.`,
    performance: `Thank you for flagging the performance and battery impact. We've logged profiling diagnostics for this build to optimize background resource usage.`,
    ads: `We appreciate your candid feedback on ad frequency and are actively tuning placement intervals so core workflows stay uninterrupted.`,
    feature_request: `Thank you for the thoughtful suggestion! We've logged your request on our public product roadmap for review in upcoming sprint planning.`,
    ui: `Thanks for sharing your perspective on the interface. Our design team reviews every usability note to make navigation clearer.`
  };

  const specific = categoryGuidance[review.category] || categoryGuidance.ui;

  return `Hi ${author},\n\nThank you for taking the time to share this feedback about ${cleanApp}. ${specific}\n\nIf you'd like us to follow up directly once the update ships, please contact support@reviewradar.demo with reference #${review.id}.`;
}
