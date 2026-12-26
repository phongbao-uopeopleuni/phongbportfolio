/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {Menu, Moon, Sun, X} from 'lucide-react';
import {Link, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {I18nProvider, useI18n} from './i18n';
import {SHOWCASE_ENABLED} from './features/showcase/enabled';
import {Backdrop, PortraitCircuit} from './components/Backdrop';
import Lightbox from './components/Lightbox';
import heroProfileBundled from './assets/hero/profile.webp?url';

/** Duong dan trong public/ phai kem Vite base, neu khong se vo tren GitHub Pages. */
export function publicUrl(path: string): string {
  const clean = path.startsWith('/') ? path.slice(1) : path;
  return `${import.meta.env.BASE_URL}${clean}`;
}

const cvUrl = publicUrl(`/${encodeURIComponent('1. PhongBCV_Updated.pdf')}`);
const heroProfileFallback = publicUrl(
  `/images/hero/${encodeURIComponent('pic 1.jpg')}`,
);

const canvaDesigns = Array.from({length: 13}, (_, index) => ({
  number: index + 1,
  src: `/images/projects/canvathietke/${index + 1}.webp`,
}));

/* ------------------------------------------------------------------ */
/* Nen tang dung chung                                                  */
/* ------------------------------------------------------------------ */

/** 1120px noi dung + 16px le hai ben. */
const WRAP = 'mx-auto w-full max-w-[1152px] px-4';

const MonoLabel = ({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) => (
  <p
    className={`font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted ${className}`}
  >
    {children}
  </p>
);

const Tags = ({items}: {items: string[]}) => (
  <ul className="flex list-none flex-wrap gap-1.5">
    {items.map((tag) => (
      <li
        key={tag}
        className="rounded-full bg-surface px-2.5 py-[3px] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-muted"
      >
        {tag}
      </li>
    ))}
  </ul>
);

/** Theme sang/toi. Gia tri ban dau do script trong index.html dat truoc khi ve. */
function useTheme() {
  const [dark, setDark] = useState(
    () => document.documentElement.getAttribute('data-theme') === 'dark',
  );

  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      const root = document.documentElement;
      if (next) root.setAttribute('data-theme', 'dark');
      else root.removeAttribute('data-theme');
      try {
        localStorage.setItem('theme', next ? 'dark' : 'light');
      } catch {
        /* localStorage bi chan — van doi duoc theme trong phien nay */
      }
      return next;
    });
  }, []);

  return {dark, toggle};
}

/* ------------------------------------------------------------------ */
/* Header                                                               */
/* ------------------------------------------------------------------ */

const SECTION_IDS = ['projects', 'works', 'timeline', 'contact'] as const;

const Header = () => {
  const {locale, setLocale, t} = useI18n();
  const {dark, toggle} = useTheme();
  const {pathname} = useLocation();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  const onHome = pathname === '/';

  /* Lam sang muc nav theo phan dang xem. Chi chay o trang chu. */
  useEffect(() => {
    if (!onHome) {
      setActive('');
      return;
    }
    const nodes = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (n): n is HTMLElement => Boolean(n),
    );
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      {rootMargin: '-45% 0px -50% 0px'},
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  /* Vuot qua nguong desktop thi dong sheet.
     Nut mo/dong bi an bang CSS tu 768px tro len, nen neu giu trang thai mo
     thi sheet se ket lai giua man hinh ma khong con cach nao tat. */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => {
      if (mq.matches) setOpen(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const items = [
    {id: 'projects', label: t.nav.projects},
    {id: 'works', label: t.nav.works},
    {id: 'timeline', label: t.nav.timeline},
    {id: 'contact', label: t.nav.contact},
  ];

  /* Tu /album, lien ket phai quay ve trang chu kem hash. */
  const hrefFor = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  const langBtn = (on: boolean) =>
    `px-1 font-mono text-xs ${on ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`;

  const sheetLink =
    'block rounded-xl px-4 py-3 font-medium text-ink no-underline hover:bg-surface';

  return (
    <header className="sticky top-4 z-50">
      <div className={WRAP}>
        <div className="header-bar relative grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-full border border-line pl-6 pr-3 max-md:grid-cols-[1fr_auto] max-md:pl-5 max-md:pr-2">
          <Link
            to="/"
            className="flex min-h-11 flex-col justify-center justify-self-start leading-tight no-underline"
          >
            <span className="text-base font-semibold tracking-[-0.01em] text-ink">
              {t.nav.brand}
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted max-[419px]:hidden">
              {t.nav.brandLabel}
            </span>
          </Link>

          <nav className="flex gap-1 rounded-full bg-surface p-1 max-md:hidden">
            {items.map((item) =>
              onHome ? (
                <a
                  key={item.id}
                  href={hrefFor(item.id)}
                  aria-current={active === item.id ? 'true' : undefined}
                  className={`rounded-full px-4 py-2 text-sm font-medium no-underline transition-colors max-lg:px-3 ${
                    active === item.id
                      ? 'bg-raised text-ink shadow-card'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.id}
                  to={hrefFor(item.id)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-muted no-underline transition-colors hover:text-ink max-lg:px-3"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <p className="px-2 font-mono text-xs text-muted">
              <button
                type="button"
                onClick={() => setLocale('vi')}
                className={langBtn(locale === 'vi')}
                aria-pressed={locale === 'vi'}
              >
                VI
              </button>
              <span aria-hidden="true"> / </span>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={langBtn(locale === 'en')}
                aria-pressed={locale === 'en'}
              >
                EN
              </button>
            </p>

            <button
              type="button"
              onClick={toggle}
              aria-label={dark ? t.nav.themeToLight : t.nav.themeToDark}
              className="grid h-11 w-11 place-items-center rounded-full border border-line bg-raised text-ink"
            >
              {dark ? (
                <Sun size={18} aria-hidden="true" />
              ) : (
                <Moon size={18} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-sheet"
              aria-label={open ? t.nav.menuClose : t.nav.menuOpen}
              className="hidden h-11 w-11 place-items-center rounded-full border border-line bg-raised text-ink max-md:grid"
            >
              {open ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
            </button>
          </div>

          {open ? (
            <div
              id="mobile-sheet"
              className="absolute inset-x-0 top-[72px] rounded-card border border-line bg-raised p-2 shadow-card md:hidden"
            >
              {items.map((item) =>
                onHome ? (
                  <a
                    key={item.id}
                    href={hrefFor(item.id)}
                    onClick={() => setOpen(false)}
                    className={sheetLink}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.id}
                    to={hrefFor(item.id)}
                    onClick={() => setOpen(false)}
                    className={sheetLink}
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};

/* ------------------------------------------------------------------ */
/* Khung section dung chung cho 01-04                                   */
/* ------------------------------------------------------------------ */

const CARD =
  'rounded-section border border-line bg-panel p-12 max-lg:p-10 max-md:rounded-card max-md:p-5';
const ITEM = 'rounded-card border border-line bg-raised shadow-card';

/** Khung mau quanh anh cua the. Mau lay tu class tone-* cua the cha. */
const Stage = ({src, full = false}: {src: string; full?: boolean}) => (
  <div className={`stage ${full ? 'stage-full' : ''}`}>
    <img
      src={publicUrl(src)}
      alt=""
      loading="lazy"
      decoding="async"
      className="stage-media aspect-[16/10] w-full object-cover object-left-top"
    />
  </div>
);

/** Dong hanh dong cuoi the. Mui ten cuoi chuoi tach rieng de truot khi tro chuot. */
const GoLine = ({text}: {text: string}) => {
  const [, label, arrow] = /^(.*?)\s*([→↗]?)$/.exec(text) ?? ['', text, ''];
  return (
    <p className="mt-auto pt-1 text-[15px] font-semibold">
      {label}
      {arrow ? (
        <>
          {' '}
          <span className={`go ${arrow === '↗' ? 'go-out' : ''}`}>{arrow}</span>
        </>
      ) : null}
    </p>
  );
};

/** Ghi vi tri con tro vao the dang tro de vien sang chay theo (xem .fx::after). */
const trackGlow = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const card = (e.target as Element).closest<HTMLElement>('.fx');
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - box.left}px`);
  card.style.setProperty('--my', `${e.clientY - box.top}px`);
};

const PillLink = ({
  children,
  href,
  to,
}: {
  children: ReactNode;
  href?: string;
  to?: string;
}) => {
  const cls =
    'inline-flex min-h-11 flex-none items-center whitespace-nowrap rounded-full border border-line bg-raised px-[18px] font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink no-underline hover:border-muted';
  return to ? (
    <Link to={to} className={cls}>
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  );
};

const Section = ({
  id,
  index,
  label,
  title,
  desc,
  pill,
  children,
}: {
  id: string;
  index: string;
  label: string;
  title: string;
  desc: string;
  pill?: ReactNode;
  children: ReactNode;
}) => (
  <section
    id={id}
    aria-labelledby={`h-${id}`}
    className={`${CARD} bus mt-8 max-md:mt-6`}
  >
    <div className="mb-8 flex items-end justify-between gap-6 max-md:flex-col max-md:items-start">
      <div className="min-w-0">
        <p className="font-mono text-sm font-medium text-accent">{index}</p>
        <MonoLabel className="mt-2">{label}</MonoLabel>
        <h2
          id={`h-${id}`}
          className="my-1.5 text-[clamp(28px,3.5vw,40px)] font-bold leading-[1.15] tracking-[-0.015em]"
        >
          {title}
        </h2>
        <p className="max-w-[60ch] text-muted">{desc}</p>
      </div>
      {pill}
    </div>
    {children}
  </section>
);

/* ------------------------------------------------------------------ */
/* Hero                                                                 */
/* ------------------------------------------------------------------ */

const TEXT_LINK =
  'border-b border-line pb-px text-ink no-underline hover:border-ink';

const Hero = () => {
  const {t} = useI18n();
  const [src, setSrc] = useState(heroProfileBundled);

  const stats = [
    {value: t.hero.statStudents, label: t.metrics.students, tone: 'tone-orange'},
    {value: t.hero.statData, label: t.metrics.dataPoints, tone: 'tone-blue'},
    {value: t.hero.statTime, label: t.metrics.timeOpt, tone: 'tone-teal'},
  ];

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="mt-8 grid grid-cols-[7fr_5fr] items-center gap-12 overflow-hidden rounded-section border border-line bg-panel p-16 max-lg:gap-8 max-lg:p-10 max-md:grid-cols-1 max-md:rounded-card max-md:px-5 max-md:py-6"
    >
      <div className="min-w-0">
        <MonoLabel>{t.hero.eyebrow}</MonoLabel>
        <h1
          id="hero-title"
          className="mb-5 mt-4 text-[clamp(40px,6vw,64px)] font-bold leading-[1.05] tracking-[-0.02em]"
        >
          {t.hero.h1}
        </h1>
        <p className="max-w-[34em] text-xl leading-[1.5] text-muted max-md:text-lg">
          {t.hero.lead}
        </p>

        <div className="mb-5 mt-8 flex flex-wrap gap-3">
          <a
            href="#projects"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-accent-ink no-underline cta"
          >
            {t.hero.ctaProjects}
          </a>
          <a
            href={cvUrl}
            download
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-raised px-6 text-[15px] font-semibold text-ink no-underline hover:border-muted"
          >
            {t.hero.ctaCv}
          </a>
        </div>

        <p className="text-sm text-muted">
          <a
            href={t.projects.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={TEXT_LINK}
          >
            GitHub ↗
          </a>
          {' · '}
          <a href={`mailto:${t.contact.email}`} className={TEXT_LINK}>
            Email
          </a>
          {' · '}
          <a
            href={t.footer.links[1].href}
            target="_blank"
            rel="noopener noreferrer"
            className={TEXT_LINK}
          >
            Facebook ↗
          </a>
        </p>

        <ul className="mt-8 grid list-none grid-cols-3 gap-4 border-t border-line pt-6">
          {stats.map((s) => (
            <li key={s.label} className={s.tone}>
              <span className="tone-text block text-[34px] font-bold leading-tight tracking-[-0.02em] max-md:text-[24px]">
                {s.value}
              </span>
              <span className="mt-1 block font-mono text-[11px] uppercase leading-[1.4] tracking-[0.08em] text-muted max-md:text-[10.5px] max-md:tracking-[0.04em]">
                {s.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <figure className="portrait m-0 w-full max-w-[380px] justify-self-end max-md:order-first max-md:max-w-[128px] max-md:justify-self-start">
        <PortraitCircuit />
        <img
          src={src}
          alt={t.hero.portraitAlt}
          onError={() =>
            setSrc((c) => (c === heroProfileFallback ? c : heroProfileFallback))
          }
          className="aspect-[4/5] w-full rounded-card bg-surface object-cover max-md:aspect-square max-md:object-top"
        />
      </figure>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 01 Du an                                                             */
/* ------------------------------------------------------------------ */

const ProjectsSection = () => {
  const {t} = useI18n();

  return (
    <Section
      id="projects"
      index={t.projects.index}
      label={t.projects.label}
      title={t.projects.title}
      desc={t.projects.desc}
      pill={<PillLink href={t.projects.githubUrl}>{t.projects.pill}</PillLink>}
    >
      <div
        className="grid grid-cols-2 gap-5 max-md:grid-cols-1"
        onPointerMove={trackGlow}
      >
        {t.projects.cards.map((card, i) => {
          /* The dau la du an chinh: chiem ca hang, anh lon ben trai. */
          const lead = i === 0;
          const cls = `fx reveal tone-${card.tone} p-3 text-ink no-underline ${ITEM} ${
            lead
              ? 'col-span-2 grid grid-cols-[58%_1fr] gap-8 max-lg:grid-cols-2 max-md:col-span-1 max-md:flex max-md:flex-col max-md:gap-3'
              : 'flex flex-col gap-3'
          }`;
          const body = (
            <>
              <Stage src={card.image} full={lead} />
              <div
                className={`flex flex-1 flex-col gap-2.5 px-2 pb-2 ${
                  lead ? 'justify-center md:py-4 md:pr-6' : ''
                }`}
              >
                <MonoLabel className="tone-text">{card.category}</MonoLabel>
                <h3
                  className={`text-balance font-semibold leading-[1.25] tracking-[-0.01em] ${
                    lead ? 'text-[28px] max-lg:text-2xl' : 'text-xl'
                  }`}
                >
                  {card.title}
                </h3>
                <p className={`text-muted ${lead ? 'md:text-[17px]' : ''}`}>
                  {card.desc}
                </p>
                {'result' in card && card.result ? (
                  <p className="result">
                    <span className="tone-text mb-0.5 block font-mono text-[11px] font-medium uppercase tracking-[0.1em]">
                      {t.projects.resultLabel}
                    </span>
                    {card.result}
                  </p>
                ) : null}
                <Tags items={card.tags} />
                {'link' in card && card.link ? (
                  lead ? (
                    <div className="mt-3">
                      <GoLine text={card.link} />
                    </div>
                  ) : (
                    <GoLine text={card.link} />
                  )
                ) : null}
              </div>
            </>
          );

          return 'href' in card && card.href ? (
            <a
              key={card.title}
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${cls} lift`}
            >
              {body}
            </a>
          ) : (
            <article key={card.title} className={cls}>
              {body}
            </article>
          );
        })}
      </div>
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* 02 Website & san pham khac                                           */
/* ------------------------------------------------------------------ */

const WORK_CARD = `fx reveal lift flex flex-col gap-3 p-3 text-ink no-underline ${ITEM}`;
const WORK_BODY = 'flex flex-1 flex-col gap-2.5 px-2 pb-2';

const WorksSection = () => {
  const {t} = useI18n();
  const [design, setDesign] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  /* Bo qua du an con dung ten mien tam; se hien lai khi co ten mien that. */
  const works = t.projects.works.filter((w) => !w.wip);
  const thumbs = [1, 5, 9];

  const items = canvaDesigns.map((d) => ({
    src: publicUrl(d.src),
    alt: `${t.canvaAlbum.designAlt} ${String(d.number).padStart(2, '0')}`,
  }));

  return (
    <Section
      id="works"
      index={t.projects.worksIndex}
      label={`// ${t.projects.worksKicker}`}
      title={t.projects.worksTitle}
      desc={t.projects.worksNote}
    >
      <div
        className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-md:grid-cols-1"
        onPointerMove={trackGlow}
      >
        {works.map((w) => {
          const body = (
            <>
              {w.image && <Stage src={w.image} />}
              <div className={WORK_BODY}>
                <MonoLabel className="tone-text">{w.type}</MonoLabel>
                <h3 className="text-xl font-semibold leading-[1.3] tracking-[-0.01em]">
                  {w.name}
                </h3>
                <p className="text-muted">{w.role}</p>
                <div className="max-md:hidden">
                  <Tags items={w.stack} />
                </div>
                <GoLine
                  text={w.to ? `${t.projects.worksTry} →` : `${t.projects.worksLive} ↗`}
                />
              </div>
            </>
          );

          const cls = `${WORK_CARD} tone-${w.tone ?? 'orange'}`;

          return w.to ? (
            <Link key={w.name} to={w.to} className={cls}>
              {body}
            </Link>
          ) : (
            <a
              key={w.name}
              href={w.url}
              target="_blank"
              rel="noopener noreferrer"
              className={cls}
            >
              {body}
            </a>
          );
        })}

        <button
          type="button"
          ref={opener}
          onClick={() => setDesign(0)}
          className={`${WORK_CARD} tone-rose text-left`}
        >
          <div className="stage">
            <div className="stage-media grid aspect-[16/10] w-full grid-cols-[2fr_1fr] grid-rows-2 gap-1.5 overflow-hidden">
              {thumbs.map((n, i) => (
                <img
                  key={n}
                  src={publicUrl(`/images/projects/canvathietke/${n}.webp`)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`h-full min-h-0 w-full object-cover object-top ${
                    i === 0 ? 'row-span-2' : ''
                  }`}
                />
              ))}
            </div>
          </div>
          <div className={WORK_BODY}>
            <MonoLabel className="tone-text">{t.projects.canvaCategory}</MonoLabel>
            <h3 className="text-xl font-semibold leading-[1.3] tracking-[-0.01em]">
              {t.projects.canvaTitle}
            </h3>
            <p className="text-muted">{t.projects.canvaDesc}</p>
            <GoLine text={`${t.projects.canvaLink} →`} />
          </div>
        </button>
      </div>

      <Lightbox
        items={items}
        index={design}
        onClose={() => {
          setDesign(null);
          opener.current?.focus();
        }}
        onStep={(d) =>
          setDesign((c) =>
            c === null ? c : (c + d + items.length) % items.length,
          )
        }
        labels={{
          prev: t.canvaAlbum.prevLabel,
          next: t.canvaAlbum.nextLabel,
          close: t.canvaAlbum.closeLabel,
        }}
      />
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* 03 Kinh nghiem & hoc van                                             */
/* ------------------------------------------------------------------ */

const ExperienceSection = () => {
  const {t} = useI18n();

  return (
    <Section
      id="timeline"
      index={t.timeline.index}
      label={t.timeline.label}
      title={t.timeline.title}
      desc={t.timeline.desc}
      pill={<PillLink to="/album">{t.timeline.pill}</PillLink>}
    >
      <ul className="list-none">
        {t.timeline.work.map((job) => (
          <li
            key={job.period}
            className="grid grid-cols-[168px_1fr] gap-6 border-t border-line py-5 first:border-t-0 max-md:grid-cols-1 max-md:gap-1"
          >
            <p className="pt-[3px] font-mono text-[13px] text-muted">
              {job.period}
            </p>
            <div className="min-w-0">
              <h3 className="text-lg font-semibold leading-[1.35]">
                {job.title}
              </h3>
              <p className="text-[15px] text-muted">{job.organization}</p>
              {job.bullets.length > 0 ? (
                <ul className="mt-2.5 list-disc pl-[18px] text-[15px] marker:text-muted">
                  {job.bullets.map((b, i) => (
                    <li key={i} className={i ? 'mt-1.5' : ''}>
                      {b}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid grid-cols-2 gap-10 border-t border-line pt-8 max-md:grid-cols-1">
        <div>
          <h3 className="mb-1 text-lg font-semibold">
            {t.timeline.educationHeading}
          </h3>
          <ul className="list-none">
            {t.timeline.education.map((e) => (
              <li
                key={e.period}
                className="grid grid-cols-[120px_1fr] gap-4 border-t border-line py-3.5 first:border-t-0 max-md:grid-cols-1 max-md:gap-1"
              >
                <p className="pt-[3px] font-mono text-[13px] text-muted">
                  {e.period}
                </p>
                <div className="min-w-0">
                  <h4 className="text-base font-semibold leading-[1.35]">
                    {e.title}
                  </h4>
                  <p className="text-[15px] text-muted">{e.organization}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-1 text-lg font-semibold">
            {t.timeline.awardsHeading}
          </h3>
          <ul className="list-none">
            {t.timeline.awards.map((a) => (
              <li
                key={a.label}
                className="grid grid-cols-[120px_1fr] gap-4 border-t border-line py-3.5 text-[15px] first:border-t-0 max-md:grid-cols-[96px_1fr]"
              >
                <span className="font-mono text-[13px] text-muted">
                  {a.label}
                </span>
                <span>{a.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* 04 Album — dai anh chay                                              */
/* ------------------------------------------------------------------ */

const AlbumStrip = () => {
  const {t} = useI18n();

  /* Dai trang tri nen dung ban thu nho rieng (~16 kB/anh thay vi ~240 kB).
     16 anh la du dai de vong lap khong thay lap lai. */
  const strip = t.album.photos.slice(0, 16);
  const thumb = (src: string) =>
    publicUrl(src.replace('/images/album/', '/images/album/thumbs/'));

  return (
    <Section
      id="album"
      index={t.album.index}
      label={t.album.pageLabel}
      title={t.album.pageTitle}
      desc={t.album.note}
      pill={<PillLink to="/album">{t.album.viewAll}</PillLink>}
    >
      <div className="marquee -mx-12 max-lg:-mx-10 max-md:-mx-5">
        {/* Anh chi de trang tri: noi dung that nam o /album, va day la ban
            nhan doi nen an khoi trinh doc man hinh de khong doc lap hai lan. */}
        <div className="marquee-track" aria-hidden="true">
          {[...strip, ...strip].map((photo, i) => (
            <img
              key={`${photo.src}-${i}`}
              src={thumb(photo.src)}
              alt=""
              loading="lazy"
              decoding="async"
              className="mr-3 h-40 w-auto rounded-media bg-surface object-cover max-md:mr-2 max-md:h-28"
            />
          ))}
        </div>
      </div>
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* 05 Lien he                                                           */
/* ------------------------------------------------------------------ */

const ContactSection = () => {
  const {t} = useI18n();

  return (
    <Section
      id="contact"
      index={t.contact.index}
      label={t.contact.label}
      title={t.contact.title}
      desc={t.contact.description}
    >
      <div
        className="grid grid-cols-2 gap-5 max-md:grid-cols-1"
        onPointerMove={trackGlow}
      >
        {t.contact.cards.map((c, i) => (
          <div
            key={c.title}
            className={`fx reveal tint ${i === 0 ? 'tone-orange' : 'tone-teal'} flex flex-col gap-2.5 p-7 ${ITEM}`}
          >
            <MonoLabel className="tone-text">{c.label}</MonoLabel>
            <h3 className="text-[22px] font-semibold leading-[1.3] tracking-[-0.01em]">
              {c.title}
            </h3>
            <p className="text-muted">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <a
          href={`mailto:${t.contact.email}`}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-accent-ink no-underline cta"
        >
          {t.contact.emailBtn}
        </a>
        {t.contact.phones.map((phone) => (
          <a
            key={phone}
            href={`tel:${phone.replace(/\s/g, '')}`}
            className={TEXT_LINK}
          >
            {phone}
          </a>
        ))}
        <a
          href={t.projects.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={TEXT_LINK}
        >
          {t.contact.github}
        </a>
      </div>
    </Section>
  );
};

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */

const Footer = () => {
  const {t} = useI18n();
  const year = new Date().getFullYear();

  return (
    <div className={WRAP}>
      <footer className="mt-12 flex flex-wrap justify-between gap-4 border-t border-line pb-10 pt-6 text-sm text-muted">
        <p>© {year} Bảo Phong</p>
        <p className="flex flex-wrap gap-x-4 gap-y-2">
          <Link to="/album" className={TEXT_LINK}>
            {t.nav.album}
          </Link>
          {t.footer.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={TEXT_LINK}
            >
              {l.label} ↗
            </a>
          ))}
          <a href={`mailto:${t.contact.email}`} className={TEXT_LINK}>
            Email
          </a>
        </p>
      </footer>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Trang                                                                */
/* ------------------------------------------------------------------ */

const HomePage = () => {
  const {hash} = useLocation();

  /* Den tu /album kem hash: cuon toi dung muc sau khi trang da dung xong. */
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({block: 'start'});
  }, [hash]);

  return (
    <main id="main" className={`${WRAP} pt-8`}>
      <Backdrop />
      <Hero />
      <ProjectsSection />
      <WorksSection />
      <ExperienceSection />
      <AlbumStrip />
      <ContactSection />
    </main>
  );
};

const AlbumPage = lazy(() => import('./pages/AlbumPage'));
const ShowcaseRoutes = lazy(() => import('./features/showcase/ShowcaseRoutes'));

const RouteFallback = () => (
  <div className="grid min-h-[60vh] place-items-center font-mono text-sm text-muted">
    loading…
  </div>
);

const Shell = ({children}: {children: ReactNode}) => {
  const {locale} = useI18n();
  return (
    <div className="min-h-screen">
      <a href="#main" className="skip-link">
        {locale === 'vi' ? 'Bỏ qua đến nội dung chính' : 'Skip to main content'}
      </a>
      <Header />
      {children}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <I18nProvider>
      <Routes>
        <Route
          path="/"
          element={
            <Shell>
              <HomePage />
            </Shell>
          }
        />
        <Route
          path="/album"
          element={
            <Shell>
              <Suspense fallback={<RouteFallback />}>
                <AlbumPage />
              </Suspense>
            </Shell>
          }
        />
        <Route
          path="/showcase/*"
          element={
            SHOWCASE_ENABLED ? (
              <Suspense fallback={<RouteFallback />}>
                <ShowcaseRoutes />
              </Suspense>
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </I18nProvider>
  );
}
