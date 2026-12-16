import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  ExternalLink,
  GraduationCap,
  MessageSquare,
  X,
} from 'lucide-react';
import { PORTFOLIO_CONFIG, type ProjectItem } from '../data/portfolioConfig';
import {
  computeAppleRevealMetrics,
  filterProjects,
  type ProjectFilterValue,
} from '../utils/portfolioLogic';

const CATEGORIES: ProjectFilterValue[] = [
  'All',
  'Machine Learning',
  'AI & NLP',
  'Full-Stack Web',
];

function ProjectStudioArtwork({ project }: { project: ProjectItem }) {
  if (project.imageUrl) {
    return (
      <img
        src={project.imageUrl}
        alt={`${project.title} preview`}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    );
  }

  const palette = {
    'agri-chain': {
      bg: 'from-[#F6DEAE] via-[#EFC476] to-[#D9883A]',
    },
    'sentiment-nlp': {
      bg: 'from-[#EAE7E1] via-[#D8D3CA] to-[#BFB9AE]',
    },
    'wealthmate-app': {
      bg: 'from-[#E5EDE4] via-[#CFE0CE] to-[#B4CCB5]',
    },
  }[project.artworkType];

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${palette.bg} p-5 sm:p-8`}
    >
      <div className="relative w-full max-w-[380px] rounded-2xl border border-white/75 bg-white/70 p-4 shadow-[0_18px_40px_-14px_rgba(23,22,20,0.18)] backdrop-blur-xl transition-transform duration-300 ease-out group-hover:-translate-y-1">
        <div className="flex items-center justify-between border-b border-black/8 pb-2.5">
          <span className="truncate pr-2 text-[11px] font-semibold tracking-tight text-[#171614]">
            {project.title}
          </span>
          <span className="font-mono text-[10px] text-[#57534E] tabular-nums shrink-0">
            {project.year}
          </span>
        </div>

        {project.artworkType === 'agri-chain' && (
          <div className="mt-3.5 grid grid-cols-12 gap-2.5">
            <div className="col-span-7 rounded-xl bg-white/85 p-3 shadow-xs">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#78716C]">
                <span>Yield Forecast</span>
                <span className="text-[#9A5218] tabular-nums">ML Model</span>
              </div>
              <svg viewBox="0 0 160 64" className="mt-2 h-14 w-full" fill="none">
                <path
                  d="M6 52 C34 48, 56 36, 84 30 C112 24, 132 14, 154 10"
                  stroke="#C25E18"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="84" cy="30" r="3.5" fill="#171614" />
                <circle cx="154" cy="10" r="3.5" fill="#C25E18" />
              </svg>
            </div>
            <div className="col-span-5 flex flex-col justify-between rounded-xl bg-[#171614] p-3 text-white">
              <span className="font-mono text-[10px] text-[#FCD869]">SHA-256</span>
              <div className="space-y-1">
                <p className="font-mono text-[9px] text-white/75 truncate">8f4e2a…91c</p>
                <p className="font-mono text-[9px] text-[#FDE6A8] truncate">Secure Ledger</p>
              </div>
            </div>
          </div>
        )}

        {project.artworkType === 'sentiment-nlp' && (
          <div className="mt-3.5 rounded-xl bg-[#171614] p-3.5 text-white">
            <div className="flex items-center justify-between text-[10px] font-mono text-[#FDE6A8]">
              <span>DistilBERT NLP</span>
              <span className="tabular-nums">Social Media</span>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { label: 'Positive', pct: '46%', w: '46%', color: 'bg-[#FCD869]' },
                { label: 'Neutral', pct: '31%', w: '31%', color: 'bg-white/70' },
                { label: 'Critical', pct: '23%', w: '23%', color: 'bg-[#E57F2A]' },
              ].map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-[10px] text-white/75">
                    <span>{bar.label}</span>
                    <span className="font-mono tabular-nums">{bar.pct}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div className={`h-full rounded-full ${bar.color}`} style={{ width: bar.w }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.artworkType === 'wealthmate-app' && (
          <div className="mt-3.5 space-y-2.5">
            <div className="flex items-center justify-between rounded-xl bg-[#171614] px-3.5 py-2.5 text-white">
              <div>
                <p className="text-[10px] text-white/65">Personal Finance</p>
                <p className="font-display text-base font-bold text-[#FCD869]">
                  Firebase Synced
                </p>
              </div>
              <span className="font-mono text-[10px] text-white/80">Auth · DB</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white/85 px-3 py-2">
                <p className="text-[10px] text-[#6B645C]">Income</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[#1E5631]">Tracked</p>
              </div>
              <div className="rounded-xl bg-white/85 px-3 py-2">
                <p className="text-[10px] text-[#6B645C]">Expenses</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[#9A5218]">Categorized</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const { projects, contact, education, experience, about } = PORTFOLIO_CONFIG;
  const [selectedCategory, setSelectedCategory] = useState<ProjectFilterValue>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const revealGridRef = useRef<HTMLDivElement>(null);

  const visibleProjects = filterProjects(projects, selectedCategory);
  const linkedInUrl = contact.socials.find((s) => s.label === 'LinkedIn')?.href;
  const primaryEducation = education[0];
  const primaryExperience = experience[0];

  // Subtle Apple-style scroll-expanding reveal on the Projects showcase container
  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const el = revealGridRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progressed = vh - rect.top;
      const normalized = Math.min(1, Math.max(0, progressed / (vh * 0.72)));
      setScrollProgress(normalized);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  const reveal = computeAppleRevealMetrics(reducedMotion ? 1 : scrollProgress, 3);
  const gentleScale = reducedMotion ? 1 : Number((0.94 + (reveal.frameScale - 0.86) * (0.06 / 0.14)).toFixed(4));

  return (
    <section
      id="projects"
      className="relative w-full border-t border-[#ECE8E0] bg-[#FDFCFA] py-16 sm:py-22 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Header + Category Filter Tabs */}
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9A5218]">
              Work, Skills &amp; Background
            </p>
            <h2
              className="mt-2.5 font-display text-[clamp(1.75rem,3.2vw,2.65rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#171614]"
              style={{ textWrap: 'balance' }}
            >
              Projects I have built and the skills behind them.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E] sm:text-base">
              Practical applications across blockchain, machine learning, NLP, full-stack web development, and Power BI data visualization.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F2EFE9] p-1"
          >
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18] ${
                    isSelected
                      ? 'bg-white text-[#171614] shadow-xs'
                      : 'text-[#57534E] hover:text-[#171614]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Apple-Style Scroll-Expanding 12 / (6 + 6) Projects Showcase */}
        <div
          ref={revealGridRef}
          data-testid="projects-grid"
          data-reveal-scale={gentleScale.toFixed(2)}
          style={{
            transform: reducedMotion ? 'none' : `scale(${gentleScale})`,
          }}
          className="mt-10 grid grid-cols-1 gap-6 transition-transform duration-200 ease-out will-change-transform lg:mt-12 lg:grid-cols-12"
        >
          {visibleProjects.map((project, index) => {
            const isLeadFeature = selectedCategory === 'All' && index === 0;

            return (
              <article
                key={project.id}
                className={`group overflow-hidden rounded-2xl glass-surface transition-all duration-200 hover:-translate-y-1 hover:border-[#E5D3B3] ${
                  isLeadFeature ? 'lg:col-span-12' : 'lg:col-span-6'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  aria-label={`Inspect project details for ${project.title}`}
                  className={`flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C25E18] ${
                    isLeadFeature ? 'lg:grid lg:grid-cols-12 lg:items-stretch' : ''
                  }`}
                >
                  <div
                    className={`w-full overflow-hidden ${
                      isLeadFeature
                        ? 'aspect-[16/10] border-b border-[#ECE8E0] lg:col-span-6 lg:aspect-auto lg:min-h-[290px] lg:border-r lg:border-b-0'
                        : 'aspect-[16/10] border-b border-[#ECE8E0]'
                    }`}
                  >
                    <ProjectStudioArtwork project={project} />
                  </div>

                  <div
                    className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
                      isLeadFeature ? 'lg:col-span-6 lg:p-8' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-medium text-[#78716C]">
                          <span>{project.category}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono tabular-nums">{project.year}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{project.role}</span>
                        </p>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#78716C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C25E18]" />
                      </div>

                      <h3 className="mt-2.5 font-display text-xl font-bold tracking-tight text-[#171614] sm:text-2xl">
                        {project.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#EFECE6] pt-3.5">
                      <p className="text-xs font-medium text-[#9A5218]">{project.metrics}</p>
                      <p className="mt-1 text-xs text-[#78716C]">{project.stack.join(' · ')}</p>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {/* Concise Recruiter Dossier: All LinkedIn Credentials, Internship, Education & Technical Skills in One Compact Row */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12">
          {/* Education + Internship Column */}
          <div className="flex flex-col gap-5 lg:col-span-6">
            {primaryExperience && (
              <div className="rounded-2xl glass-surface p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9A5218]">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Internship Experience</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#171614]">
                  {primaryExperience.company} — Intern
                </h3>
                <p className="mt-1 font-mono text-xs text-[#6B645C] tabular-nums">
                  {primaryExperience.period} · {primaryExperience.location}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                  {primaryExperience.summary}
                </p>
              </div>
            )}

            {primaryEducation && (
              <div className="rounded-2xl glass-surface-warm p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9A5218]">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Education</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#171614]">
                  {primaryEducation.institution}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#3F3B36]">
                  {primaryEducation.degree}
                </p>
                <p className="mt-1 font-mono text-xs text-[#6B645C] tabular-nums">
                  {primaryEducation.period} · {primaryEducation.location}
                </p>
              </div>
            )}
          </div>

          {/* Complete Technical Skills + Core Recruiter Strengths Column */}
          <div className="rounded-2xl glass-surface p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9A5218]">
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Technical Stack &amp; Core Strengths</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#171614]">
                Recruiter Quick-Scan
              </h3>

              <div className="mt-4 divide-y divide-[#ECE8E0]">
                <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <span className="text-xs font-semibold text-[#171614] shrink-0">Top Skills</span>
                  <span className="text-sm text-[#57534E] sm:text-right">
                    Microsoft Power BI · Visual Studio Code · Data Visualization
                  </span>
                </div>
                {about.skillGroups.map((group) => (
                  <div
                    key={group.label}
                    className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <span className="text-xs font-semibold text-[#171614] shrink-0">
                      {group.label}
                    </span>
                    <span className="text-sm text-[#57534E] sm:text-right">
                      {group.items.join(' · ')}
                    </span>
                  </div>
                ))}
                <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <span className="text-xs font-semibold text-[#171614] shrink-0">Strengths</span>
                  <span className="text-sm text-[#57534E] sm:text-right">
                    Continuous Learning · Problem-Solving · Teamwork · Communication
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 border-t border-[#ECE8E0] pt-3.5 text-xs text-[#6B645C]">
              Open to entry-level software engineering roles, full-stack development opportunities, and meaningful project collaborations.
            </p>
          </div>
        </div>
      </div>

      {/* Project Detail Lightbox Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FDFCFA] shadow-[0_32px_90px_rgba(0,0,0,0.34)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#ECE8E0] bg-[#FDFCFA]/90 px-5 py-3.5 backdrop-blur-md sm:px-6 sm:py-4">
              <p className="text-xs font-medium text-[#78716C]">
                {activeProject.category} · {activeProject.year} · {activeProject.role}
              </p>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#171614] hover:bg-[#F2EFE9] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C25E18]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#ECE8E0]">
              <ProjectStudioArtwork project={activeProject} />
            </div>

            <div className="p-5 sm:p-8">
              <h3
                id="project-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-[#171614] sm:text-3xl"
              >
                {activeProject.title}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-[#9A5218]">
                {activeProject.subtitle}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#171614]">The Challenge</h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {activeProject.challenge}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#171614]">The Solution</h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    {activeProject.outcome}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-[#ECE8E0] pt-5">
                <p className="text-xs font-semibold text-[#171614]">Key Highlights &amp; Stack</p>
                <p className="mt-1.5 text-sm font-medium text-[#9A5218]">
                  {activeProject.metrics}
                </p>
                <p className="mt-1.5 text-xs text-[#6B645C]">
                  {activeProject.stack.join(' · ')}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  onClick={() => setActiveProject(null)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#171614] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2E2B27] whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Ask About This Project</span>
                </a>
                {linkedInUrl && (
                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#DFDBD3] bg-white px-5 py-2.5 text-xs font-semibold text-[#171614] transition-colors hover:bg-[#F5F2EC] whitespace-nowrap shrink-0"
                  >
                    <span>Connect on LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
