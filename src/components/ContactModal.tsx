import React, { useState, useEffect, useRef } from 'react';
import { X, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { playSound } from '../utils/audio';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Scoop / Sighting');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const msgRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateField = (field: 'name' | 'email' | 'message', val: string) => {
    if (field === 'name' && !val.trim()) return 'Enter your name or hero alias.';
    if (field === 'email' && val.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim())) {
      return 'Enter a valid email address or leave blank.';
    }
    if (field === 'message' && !val.trim()) return 'Enter your dispatch message before sending.';
    return undefined;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = {
      name: validateField('name', name),
      email: validateField('email', email),
      message: validateField('message', message)
    };
    setErrors(nextErrors);

    if (nextErrors.name) {
      playSound('wrong');
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      playSound('wrong');
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.message) {
      playSound('wrong');
      msgRef.current?.focus();
      return;
    }

    playSound('bam');
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleReset();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070d]/85 backdrop-blur-md"
    >
      <div className="relative bg-[#0a1729] border border-white/16 max-w-xl w-full p-6 sm:p-8 shadow-[0_24px_64px_rgba(4,7,13,0.8)] max-h-[90dvh] overflow-y-auto space-y-5">
        <div className="flex items-start justify-between border-b border-white/12 pb-4">
          <div>
            <span className="haplo-mono text-[10px] uppercase tracking-[0.18em] text-[#ffb02e] block">
              Daily Bugle Wire · Dispatch Desk
            </span>
            <h2
              id="contact-modal-title"
              className="text-2xl font-light tracking-tight text-white mt-1"
            >
              Contact the Editorial Desk
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              handleReset();
            }}
            className="min-w-[40px] min-h-[40px] border border-white/15 hover:border-[#8fc3e6] text-white/75 hover:text-[#8fc3e6] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close contact modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="text-center py-6 space-y-5">
            <div className="w-14 h-14 border border-[#8fc3e6]/50 bg-[#8fc3e6]/10 text-[#8fc3e6] mx-auto flex items-center justify-center rounded-full">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="border border-white/12 bg-[#060b14]/65 p-4 max-w-md mx-auto">
              <span className="haplo-mono text-[10px] uppercase tracking-wider text-[#ffb02e] block">
                J. Jonah Jameson · News Wire
              </span>
              <p className="text-sm text-white/90 mt-1.5 leading-relaxed">
                &ldquo;Telegram received, {name}. Parker, verify this scoop immediately.&rdquo;
              </p>
            </div>
            <p className="text-xs text-white/55">
              Filed under {category}. Thank you for your report.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] px-6 border border-[#8fc3e6] bg-[#0d1f38] hover:bg-[#8fc3e6] text-xs font-medium text-[#8fc3e6] hover:text-[#060b14] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-xs text-white/65 leading-relaxed">
              Submit a canon correction, supervillain sighting, or arcade suggestion directly to the Daily Bugle bureau.
            </p>

            <div>
              <label htmlFor="contact-name" className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-white/65 block mb-1.5">
                Alias / Name <span className="text-[#ffb02e]">*</span>
              </label>
              <input
                ref={nameRef}
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                onBlur={() => setErrors((prev) => ({ ...prev, name: validateField('name', name) }))}
                aria-invalid={Boolean(errors.name)}
                placeholder="Peter Parker or Gwen Stacy"
                className="w-full min-h-[42px] bg-[#060b14] border border-white/16 focus:border-[#8fc3e6] px-3.5 text-sm text-white placeholder:text-white/30 outline-none"
              />
              {errors.name && (
                <p className="text-xs text-[#ef4444] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-white/65 block mb-1.5">
                Email Address (Optional)
              </label>
              <input
                ref={emailRef}
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                onBlur={() => setErrors((prev) => ({ ...prev, email: validateField('email', email) }))}
                aria-invalid={Boolean(errors.email)}
                placeholder="hero@dailybugle.nyc"
                className="w-full min-h-[42px] bg-[#060b14] border border-white/16 focus:border-[#8fc3e6] px-3.5 text-sm text-white placeholder:text-white/30 outline-none"
              />
              {errors.email && (
                <p className="text-xs text-[#ef4444] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-category" className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-white/65 block mb-1.5">
                Category
              </label>
              <select
                id="contact-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[42px] bg-[#060b14] border border-white/16 focus:border-[#8fc3e6] px-3.5 text-sm text-white outline-none"
              >
                <option value="Scoop / Sighting">Supervillain Sighting / Scoop</option>
                <option value="Trivia Correction">Canon Fact Verification</option>
                <option value="Game Feedback">Spider-Arcade Suggestion</option>
                <option value="Fan Mail">Message to Web-Warriors</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-white/65 block mb-1.5">
                Message <span className="text-[#ffb02e]">*</span>
              </label>
              <textarea
                ref={msgRef}
                id="contact-message"
                rows={3}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                onBlur={() => setErrors((prev) => ({ ...prev, message: validateField('message', message) }))}
                aria-invalid={Boolean(errors.message)}
                placeholder="Type your eyewitness dispatch or canon inquiry..."
                className="w-full bg-[#060b14] border border-white/16 focus:border-[#8fc3e6] p-3.5 text-sm text-white placeholder:text-white/30 outline-none"
              />
              {errors.message && (
                <p className="text-xs text-[#ef4444] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.message}</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/12">
              <span className="haplo-mono text-[10px] text-white/45 uppercase">
                Encrypted Bugle Wire
              </span>
              <button
                type="submit"
                className="min-h-[42px] px-5 border border-[#8fc3e6] bg-[#0d1f38] hover:bg-[#8fc3e6] text-xs font-medium text-[#8fc3e6] hover:text-[#060b14] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Dispatch</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
