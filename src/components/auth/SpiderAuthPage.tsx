/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useSpiderAuth } from '../../context/AuthContext';
import { playSound } from '../../utils/audio';
import { getSpideyAuthErrorMessage } from '../../firebase/authService';
import { GAME_THUMB_WEB_SWING } from '../../data/spiderArtAssets';
import {
  Lock,
  Mail,
  User,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Sparkles,
  Zap,
  CheckCircle2
} from 'lucide-react';

type AuthView = 'login' | 'register' | 'forgot' | 'verify';

interface SpiderAuthPageProps {
  onSuccessNavigate?: () => void;
  onExploreAsGuest?: () => void;
  initialView?: AuthView;
}

export const SpiderAuthPage: React.FC<SpiderAuthPageProps> = ({
  onSuccessNavigate,
  onExploreAsGuest,
  initialView = 'login'
}) => {
  const {
    user,
    signUp,
    logIn,
    sendPasswordReset,
    resendVerification,
    reloadUserStatus,
    networkError,
    clearNetworkError
  } = useSpiderAuth();

  const [view, setView] = useState<AuthView>(
    user && !user.emailVerified ? 'verify' : initialView
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [verificationChecked, setVerificationChecked] = useState(false);

  const switchView = (newView: AuthView) => {
    playSound('click');
    setView(newView);
    setErrorMessage(null);
    setSuccessNotice(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      playSound('wrong');
      setErrorMessage(getSpideyAuthErrorMessage('empty-fields'));
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await logIn(email, password);
      playSound('thwip');
      if (onSuccessNavigate) {
        onSuccessNavigate();
      }
    } catch (err: any) {
      playSound('wrong');
      const code = err?.code || 'unknown';
      setErrorMessage(getSpideyAuthErrorMessage(code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !displayName) {
      playSound('wrong');
      setErrorMessage(getSpideyAuthErrorMessage('empty-fields'));
      return;
    }

    if (password !== confirmPassword) {
      playSound('wrong');
      setErrorMessage(getSpideyAuthErrorMessage('passwords-mismatch'));
      return;
    }

    if (password.length < 6) {
      playSound('wrong');
      setErrorMessage(getSpideyAuthErrorMessage('auth/weak-password'));
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await signUp(email, password, displayName);
      playSound('bam');
      setView('verify');
      setSuccessNotice('Account initialized. Verification link dispatched to your inbox.');
    } catch (err: any) {
      playSound('wrong');
      const code = err?.code || 'unknown';
      setErrorMessage(getSpideyAuthErrorMessage(code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      playSound('wrong');
      setErrorMessage('Please provide your registered email address.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await sendPasswordReset(email);
      playSound('thwip');
      setSuccessNotice('Reset link sent. Check your inbox to set a new key.');
    } catch {
      playSound('thwip');
      setSuccessNotice(
        'Reset link sent. If an account exists for this address, instructions have been dispatched.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerification = async () => {
    setSubmitting(true);
    try {
      const verified = await reloadUserStatus();
      if (verified) {
        playSound('thwip');
        setVerificationChecked(true);
        if (onSuccessNavigate) {
          setTimeout(() => onSuccessNavigate(), 900);
        }
      } else {
        playSound('wrong');
        setErrorMessage(
          'Email not verified yet. Open the confirmation link in your inbox, then recheck.'
        );
      }
    } catch {
      playSound('wrong');
      setErrorMessage('Connection failed while verifying account. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setSubmitting(true);
    try {
      await resendVerification();
      playSound('thwip');
      setSuccessNotice('Fresh verification link dispatched.');
    } catch {
      playSound('wrong');
      setErrorMessage('Unable to resend immediately. Please wait a minute and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {networkError && (
        <div
          role="alert"
          className="mb-6 border border-[#ff3b2f]/60 bg-[#140507]/85 backdrop-blur-md p-4 text-[#ff3b2f] flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="spidey-mono text-[10px]">{networkError}</p>
              <p className="text-xs font-normal text-[#f2efe6]/70 mt-0.5">
                Cloud synchronization encountered an offline disruption.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearNetworkError}
            className="min-h-[38px] px-3 py-1 border border-[#ff3b2f]/50 spidey-mono text-[10px] text-[#f2efe6] hover:bg-[#dc2626]/30 cursor-pointer"
          >
            DISMISS
          </button>
        </div>
      )}

      <div className="spidey-glass overflow-hidden">
        {/* Top Header */}
        <div className="bg-[#050507]/85 px-6 py-3.5 border-b border-[#dc2626]/25 flex items-center justify-between gap-3">
          <div>
            <span className="spidey-mono text-[10px] text-[#ff3b2f] block">
              SPIDER-VERSE IDENTITY GATEWAY
            </span>
            <span className="text-xs font-normal text-[#f2efe6]/60 hidden sm:block">
              Cloud Firestore persistence & biometric account sync
            </span>
          </div>
          {onExploreAsGuest && (
            <button
              type="button"
              onClick={onExploreAsGuest}
              className="min-h-[38px] spidey-mono text-[10px] text-[#ff3b2f] hover:text-[#f2efe6] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
            >
              <span>CONTINUE AS GUEST</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Visual Column */}
          <div className="md:col-span-5 bg-[#050507]/70 text-[#f2efe6] p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#dc2626]/25">
            <div>
              <div className="border border-[#dc2626]/30 bg-[#0a0a0d]/70 p-4 mb-5">
                <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/85 leading-relaxed">
                  “Your Spider-Sense retains every continuity verdict, combo streak, and unlocked achievement across every Earth.”
                </p>
              </div>

              <div className="border border-[#dc2626]/30 overflow-hidden my-4 relative">
                <img
                  src={GAME_THUMB_WEB_SWING}
                  alt="Spider-Man swinging above midnight Manhattan"
                  className="w-full h-44 object-cover opacity-90"
                />
                <div className="absolute bottom-2 right-2 bg-[#050507]/85 border border-[#dc2626]/40 text-[#ff3b2f] spidey-mono text-[9px] px-2 py-0.5">
                  EARTH-616 TELEMETRY
                </div>
              </div>

              <div className="space-y-2.5 mt-5">
                <div className="flex items-center gap-2.5 text-xs font-normal text-[#f2efe6]/80">
                  <Sparkles className="w-4 h-4 text-[#ff3b2f] flex-shrink-0" />
                  <span>Cloud persistent XP & vault records</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-normal text-[#f2efe6]/80">
                  <ShieldCheck className="w-4 h-4 text-[#ff3b2f] flex-shrink-0" />
                  <span>Firestore per-user session isolation</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs font-normal text-[#f2efe6]/80">
                  <Zap className="w-4 h-4 text-[#ff3b2f] flex-shrink-0" />
                  <span>AI Game Master cross-device profile</span>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#dc2626]/20 mt-6 spidey-mono text-[9px] text-[#f2efe6]/45">
              ISSUE #1962 · ENCRYPTED HERO SESSION
            </div>
          </div>

          {/* Right Interactive Form */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
            <div className="mb-6">
              <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-1.5">
                {view === 'login' && 'HERO CHECK-IN'}
                {view === 'register' && 'NEW RECRUIT DOSSIER'}
                {view === 'forgot' && 'SECURITY RECOVERY'}
                {view === 'verify' && 'EMAIL CONFIRMATION'}
              </span>
              <h1 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6]">
                {view === 'login' && 'Enter the Spider-Verse'}
                {view === 'register' && 'Create Hero Identity'}
                {view === 'forgot' && 'Reset Secret Key'}
                {view === 'verify' && 'Verify Your Inbox'}
              </h1>
              <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/65 mt-1">
                {view === 'login' && 'Sign in to restore your synced score, streaks, and arcade telemetry.'}
                {view === 'register' && 'Register a persistent alias synced with Cloud Firestore.'}
                {view === 'forgot' && 'Enter your email address to dispatch a password reset link.'}
                {view === 'verify' && 'Confirm the verification link dispatched to your email address.'}
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 border border-[#ff3b2f]/60 bg-[#dc2626]/20 p-3.5 text-[#ff3b2f] flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div className="text-xs font-normal text-[#f2efe6]">{errorMessage}</div>
              </div>
            )}

            {successNotice && (
              <div
                role="status"
                className="mb-5 border border-[#f2efe6]/40 bg-[#f2efe6]/10 p-3.5 text-[#f2efe6] flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-[#ff3b2f] flex-shrink-0 mt-0.5" />
                <div className="text-xs font-normal">{successNotice}</div>
              </div>
            )}

            {view === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="auth-login-email" className="block spidey-mono text-[10px] text-[#f2efe6]/70 mb-1.5">
                    EMAIL ADDRESS
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                    <input
                      id="auth-login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="peter.parker@dailybugle.com"
                      className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label htmlFor="auth-login-password" className="block spidey-mono text-[10px] text-[#f2efe6]/70">
                      PASSWORD
                    </label>
                    <button
                      type="button"
                      onClick={() => switchView('forgot')}
                      className="spidey-mono text-[10px] text-[#ff3b2f] hover:text-[#f2efe6] cursor-pointer"
                    >
                      FORGOT?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                    <input
                      id="auth-login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[11px] cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>AUTHENTICATING...</span>
                    </>
                  ) : (
                    <>
                      <span>SIGN IN TO SPIDER-VERSE</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="pt-4 border-t border-[#dc2626]/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="spidey-mono text-[10px] text-[#f2efe6]/55">
                    NEW TO THE MULTIVERSE?
                  </span>
                  <button
                    type="button"
                    onClick={() => switchView('register')}
                    className="min-h-[38px] px-4 py-1.5 border border-[#dc2626]/50 hover:border-[#ff3b2f] text-[#ff3b2f] spidey-mono text-[10px] cursor-pointer transition-colors"
                  >
                    CREATE ACCOUNT
                  </button>
                </div>
              </form>
            )}

            {view === 'register' && (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label htmlFor="auth-reg-name" className="block spidey-mono text-[10px] text-[#f2efe6]/70 mb-1.5">
                    HERO ALIAS
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                    <input
                      id="auth-reg-name"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Ghost-Spider, Miles, Spider-Punk..."
                      className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-reg-email" className="block spidey-mono text-[10px] text-[#f2efe6]/70 mb-1.5">
                    EMAIL ADDRESS
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                    <input
                      id="auth-reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="gwen.stacy@earth65.net"
                      className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-reg-pass" className="block spidey-mono text-[10px] text-[#f2efe6]/70 mb-1.5">
                      PASSWORD
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                      <input
                        id="auth-reg-pass"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-reg-confirm" className="block spidey-mono text-[10px] text-[#f2efe6]/70 mb-1.5">
                      CONFIRM PASSWORD
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                      <input
                        id="auth-reg-confirm"
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[11px] cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>INITIALIZING DOSSIER...</span>
                    </>
                  ) : (
                    <>
                      <span>CREATE HERO ACCOUNT</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="pt-3 border-t border-[#dc2626]/20 flex items-center justify-center gap-2">
                  <span className="spidey-mono text-[10px] text-[#f2efe6]/55">
                    ALREADY REGISTERED?
                  </span>
                  <button
                    type="button"
                    onClick={() => switchView('login')}
                    className="spidey-mono text-[10px] text-[#ff3b2f] hover:text-[#f2efe6] cursor-pointer"
                  >
                    SIGN IN HERE
                  </button>
                </div>
              </form>
            )}

            {view === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label htmlFor="auth-forgot-email" className="block spidey-mono text-[10px] text-[#f2efe6]/70 mb-1.5">
                    REGISTERED EMAIL ADDRESS
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[#f2efe6]/45" />
                    <input
                      id="auth-forgot-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.alias@domain.com"
                      className="w-full min-h-[44px] bg-[#050507]/75 border border-[#dc2626]/35 pl-10 pr-3.5 py-2.5 text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/30 focus:outline-none focus:border-[#ff3b2f]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] py-3 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[11px] cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>SEND RESET LINK</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => switchView('login')}
                  className="w-full min-h-[42px] py-2 border border-[#dc2626]/30 hover:border-[#ff3b2f] text-[#f2efe6]/80 spidey-mono text-[10px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>BACK TO SIGN IN</span>
                </button>
              </form>
            )}

            {view === 'verify' && (
              <div className="space-y-4">
                <div className="border border-[#dc2626]/30 bg-[#050507]/65 p-4">
                  <div className="flex items-center gap-2 text-[#ff3b2f] mb-2 spidey-mono text-[10px]">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span>VERIFICATION DISPATCHED</span>
                  </div>
                  <p className="text-xs font-normal text-[#f2efe6]/75 leading-relaxed">
                    Open the confirmation link sent to your inbox to activate full cloud persistence across devices.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting || verificationChecked}
                    onClick={handleCheckVerification}
                    className="min-h-[44px] py-2.5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {submitting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>I’VE VERIFIED</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleResendVerification}
                    className="min-h-[44px] py-2.5 border border-[#dc2626]/50 hover:border-[#ff3b2f] text-[#ff3b2f] spidey-mono text-[10px] cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>RESEND LINK</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-[#dc2626]/20 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => switchView('login')}
                    className="spidey-mono text-[10px] text-[#f2efe6]/55 hover:text-[#f2efe6] cursor-pointer"
                  >
                    ← DIFFERENT ACCOUNT
                  </button>
                  {onExploreAsGuest && (
                    <button
                      type="button"
                      onClick={onExploreAsGuest}
                      className="spidey-mono text-[10px] text-[#ff3b2f] hover:text-[#f2efe6] cursor-pointer"
                    >
                      GUEST MODE →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
