"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function applyStoredTheme() {
    try {
        const t = localStorage.getItem("theme");
        if (t === "dark" || t === "light") {
            document.documentElement.setAttribute("data-theme", t);
        }
    } catch { }
}

export default function ThemeSync() {
    const pathname = usePathname();

    useEffect(() => {
        applyStoredTheme();
    }, [pathname]);

    return null;
}