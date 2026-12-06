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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050507]/82 backdrop-blur-md"
    >
      <div className="relative spidey-glass bg-[#0a0a0e]/85 max-w-xl w-full p-6 sm:p-8 max-h-[90dvh] overflow-y-auto space-y-5">
        <div className="flex items-start justify-between border-b border-[#dc2626]/25 pb-4">
          <div>
            <span className="spidey-mono text-[10px] uppercase tracking-[0.18em] text-[#ff3b2f] block">
              Daily Bugle Wire · Dispatch Desk
            </span>
            <h2
              id="contact-modal-title"
              className="font-comic text-3xl tracking-wide text-[#f2efe6] mt-1"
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
            className="min-w-[40px] min-h-[40px] border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close contact modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="text-center py-6 space-y-5">
            <div className="w-14 h-14 border border-[#ff3b2f] bg-[#dc2626]/20 text-[#ff3b2f] mx-auto flex items-center justify-center rounded-full">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="border border-[#dc2626]/30 bg-[#050507]/65 p-4 max-w-md mx-auto">
              <span className="spidey-mono text-[10px] uppercase tracking-wider text-[#ff3b2f] block">
                J. Jonah Jameson · News Wire
              </span>
              <p className="text-sm text-[#f2efe6]/90 mt-1.5 leading-relaxed">
                &ldquo;Telegram received, {name}. Parker, verify this scoop immediately.&rdquo;
              </p>
            </div>
            <p className="text-xs text-[#f2efe6]/60">
              Filed under {category}. Thank you for your report.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] px-6 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold text-[#f2efe6] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-xs text-[#f2efe6]/70 leading-relaxed">
              Submit a canon correction, supervillain sighting, or arcade suggestion directly to the Daily Bugle bureau.
            </p>

            <div>
              <label htmlFor="contact-name" className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#f2efe6]/70 block mb-1.5">
                Alias / Name <span className="text-[#ff3b2f]">*</span>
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
                className="w-full min-h-[42px] bg-[#050507]/70 border border-[#f2efe6]/18 focus:border-[#ff3b2f] px-3.5 text-sm text-[#f2efe6] placeholder:text-[#f2efe6]/30 outline-none"
              />
              {errors.name && (
                <p className="text-xs text-[#ff3b2f] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#f2efe6]/70 block mb-1.5">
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
                className="w-full min-h-[42px] bg-[#050507]/70 border border-[#f2efe6]/18 focus:border-[#ff3b2f] px-3.5 text-sm text-[#f2efe6] placeholder:text-[#f2efe6]/30 outline-none"
              />
              {errors.email && (
                <p className="text-xs text-[#ff3b2f] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-category" className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#f2efe6]/70 block mb-1.5">
                Category
              </label>
              <select
                id="contact-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[42px] bg-[#050507]/90 border border-[#f2efe6]/18 focus:border-[#ff3b2f] px-3.5 text-sm text-[#f2efe6] outline-none"
              >
                <option value="Scoop / Sighting">Supervillain Sighting / Scoop</option>
                <option value="Trivia Correction">Canon Fact Verification</option>
                <option value="Game Feedback">Spider-Arcade Suggestion</option>
                <option value="Fan Mail">Message to Web-Warriors</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#f2efe6]/70 block mb-1.5">
                Message <span className="text-[#ff3b2f]">*</span>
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
                className="w-full bg-[#050507]/70 border border-[#f2efe6]/18 focus:border-[#ff3b2f] p-3.5 text-sm text-[#f2efe6] placeholder:text-[#f2efe6]/30 outline-none"
              />
              {errors.message && (
                <p className="text-xs text-[#ff3b2f] mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{errors.message}</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#dc2626]/25">
              <span className="spidey-mono text-[10px] text-[#f2efe6]/45 uppercase">
                Encrypted Bugle Wire
              </span>
              <button
                type="submit"
                className="min-h-[42px] px-5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold text-[#f2efe6] flex items-center gap-2 transition-colors cursor-pointer"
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
