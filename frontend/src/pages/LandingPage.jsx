import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Radar,
  ArrowRight,
  DownloadCloud,
  Smile,
  AlertOctagon,
  Smartphone,
  FileText,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Flame,
  BellRing,
  Command,
  Moon,
  Sun
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import AuthModal from '../components/auth/AuthModal';
import { useTheme } from '../hooks/useTheme';
import { useWorkspace } from '../hooks/useWorkspace';

export default function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user } = useWorkspace();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState('/dashboard');

  const handleLaunchWorkspace = (targetPath = '/dashboard') => {
    if (user) {
      navigate(targetPath);
    } else {
      setPendingPath(targetPath);
      setAuthModalOpen(true);
    }
  };

  const features = [
    {
      icon: DownloadCloud,
      title: 'Live Play Store & App Store Scraper',
      description: 'Paste any Google Play or Apple App Store URL to scrape real user reviews by target count, last N days, or full feed—with automatic duplicate prevention.',
      badge: 'Live Scraper',
      accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
    },
    {
      icon: Smile,
      title: 'Sentiment & Rating Telemetry',
      description: 'Break down real customer sentiment across positive, neutral, and negative buckets with granular 1★–5★ star distributions.',
      badge: 'Telemetry',
      accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
    },
    {
      icon: AlertOctagon,
      title: 'Complaint Pattern Clustering',
      description: 'Automatically classify scraped reviews into 8 friction categories—crashes, billing disputes, auth loops, sync drops, and battery regressions.',
      badge: 'Detection',
      accent: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
    },
    {
      icon: BellRing,
      title: 'Automated Watchlist Alerts',
      description: 'Configure custom threshold rules for crash spikes, rating drops, and billing surges evaluated live on your MongoDB dataset.',
      badge: 'Monitoring',
      accent: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
    },
    {
      icon: Smartphone,
      title: 'Portfolio & Version Comparison',
      description: 'Compare multiple iOS and Android apps side by side and inspect release-by-release health across version builds.',
      badge: 'Benchmark',
      accent: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400'
    },
    {
      icon: FileText,
      title: 'Triage Workflow & Sprint Briefs',
      description: 'Assign triage statuses, draft smart customer support replies, vote on feature requests, and export CSV/JSON/Markdown briefs.',
      badge: 'Workflow',
      accent: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400'
    }
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Add Store App URL',
      description: 'Register any Google Play or Apple App Store listing URL in your MongoDB-backed portfolio.'
    },
    {
      step: '02',
      title: 'Scrape Real Reviews',
      description: 'Select Target Count, Last N Days, or All Retrievable mode to scrape live store reviews without duplicates.'
    },
    {
      step: '03',
      title: 'Triage & Draft Replies',
      description: 'Filter feedback by version or topic, update workflow status, and generate tailored support replies.'
    },
    {
      step: '04',
      title: 'Ship Roadmap Fixes',
      description: 'Prioritize complaint clusters, set watchlist alert rules, and export sprint-ready executive briefs.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-saas-sm">
              <Radar className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              ReviewRadar
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              v2.0 SaaS
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white transition-colors">Workflow</a>
            <Link to="/reviews" className="hover:text-slate-900 dark:hover:text-white transition-colors">Explorer</Link>
            <Link to="/analysis" className="hover:text-slate-900 dark:hover:text-white transition-colors">Clusters</Link>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Button variant="primary" size="sm" icon={ArrowRight} onClick={() => handleLaunchWorkspace('/dashboard')}>
              {user ? 'Open Workspace' : 'Launch Dashboard'}
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/70 via-slate-50 to-slate-50 dark:from-indigo-950/35 dark:via-slate-950 dark:to-slate-950 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-white/80 dark:bg-indigo-500/10 text-xs font-medium text-indigo-700 dark:text-indigo-300 shadow-saas-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Product Intelligence for Mobile Teams</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
                Turn app store reviews into{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                  product clarity.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Scrape live user reviews directly from Google Play and Apple App Store URLs into MongoDB. Spot crash regressions early, triage support tickets, and align your roadmap with real user feedback.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button variant="primary" size="lg" icon={ArrowRight} onClick={() => handleLaunchWorkspace('/dashboard')}>
                  Launch Dashboard
                </Button>
                <Button variant="secondary" size="lg" onClick={() => handleLaunchWorkspace('/collection')}>
                  Scrape Store Reviews
                </Button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Live Play Store &amp; App Store scraper
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Zero duplicate MongoDB storage
                </span>
                <span className="flex items-center gap-1.5">
                  <Command className="w-4 h-4 text-indigo-500" />
                  ⌘K command palette
                </span>
              </div>
            </div>

            {/* Hero Live Product Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-saas-lg overflow-hidden">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    app.reviewradar.io/dashboard
                  </span>
                  <Badge variant="brand" size="xs" dot>Live</Badge>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  {/* Top KPI row */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">FitPulse Rating</span>
                      <div className="font-mono font-semibold text-xl text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        4.2 <span className="text-xs text-slate-400 font-normal">/ 5</span>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Positive Share</span>
                      <div className="font-mono font-semibold text-xl text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                        62%
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Active Alerts</span>
                      <div className="font-mono font-semibold text-xl text-rose-600 dark:text-rose-400 mt-0.5 tabular-nums">
                        3
                      </div>
                    </div>
                  </div>

                  {/* Sentiment bar */}
                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium text-slate-700 dark:text-slate-200">Sentiment Breakdown (v4.2.0)</span>
                      <Badge variant="play" size="xs">Google Play</Badge>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden gap-0.5">
                      <div className="bg-emerald-500 h-full rounded-l-full" style={{ width: '62%' }} />
                      <div className="bg-amber-400 h-full" style={{ width: '18%' }} />
                      <div className="bg-rose-500 h-full rounded-r-full" style={{ width: '20%' }} />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                      <span>62% Positive</span>
                      <span>18% Neutral</span>
                      <span>20% Negative</span>
                    </div>
                  </div>

                  {/* Detected Alert Card */}
                  <div className="p-4 rounded-xl border border-rose-200/80 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold text-xs">
                        <Flame className="w-4 h-4" />
                        <span>Cluster Alert · CSV Export Crash</span>
                      </div>
                      <Badge variant="critical" size="xs">+18% spike</Badge>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                      "App crashes immediately every single time I hit Export CSV in the settings tab!"
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-400">Live store scraper · MongoDB Atlas</span>
                    <button
                      type="button"
                      onClick={() => handleLaunchWorkspace('/analysis')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Inspect Clusters <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">2 Stores</span>
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Play Store &amp; App Store</span>
          </div>
          <div>
            <span className="font-display text-3xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">8</span>
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Complaint Categories</span>
          </div>
          <div>
            <span className="font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">0 Dups</span>
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">MongoDB Deduplication</span>
          </div>
          <div>
            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">CSV / MD</span>
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Instant Sprint Exports</span>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 w-full">
        <div className="max-w-2xl mb-12">
          <Badge variant="brand" className="mb-3">Platform Capabilities</Badge>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Everything mobile teams need to decode user sentiment
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-3 text-base">
            Designed for product managers, QA leads, and indie founders who want clear signal from noisy app store reviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="saas-card-interactive p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feat.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  <Link to="/dashboard" className="hover:underline flex items-center gap-1">
                    Try in workspace <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow Section */}
      <section id="how-it-works" className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/40 py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <Badge variant="positive" className="mb-3">Workflow</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              From raw reviews to sprint decisions in four steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {workflowSteps.map((step) => (
              <div key={step.step} className="saas-card p-6">
                <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 px-2.5 py-1 rounded-full">
                  Step {step.step}
                </span>
                <h3 className="font-semibold text-base text-slate-900 dark:text-white mt-4">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Banner */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-8 sm:p-12 text-center text-white shadow-saas-lg">
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to explore your review intelligence console?
            </h3>
            <p className="text-indigo-100 mt-2.5 max-w-lg mx-auto text-sm sm:text-base">
              Register any Play Store or App Store URL, scrape real user reviews in seconds, and analyze them with MongoDB-backed triage and exports.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="white" size="lg" icon={ArrowRight} onClick={() => handleLaunchWorkspace('/dashboard')}>
                Open Dashboard Console
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 text-white hover:bg-white/10 hover:text-white"
                onClick={() => handleLaunchWorkspace('/alerts')}
              >
                Configure Watchlist Alerts
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 sm:px-6 py-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Radar className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-base text-slate-900 dark:text-white">
                ReviewRadar
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm">
              Customer feedback analytics, complaint pattern detection, and roadmap triage for mobile product teams.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Link to="/dashboard" className="hover:text-slate-900 dark:hover:text-white">Dashboard</Link>
            <Link to="/alerts" className="hover:text-slate-900 dark:hover:text-white">Alerts</Link>
            <Link to="/apps" className="hover:text-slate-900 dark:hover:text-white">Apps</Link>
            <Link to="/collection" className="hover:text-slate-900 dark:hover:text-white">Collection</Link>
            <Link to="/reviews" className="hover:text-slate-900 dark:hover:text-white">Explorer</Link>
            <Link to="/analysis" className="hover:text-slate-900 dark:hover:text-white">Analysis</Link>
            <Link to="/reports" className="hover:text-slate-900 dark:hover:text-white">Reports</Link>
            <Link to="/settings" className="hover:text-slate-900 dark:hover:text-white">Settings</Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-2">
          <span>ReviewRadar · Modern SaaS Review Intelligence Platform</span>
          <span>MERN Stack · MongoDB Atlas Persistence</span>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setAuthModalOpen(false);
          navigate(pendingPath);
        }}
      />
    </div>
  );
}
