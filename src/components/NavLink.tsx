"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Link } from "@/i18n/navigation";

export default function NavLink({ href, children }: { href: string; children: ReactNode }) {
    const pathname = usePathname().replace(/^\/(es|ca)(?=\/|$)/, "") || "/";
    const active = pathname === href || pathname.startsWith(`${href}/`);

    return (
        <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={
                active
                    ? "text-accent underline decoration-2 underline-offset-8"
                    : "hover:text-accent"
            }
        >
            {children}
        </Link>
    );
}