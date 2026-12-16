import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  Send,
} from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../data/portfolioConfig';
import {
  validateContactForm,
  type ContactFormValues,
} from '../utils/portfolioLogic';

export function ContactFooterSection() {
  const { contact, brand } = PORTFOLIO_CONFIG;
  const [formValues, setFormValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [submittedSender, setSubmittedSender] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      // Clipboard fallback when permission is restricted
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactForm(formValues);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmittedSender(formValues.name.trim());
  };

  const handleResetForm = () => {
    setFormValues({ name: '', email: '', message: '' });
    setErrors({});
    setSubmittedSender(null);
  };

  return (
    <footer
      id="contact"
      className="footer-sunlit-bg relative w-full border-t border-[#ECE5D8] pt-16 pb-10 sm:pt-20 sm:pb-12 lg:pt-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Prominent Resume Download Banner Anchor inside Section 3 */}
        <div
          id="resume-download"
          className="mb-12 flex flex-col items-start justify-between gap-5 rounded-3xl glass-surface-warm p-5 sm:flex-row sm:items-center sm:p-7"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#171614] text-[#FCD869]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#9A5218]">Resume &amp; Profile PDF</p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[#171614] sm:text-2xl">
                Download {brand.name}’s Resume
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#57534E] sm:text-sm">
                Complete summary of education, Infosys Springboard internship, technical skills, and software/ML projects.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:shrink-0">
            <a
              href={brand.resumePdfUrl}
              download="Sumithra_S_Resume.pdf"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#171614] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-10px_rgba(23,22,20,0.34)] transition-colors hover:bg-[#2E2B27] whitespace-nowrap sm:flex-initial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
            >
              <Download className="h-3.5 w-3.5 text-[#FCD869]" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
            <a
              href={brand.resumePdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DFD7C8] bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#171614] transition-colors hover:bg-white whitespace-nowrap sm:flex-initial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
            >
              <span>Preview</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Direct Contact & Verified Profiles */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#9A5218]">
                Contact
              </p>
              <h2
                className="mt-2.5 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#171614]"
                style={{ textWrap: 'balance' }}
              >
                {contact.headline}
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-[#57534E] sm:text-base">
                {contact.subheadline}
              </p>

              {/* Direct Email Copy Box */}
              <div className="mt-7 flex flex-wrap items-center gap-3 rounded-2xl glass-surface p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF4E8] text-[#C25E18]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#78716C]">Direct Email</p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="block truncate text-sm font-semibold text-[#171614] hover:text-[#C25E18] transition-colors"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy direct email"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#171614] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2E2B27] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#FCD869]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 text-xs text-[#6B645C]">
                {contact.timezone} · {contact.responseNote}
              </p>
            </div>

            {/* Verified Profiles Directory */}
            <div className="mt-8 border-t border-[#E6DDD0] pt-5">
              <p className="text-xs font-semibold text-[#171614]">Connect</p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {contact.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-[#3F3B36] transition-colors hover:bg-white/70 hover:text-[#171614] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
                  >
                    <div className="min-w-0">
                      <span className="block font-semibold text-[#171614]">{social.label}</span>
                      <span className="block truncate text-xs text-[#6B645C]">{social.handle}</span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#78716C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C25E18]" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Glassmorphic Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl glass-surface p-5 sm:p-8 lg:p-9">
              {submittedSender ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex min-h-[300px] flex-col items-start justify-center"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#171614] text-[#FCD869]">
                    <Check className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold text-[#171614]">
                    Thank you, {submittedSender}.
                  </h3>
                  <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#57534E]">
                    Your note for {brand.name} has been captured. You can also reach out directly anytime at{' '}
                    <a
                      href={`mailto:${contact.email}`}
                      className="font-semibold text-[#171614] underline decoration-[#C25E18]/60 underline-offset-2"
                    >
                      {contact.email}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-[#171614] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2E2B27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#171614]">
                      Send {brand.name} a message
                    </h3>
                    <p className="mt-1 text-xs text-[#6B645C]">
                      Reach out about software engineering roles, internships, or project collaborations.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#171614]"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Priya Nair"
                        value={formValues.name}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E2DDD5] bg-white/85 px-4 py-2.5 text-sm text-[#171614] placeholder:text-[#A8A29E] transition-colors focus:border-[#C25E18] focus:bg-white focus:outline-none"
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#171614]"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="priya@company.com"
                        value={formValues.email}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-[#E2DDD5] bg-white/85 px-4 py-2.5 text-sm text-[#171614] placeholder:text-[#A8A29E] transition-colors focus:border-[#C25E18] focus:bg-white focus:outline-none"
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#171614]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      placeholder="Share an opportunity, project idea, or say hello..."
                      value={formValues.message}
                      onChange={(e) => {
                        setFormValues((prev) => ({ ...prev, message: e.target.value }));
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#E2DDD5] bg-white/85 px-4 py-3 text-sm text-[#171614] placeholder:text-[#A8A29E] transition-colors focus:border-[#C25E18] focus:bg-white focus:outline-none"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#B91C1C]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#78716C]">
                      Based in {brand.location}
                    </span>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#171614] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(23,22,20,0.35)] transition-all duration-150 hover:bg-[#2E2B27] active:scale-[0.99] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
                    >
                      <span>Send Message</span>
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Footer Bottom Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E6DDD0] pt-6 text-xs text-[#6B645C] sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {brand.name} · {brand.location}
          </p>

          <a
            href="#top"
            className="font-medium text-[#57534E] hover:text-[#171614] transition-colors"
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
