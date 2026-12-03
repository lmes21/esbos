import { getTranslations } from "next-intl/server";
import { CONTACT_EMAIL, OWNER_NAME } from "@/lib/site";

type Props = { namespace: "Privacy" | "Rules"; sections: readonly string[] };

export default async function LegalDocument({ namespace, sections }: Props) {
    const t = await getTranslations(namespace);
    const values = { owner: OWNER_NAME, email: CONTACT_EMAIL };

    return (
        <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
            <header className="space-y-1">
                <h1 className="text-3xl font-bold">{t("title")}</h1>
                <p className="text-sm text-neutral-500">{t("updated")}</p>
            </header>

            {sections.map((key) => (
                <section key={key} className="space-y-2">
                    <h2 className="text-lg font-semibold">{t(`${key}.title`)}</h2>
                    <p className="whitespace-pre-line text-neutral-800">{t(`${key}.body`, values)}</p>
                </section>
            ))}
        </main>
    );
}