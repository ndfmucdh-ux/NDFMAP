import { Link } from 'react-router-dom';

/** Full-width photo hero shared by the Crecer, Vivir and Leaders hubs. */
export default function SpaceHero({ image, eyebrow, title, description, backLabel }) {
  return (
    <section className="calm-hero-fixed relative isolate overflow-hidden bg-calm-slate text-calm-paper">
      <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-calm-slate via-calm-slate/65 to-calm-slate/20" />
      <div className="mx-auto flex min-h-[22rem] max-w-6xl flex-col justify-end px-5 pb-10 pt-6 sm:min-h-[28rem] lg:px-10">
        <Link to="/home" className="mb-auto inline-flex min-h-11 w-fit items-center rounded-full bg-calm-slate/40 px-4 text-sm backdrop-blur hover:underline">← {backLabel}</Link>
        <p className="mb-3 text-xs uppercase tracking-widest text-calm-paper/80">{eyebrow}</p>
        <h1 className="font-display text-4xl leading-tight sm:text-6xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-calm-paper/90 sm:text-base">{description}</p>}
      </div>
    </section>
  );
}