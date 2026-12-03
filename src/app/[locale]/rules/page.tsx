import { setRequestLocale } from "next-intl/server";
import LegalDocument from "@/components/LegalDocument";

export default async function RulesPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <LegalDocument
            namespace="Rules"
            sections={["respect", "yours", "content", "critique", "spam", "accounts", "report"]}
        />
    );
}