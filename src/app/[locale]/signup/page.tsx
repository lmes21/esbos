import { setRequestLocale } from "next-intl/server";
import SignupForm from "./SignupForm";

export default async function SignupPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
            <SignupForm />
        </main>
    );
}