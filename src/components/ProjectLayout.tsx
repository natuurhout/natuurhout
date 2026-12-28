import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import PhotoLightbox from "@/components/PhotoLightbox";
import { QUOTE_HREF } from "@/lib/navigation";
import type { ProjectProduct, Realisatie } from "@/lib/realisaties";

type Photo = { src: string; alt: string };
type NavLink = { href: string; rel: "prev" | "next"; title: string };

/*
 * One layout for every customer project (realisatie), old and new: the lead
 * photo beside the title and description, links to the products used, then
 * the other photos. Each photo opens in a pop-up viewer (PhotoLightbox).
 */
export type ProjectVideo = { src: string; poster: string; title: string; width: number; height: number };

export default function ProjectLayout({
  title,
  label = "Omschrijving",
  description,
  products,
  photos,
  nav = [],
  more = [],
  video,
  rootProps,
}: {
  title: string;
  /** Heading above the description. */
  label?: string;
  description: React.ReactNode;
  products: ProjectProduct[];
  photos: Photo[];
  nav?: NavLink[];
  /** Other projects, shown as small thumbnails above the link to the overview. */
  more?: Realisatie[];
  /** A short film of the job (public/video/), under the photos; plays only when clicked. */
  video?: ProjectVideo;
  /** Attributes for the outer element (the migration audit's content root). */
  rootProps?: Record<string, string>;
}) {
  const [hero, ...rest] = photos;

  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-14" {...rootProps}>
      <nav aria-label="Kruimelpad" className="text-sm text-ink/60">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-accent-deep">Home</Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href="/onze-realisaties/" className="hover:text-accent-deep">Realisaties</Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-ink">{title}</li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        {hero && (
          <a href={hero.src} data-lightbox-index={0} className="group relative block aspect-[4/3] cursor-zoom-in overflow-hidden rounded-card bg-brand-soft/50">
            <Image
              src={hero.src}
              alt={hero.alt}
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </a>
        )}
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-deep">
            <span aria-hidden className="h-px w-8 bg-accent" />
            Realisatie
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <h2 className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">{label}</h2>
          <div className="mt-2 space-y-4 leading-7 text-ink/75 [&_a]:font-medium [&_a]:text-accent-deep [&_a:hover]:text-ink">
            {description}
          </div>

          {products.length > 0 && (
            <div className="mt-7">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/55">Gebruikt in dit project</h2>
              <ul className="mt-3 space-y-2">
                {products.map((product) => (
                  <li key={product.href}>
                    <Link
                      href={product.href}
                      className="group flex items-center gap-3 rounded-xl border border-line bg-white p-2 pr-4 transition-colors hover:border-accent"
                    >
                      <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-brand-soft/60">
                        {product.image && <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />}
                      </span>
                      <span className="flex-1 font-semibold text-ink group-hover:text-accent-deep">{product.label}</span>
                      <span className="text-sm font-medium text-accent-deep">Bekijk prijzen</span>
                      <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-accent" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={QUOTE_HREF}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent-deep px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9a520d]"
          >
            Zoiets voor u? Vraag een offerte aan <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {rest.length > 0 && (
        <section aria-labelledby="project-fotos" className="mt-12">
          <h2 id="project-fotos" className="font-display text-2xl font-semibold">Foto&apos;s van het project</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {rest.map((photo, i) => (
              <li key={photo.src}>
                <a href={photo.src} data-lightbox-index={i + 1} className="group relative block aspect-[4/3] cursor-zoom-in overflow-hidden rounded-card bg-brand-soft/50">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {video && (
        <section aria-labelledby="project-video" className="mt-12">
          <h2 id="project-video" className="font-display text-2xl font-semibold">Video van de plaatsing</h2>
          <video
            controls
            playsInline
            preload="none"
            poster={video.poster}
            width={video.width}
            height={video.height}
            className="mt-5 block h-auto max-h-[80vh] w-full max-w-sm rounded-card bg-ink/90"
            aria-label={video.title}
          >
            <source src={video.src} type="video/mp4" />
          </video>
        </section>
      )}

      <nav aria-label="Andere realisaties" className="mt-12 border-t border-line pt-8 text-sm">
        {more.length > 0 && (
          <ul className="mb-8 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {more.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group block">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-card bg-line">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 640px) 200px, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-xs text-ink/70 group-hover:text-accent">
                    {item.title.replace(/^Project /, "")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-ink/60">Benieuwd naar ons ander werk?</p>
          <Link
            href="/onze-realisaties/"
            className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-6 py-3 font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-white/40"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" /> Bekijk alle realisaties
          </Link>
        </div>
        {/* WordPress projects keep their own previous/next links (the audit checks them). */}
        {nav.length > 0 && (
          <div className="mt-8 flex flex-wrap justify-between gap-4">
            {nav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                rel={link.rel}
                className={`group inline-flex max-w-full items-center gap-2 font-medium text-ink/70 hover:text-accent ${
                  link.rel === "next" ? "ml-auto text-right" : ""
                }`}
              >
                {link.rel === "prev" && <ArrowLeft aria-hidden className="h-4 w-4 shrink-0" />}
                <span>
                  <span className="block text-xs font-normal text-ink/50">{link.rel === "prev" ? "Vorige realisatie" : "Volgende realisatie"}</span>
                  {link.title}
                </span>
                {link.rel === "next" && <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />}
              </Link>
            ))}
          </div>
        )}
      </nav>

      <PhotoLightbox photos={photos} />
    </div>
  );
}
