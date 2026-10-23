import { Link } from "react-router-dom";
import SpaceFrame from "@/components/remodel/SpaceFrame";
import { useLanguage } from "@/context/LanguageContext";
import { POLICY_UPDATED, POLICY_INTRO, POLICY_SECTIONS, POLICY_CONTACT } from "@/data/privacyPolicy";

export default function PrivacyPolicy() {
  const { lang } = useLanguage();
  const l = lang === "en" ? "en" : "es";
  const contact = POLICY_CONTACT[l];
  return (
    <SpaceFrame title="Política de Privacidad" titleEn="Privacy Policy" eyebrow="Nación de Fe Michigan" eyebrowEn="Nación de Fe Michigan"
      description={`Última actualización: ${POLICY_UPDATED.es}`} descriptionEn={`Last updated: ${POLICY_UPDATED.en}`}>
      <article className="mx-auto max-w-3xl px-5 pb-16 font-body text-calm-ink lg:px-10">
        <p className="text-[15px] leading-relaxed">{POLICY_INTRO[l]}</p>
        {POLICY_SECTIONS.map((section, i) => (
          <section key={i} className="mt-9">
            <h2 className="font-heading text-xl font-bold">{section[l].title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-calm-muted">
              {section[l].items.map((item, j) => <li key={j}>{item}</li>)}
            </ul>
          </section>
        ))}
        <section className="mt-9 rounded-2xl border border-calm-line bg-calm-paper p-5">
          <h2 className="font-heading text-xl font-bold">{contact.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-calm-muted">{contact.text}</p>
          <Link to="/campus" className="mt-3 inline-flex min-h-11 items-center font-semibold text-calm-sage hover:underline">
            {l === "en" ? "Find Us →" : "Encuéntranos →"}
          </Link>
        </section>
      </article>
    </SpaceFrame>
  );
}