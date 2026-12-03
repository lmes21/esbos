import { setRequestLocale } from "next-intl/server";
import LegalDocument from "@/components/LegalDocument";

export default async function PrivacyPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <LegalDocument
            namespace="Privacy"
            sections={[
                "controller", "data", "purpose", "legal", "recipients",
                "retention", "rights", "minors", "cookies", "changes",
            ]}
        />
    );
}