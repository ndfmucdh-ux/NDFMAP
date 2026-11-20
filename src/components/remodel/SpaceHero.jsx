import { Link } from 'react-router-dom';

/** Black-and-white photo hero (Veritas style) shared by the Crecer, Vivir and Leaders hubs. */
export default function SpaceHero({ image, eyebrow, title, description, backLabel }) {
  return (
    <section className="calm-hero-fixed veritas-hero relative isolate overflow-hidden bg-black text-[#FAF5EB]">
      <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover [filter:grayscale(1)_contrast(1.1)_brightness(0.55)]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/20" />
      <div className="mx-auto flex min-h-[20rem] max-w-6xl flex-col justify-end px-5 pb-10 pt-6 sm:min-h-[26rem] lg:px-10">
        <Link to="/home" className="mb-auto inline-flex min-h-11 w-fit items-center rounded-full border border-white/25 bg-black/40 px-4 text-sm backdrop-blur hover:border-calm-gold">← {backLabel}</Link>
        <p className="mb-3 font-cinzel text-[11px] font-semibold uppercase tracking-[0.35em] text-calm-gold">{eyebrow}</p>
        <h1 className="font-display text-4xl font-medium leading-tight sm:text-6xl">{title}</h1>
        <span className="mt-4 block h-px w-16 bg-calm-gold/70" aria-hidden="true" />
        {description && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#FAF5EB]/85 sm:text-base">{description}</p>}
      </div>
    </section>
  );
}