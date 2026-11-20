/** Minimal black-and-white photo hero: only the page title. Shared by every hub and sub page. */
export default function SpaceHero({ image, title }) {
  return (
    <section className="calm-hero-fixed veritas-hero relative isolate overflow-hidden bg-black text-[#FAF5EB]">
      <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover [filter:grayscale(1)_contrast(1.1)_brightness(0.55)]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/55 to-black/20" />
      <div className="mx-auto flex min-h-[13rem] max-w-6xl flex-col items-center justify-end text-center px-5 pb-8 pt-6 sm:min-h-[18rem] lg:px-10">
        <h1 className="font-display text-5xl font-medium leading-none text-[#D9B972] sm:text-7xl">{title}</h1>
      </div>
    </section>
  );
}