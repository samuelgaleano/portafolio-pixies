import Link from 'next/link';
import { t } from '@/i18n';
import { site } from '@/data/site';
import { paginasServicio, rutaServicio } from '@/data/servicios-paginas';
import Pending from '@/components/ui/Pending';
import LiveStatus from '@/components/fx/LiveStatus';
import PixelGlyph from '@/components/ui/PixelGlyph';
import Parallax from '@/components/fx/Parallax';

const isReal = (v: string) => Boolean(v) && !v.startsWith('[COMPLETAR');

// prefetch={false} en TODO el pie: sale en todas las páginas y Next precargaba cada enlace
// visible (2 peticiones por enlace), gastando la cuota gratuita y disparando ráfagas.
export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      {/* línea CTA grande (patrón de cierre; el formulario vive en #contacto) */}
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-baseline justify-between gap-4 px-4 pt-14 sm:px-6">
        <p className="font-display text-[clamp(1.5rem,3.2vw,2.5rem)] font-semibold text-ink">{t.footer.ctaLine}</p>
        <Link prefetch={false}
          href="/#contacto"
          className="rounded-(--radius-s) press bg-signal px-5 py-2.5 font-semibold text-void transition hover:brightness-110"
        >
          {t.footer.ctaAction}
        </Link>
      </div>

      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 py-14 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="font-display text-lg font-bold">
            pixies <span className="font-mono text-[0.7rem] font-normal tracking-[0.06em] text-dim">design group</span>
          </p>
          <p className="mt-2 text-sm text-dim">{t.footer.tagline}</p>
          <PixelGlyph name="spark" className="mt-6 text-[9px] text-pixel-soft/40" />
        </div>
        {/* min-h-11 en los enlaces: área táctil cómoda (el gap-2 ya no basta en móvil).
            grupo-y-marketing (2026-09-21): las dos divisiones son los destinos principales; el
            ingeniero queda como enlace secundario (es el respaldo de Web, no un par del grupo). */}
        <nav aria-label={t.footer.navLabel} className="flex flex-col text-sm">
          <Link prefetch={false} href="/#inicio" className="flex min-h-11 items-center text-dim transition-colors hover:text-ink">
            {t.footer.navHome}
          </Link>
          <Link prefetch={false} href="/web" className="flex min-h-11 items-center text-dim transition-colors hover:text-ink">
            Pixies Digital Web Design
          </Link>
          <Link prefetch={false} href="/marketing" className="flex min-h-11 items-center text-dim transition-colors hover:text-ink">
            Pixies Creative
          </Link>
          <Link prefetch={false} href="/samuel" className="flex min-h-11 items-center text-dim transition-colors hover:text-ink">
            {t.nav.engineer}
          </Link>
          <Link prefetch={false} href="/#contacto" className="flex min-h-11 items-center text-dim transition-colors hover:text-ink">
            {t.footer.navContact}
          </Link>
        </nav>
        <div className="flex flex-col items-start gap-1 font-mono text-xs text-dim">
          {/* solo enlaces reales; el estado pendiente va diseñado, no en corchetes */}
          {(
            [
              ['github', site.social.github],
              ['linkedin', site.social.linkedin],
              ['instagram', site.social.instagram],
            ] as const
          )
            .filter(([, url]) => isReal(url))
            .map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="link-draw tap-pad hover:text-ink">
                {label} →
              </a>
            ))}
          {isReal(site.email) ? (
            <a href={`mailto:${site.email}`} className="link-draw tap-pad hover:text-ink">
              {site.email}
            </a>
          ) : (
            <>
              <Pending>{t.footer.pendingSocial}</Pending>
              <Link prefetch={false} href="/#contacto" className="text-pixel-soft hover:underline">
                {t.footer.writeUs}
              </Link>
            </>
          )}
        </div>
      </div>

      {/* enlazado interno: cada servicio a un clic desde cualquier página */}
      <nav aria-label="Servicios" className="mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-6">
        <Link prefetch={false} href="/servicios" className="link-draw tap-pad font-mono text-xs text-ink">
          Todos los servicios →
        </Link>
        <ul className="mt-3 flex flex-wrap gap-x-5">
          {paginasServicio.map((p) => (
            <li key={p.slug}>
              <Link prefetch={false} href={rutaServicio(p)} className="flex min-h-11 items-center text-xs text-dim transition-colors hover:text-ink">
                {p.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* barra de estado viva (spec capa-viva: reloj BOG + disponibilidad) */}
      <div className="border-t border-line/60">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <LiveStatus />
          <p className="font-mono text-xs text-dim">{t.footer.madeBy}</p>
        </div>
      </div>

      {/* wordmark recortado por el borde (referencia WAIRK): tinta sutil sobre void.
          Con deriva GSAP: "emerge" un poco al llegar al final de la página. */}
      <div className="overflow-hidden" aria-hidden="true">
        <Parallax speed={16} className="block">
          <span className="footer-wordmark mx-auto block w-full max-w-[1200px] px-4 text-center font-display font-bold sm:px-6">
            PIXIES
          </span>
        </Parallax>
      </div>
    </footer>
  );
}
