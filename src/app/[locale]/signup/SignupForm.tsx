"use client";

import { useActionState, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass, inputClass } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { signup, type AuthState } from "@/lib/auth/actions";
import { ResendConfirmation } from "@/components/auth/ResendConfirmation";

const initial: AuthState = { status: "idle" };

export default function SignupForm() {
  const t = useTranslations("Auth");
  const [state, formAction, pending] = useActionState(signup, initial);
  const values = state.status === "error" ? state.values : undefined;
  const emailRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [mismatch, setMismatch] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  function checkEmails() {
    const a = emailRef.current;
    const b = confirmRef.current;
    if (!a || !b) return;
    const differ =
      b.value !== "" &&
      a.value.trim().toLowerCase() !== b.value.trim().toLowerCase();
    b.setCustomValidity(differ ? t("errors.emailMismatch") : "");
    setMismatch(differ);
  }

  if (state.status === "success") {
    return (
      <div role="status" className="space-y-2 text-center">
        <h1 className="font-display text-4xl uppercase tracking-tight">
          {t("signup.successTitle")}
        </h1>
        <p className="text-muted">{t("signup.successText")}</p>
        {sentEmail && <ResendConfirmation email={sentEmail} />}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={() => setSentEmail(emailRef.current?.value.trim() ?? "")}
      className="space-y-4"
    >
      <h1 className="font-display text-4xl uppercase tracking-tight">
        {t("signup.title")}
      </h1>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {t(`errors.${state.error}`)}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="displayName" className="text-sm font-medium">
          {t("signup.displayName")}
        </label>
        <input
          id="displayName"
          name="displayName"
          required
          maxLength={60}
          autoComplete="name"
          defaultValue={values?.displayName}
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="username" className="text-sm font-medium">
          {t("signup.username")}
        </label>
        <input
          id="username"
          name="username"
          required
          minLength={3}
          maxLength={20}
          pattern="[a-zA-Z0-9_]{3,20}"
          autoComplete="username"
          defaultValue={values?.username}
          className={inputClass}
        />
        <p className="text-xs text-muted">{t("signup.usernameHint")}</p>
      </div>

      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium">
          {t("signup.email")}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          ref={emailRef}
          onChange={checkEmails}
          defaultValue={values?.email}
          className={inputClass}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="emailConfirm" className="text-sm font-medium">
          {t("signup.emailConfirm")}
        </label>
        <input
          id="emailConfirm"
          name="emailConfirm"
          type="email"
          required
          autoComplete="off"
          ref={confirmRef}
          onChange={checkEmails}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          aria-invalid={mismatch || undefined}
          aria-describedby={mismatch ? "emailConfirm-error" : undefined}
          defaultValue={
            state.status === "error" && state.error !== "emailMismatch"
              ? values?.email
              : ""
          }
          className={inputClass}
        />
        {mismatch && (
          <p
            id="emailConfirm-error"
            role="alert"
            className="text-xs font-medium text-accent"
          >
            {t("errors.emailMismatch")}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="text-sm font-medium">
          {t("signup.password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          className={inputClass}
        />
        <p className="text-xs text-muted">{t("signup.passwordHint")}</p>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="ageConfirmed" required className="mt-1" />
        <span>{t("signup.ageConfirmed")}</span>
      </label>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="acceptTerms" required className="mt-1" />
        <span>
          {t.rich("signup.acceptTerms", {
            rules: (chunks) => (
              <Link
                href="/rules"
                target="_blank"
                className="font-medium text-accent underline"
              >
                {chunks}
              </Link>
            ),
            privacy: (chunks) => (
              <Link
                href="/privacy"
                target="_blank"
                className="font-medium text-accent underline"
              >
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>

      <button type="submit" disabled={pending} className={buttonClass}>
        {t("signup.submit")}
      </button>

      <p className="text-center text-sm text-muted">
        {t("signup.haveAccount")}{" "}
        <Link href="/login" className="font-medium text-accent underline">
          {t("signup.goLogin")}
        </Link>
      </p>
    </form>
  );
}