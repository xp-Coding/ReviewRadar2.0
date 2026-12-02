import React, { useState, useEffect } from 'react';
import { Radar, ArrowRight, UserPlus, LogIn } from 'lucide-react';
import Dialog from '../common/Dialog';
import Button from '../common/Button';
import { useWorkspace } from '../../hooks/useWorkspace';

export function AuthCard({ onSuccess }) {
  const { hasUsers, registerUser, loginUser } = useWorkspace();
  const [mode, setMode] = useState(hasUsers ? 'login' : 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(hasUsers ? 'login' : 'register');
  }, [hasUsers]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerUser({ name, email, password });
      } else {
        await loginUser({ email, password });
      }
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Authentication failed. Make sure the backend server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
          <Radar className="w-4 h-4" />
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {mode === 'register'
            ? 'First-time setup: enter your details once to save your workspace profile in MongoDB.'
            : 'Welcome back! Sign in with your registered email and password.'}
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-500/10 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 font-medium">
          {error}
        </div>
      )}

      {mode === 'register' && (
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Full Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex Chen"
            className="saas-input"
            required
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Email Address *
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="saas-input"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Password *
        </label>
        <input
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 6 characters"
          className="saas-input"
          required
        />
      </div>

      <Button
        variant="primary"
        size="md"
        type="submit"
        disabled={submitting}
        icon={mode === 'register' ? UserPlus : LogIn}
        className="w-full"
      >
        {submitting
          ? 'Please wait...'
          : mode === 'register'
          ? 'Create Account & Launch Dashboard'
          : 'Sign In & Launch Dashboard'}
      </Button>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
        <button
          type="button"
          onClick={() => {
            setError('');
            setMode(mode === 'register' ? 'login' : 'register');
          }}
          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer inline-flex items-center gap-1"
        >
          {mode === 'register'
            ? 'Already registered? Sign in instead'
            : 'New user? Create an account'}
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </form>
  );
}

export default function AuthModal({ isOpen, onClose, onSuccess }) {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Access ReviewRadar Workspace"
      subtitle="One-time setup · Remembered on future visits"
      maxWidth="max-w-md"
    >
      <AuthCard onSuccess={onSuccess} />
    </Dialog>
  );
}
