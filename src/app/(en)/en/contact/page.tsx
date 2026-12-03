'use client';
import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getStoredUtm } from "@/lib/utm";
import { sendEvent } from "@/lib/analytics";
import { CONTACT_METHODS, CONTACT_PAGE, CONTACT_TOPICS } from "@/data/en/copy";

const INPUT_CLASS =
  "rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-red-600 focus:outline-none";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function EnContactPage() {
  const router = useRouter();
  const [topics, setTopics] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [horseName, setHorseName] = useState("");
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [deadline, setDeadline] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [contactMethod, setContactMethod] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [agree, setAgree] = useState(false);
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");

  const startedRef = useRef(false);
  const handleFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    sendEvent("contact_form_start", { form: "en_contact" });
  };

  const toggleTopic = (item: string) =>
    setTopics((prev) => (prev.includes(item) ? prev.filter((t) => t !== item) : [...prev, item]));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "submitting") return;

    // ブラウザ標準の入力チェックは端末の言語で出るため、ここで英語のメッセージを出す
    if (topics.length === 0) return setFormError(CONTACT_PAGE.errorTopic);
    if (!name.trim()) return setFormError(CONTACT_PAGE.errorName);
    if (!EMAIL_PATTERN.test(email.trim())) return setFormError(CONTACT_PAGE.errorEmail);
    if (!country.trim()) return setFormError(CONTACT_PAGE.errorCountry);
    if (!message.trim()) return setFormError(CONTACT_PAGE.errorMessage);
    if (referenceUrl.trim() && !isHttpUrl(referenceUrl.trim())) return setFormError(CONTACT_PAGE.errorUrl);
    if (!agree) return setFormError(CONTACT_PAGE.errorAgree);
    setFormError("");
    setStatus("submitting");

    try {
      const res = await fetch("/api/contact/en-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topics,
          name,
          email,
          horseName,
          country,
          message,
          deadline,
          referenceUrl,
          contactMethod,
          website,
          agree,
          utm: getStoredUtm(),
        }),
      });
      if (!res.ok) throw new Error("submit_failed");

      sendEvent("contact_form_submit", { form: "en_contact", topics: topics.join(", ") });
      router.push("/en/contact/thanks");
    } catch {
      setStatus("error");
    }
  };

  const labelClass = "text-sm font-semibold text-gray-800";

  return (
    <main className="min-h-screen bg-gray-50 pb-20 pt-28">
      <div className="mx-auto max-w-[600px] px-4">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{CONTACT_PAGE.h1}</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">{CONTACT_PAGE.lead}</p>

        <form noValidate onSubmit={handleSubmit} onFocus={handleFormStart} className="mt-8 flex flex-col gap-6">
          <fieldset className="flex flex-col gap-2">
            <legend className={labelClass}>
              {CONTACT_PAGE.topicLabel} <span className="text-red-600">{CONTACT_PAGE.required}</span>
            </legend>
            <span className="text-xs text-gray-500">{CONTACT_PAGE.topicHint}</span>
            <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CONTACT_TOPICS.map((item) => (
                <label key={item} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={topics.includes(item)}
                    onChange={() => toggleTopic(item)}
                    className="h-4 w-4"
                  />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.nameLabel} <span className="text-red-600">{CONTACT_PAGE.required}</span>
            </span>
            <input
              type="text"
              maxLength={100}
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.emailLabel} <span className="text-red-600">{CONTACT_PAGE.required}</span>
            </span>
            <input
              type="email"
              maxLength={200}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.countryLabel} <span className="text-red-600">{CONTACT_PAGE.required}</span>
            </span>
            <input
              type="text"
              maxLength={100}
              autoComplete="country-name"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.horseLabel} <span className="text-gray-500">({CONTACT_PAGE.optional})</span>
            </span>
            <input
              type="text"
              maxLength={120}
              value={horseName}
              onChange={(event) => setHorseName(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.messageLabel} <span className="text-red-600">{CONTACT_PAGE.required}</span>
            </span>
            <textarea
              rows={6}
              maxLength={5000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={INPUT_CLASS}
            />
            <span className="text-xs text-gray-500">{CONTACT_PAGE.messageHint}</span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.deadlineLabel} <span className="text-gray-500">({CONTACT_PAGE.optional})</span>
            </span>
            <input
              type="text"
              maxLength={100}
              placeholder={CONTACT_PAGE.deadlinePlaceholder}
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.referenceLabel} <span className="text-gray-500">({CONTACT_PAGE.optional})</span>
            </span>
            <input
              type="url"
              maxLength={500}
              placeholder="https://"
              value={referenceUrl}
              onChange={(event) => setReferenceUrl(event.target.value)}
              className={INPUT_CLASS}
            />
            <span className="text-xs text-gray-500">{CONTACT_PAGE.referenceHint}</span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>
              {CONTACT_PAGE.methodLabel} <span className="text-gray-500">({CONTACT_PAGE.optional})</span>
            </span>
            <select
              value={contactMethod}
              onChange={(event) => setContactMethod(event.target.value)}
              className={`${INPUT_CLASS} bg-white`}
            >
              <option value="">{CONTACT_PAGE.methodPlaceholder}</option>
              {CONTACT_METHODS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          {/* 自動送信対策。人には見えない欄で、入力があれば送信を破棄する。 */}
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
          </div>

          <label className="flex items-start gap-2 border-t border-gray-200 pt-6 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={agree}
              onChange={(event) => setAgree(event.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              {CONTACT_PAGE.agree}{" "}
              <Link href="/en/privacy" target="_blank" className="underline">
                {CONTACT_PAGE.agreeLink}
              </Link>
              . <span className="text-red-600">{CONTACT_PAGE.required}</span>
            </span>
          </label>

          {formError && (
            <p role="alert" className="text-sm text-red-600">
              {formError}
            </p>
          )}
          {status === "error" && <p className="text-sm text-red-600">{CONTACT_PAGE.error}</p>}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="rounded-full bg-red-600 py-4 text-base font-bold text-white transition-all duration-200 ease-out hover:scale-[1.02] disabled:opacity-60"
          >
            {status === "submitting" ? CONTACT_PAGE.submitting : CONTACT_PAGE.submit}
          </button>
        </form>
      </div>
    </main>
  );
}
