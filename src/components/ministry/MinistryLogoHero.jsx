export default function MinistryLogoHero({ logo, title }) {
  if (!logo) return null;
  return (
    <section aria-label={title} className="w-full bg-calm-ink py-8 sm:py-12 px-5 mb-10">
      <img
        src={logo}
        alt={title}
        className="mx-auto w-full max-w-sm sm:max-w-md max-h-64 sm:max-h-80 object-contain"
        onError={event => { event.currentTarget.closest('section').hidden = true; }}
      />
    </section>
  );
}