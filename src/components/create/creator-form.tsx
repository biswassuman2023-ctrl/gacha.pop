"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/landing/reveal";
import { content, createPageContent } from "@/lib/content";
import { saveDraftGacha } from "@/lib/gacha-draft";
import { MessageField, type MessageDraft } from "@/components/create/message-field";
import { AddMessageRow } from "@/components/create/add-message-row";

const { messages: messageRules, title: titleRules } = createPageContent;

export function CreatorForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [messages, setMessages] = useState<MessageDraft[]>(() =>
    messageRules.initialLabels.map((label, i) => ({
      id: `initial-${i}`,
      label,
      text: "",
    })),
  );
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const canAddMore = messages.length < messageRules.max;

  const titleError =
    showErrors && title.trim().length === 0
      ? titleRules.requiredError
      : undefined;

  const messageErrors = messages.map((m) =>
    showErrors && m.text.trim().length === 0
      ? messageRules.emptyError
      : undefined,
  );

  function handleAdd() {
    if (messages.length >= messageRules.max) return;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `msg-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id, label: messageRules.metadataPlaceholder, text: "" },
    ]);
    setLastAddedId(id);
  }

  function handleRemove(id: string) {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }

  function handleChange(id: string, text: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text } : m)),
    );
  }

  function handleLabelChange(id: string, label: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, label } : m)),
    );
  }

  function handlePreview() {
    const titleValid = title.trim().length > 0;
    const messagesValid = messages.every((m) => m.text.trim().length > 0);

    if (!titleValid || !messagesValid) {
      setShowErrors(true);
      return;
    }

    // No backend yet: hand the creator's current edits to the preview page
    // via sessionStorage. Once Supabase exists this becomes an insert that
    // returns a real id, and the preview reads by that id instead.
    saveDraftGacha({
      id: "draft",
      title: title.trim(),
      messages: messages.map((m) => ({
        id: m.id,
        label: m.label,
        text: m.text.trim(),
      })),
    });

    router.push("/preview");
  }

  return (
    <Reveal>
      <main className="bg-page min-h-dvh px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto w-full max-w-[640px]">
          <Link
            data-reveal
            href="/"
            prefetch={false}
            className="text-pink font-display inline-flex items-center gap-1.5 text-[13px] font-bold tracking-[0.22em] uppercase"
          >
            <span aria-hidden>&larr;</span>
            {content.brand}
          </Link>

          <h1
            data-reveal
            className="text-ink font-display mt-4 max-w-[18ch] text-[clamp(1.75rem,4.2vw,2.5rem)] leading-[1.15] font-extrabold tracking-[-0.015em]"
          >
            {createPageContent.heading}
          </h1>

          <p
            data-reveal
            className="text-ink/65 font-body mt-3 max-w-[46ch] text-[15.5px] leading-[1.6]"
          >
            {createPageContent.subheading}
          </p>

          <div data-reveal className="mt-9 sm:mt-11">
            <label
              htmlFor="gacha-title"
              className="text-ink font-body text-[13.5px] font-bold"
            >
              {titleRules.label}
            </label>
            <input
              id="gacha-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={titleRules.placeholder}
              maxLength={titleRules.maxLength}
              aria-invalid={Boolean(titleError)}
              className="border-ink/15 bg-surface text-ink font-body focus:border-pink/60 mt-2 block w-full rounded-2xl border px-4 py-3 text-[15.5px] outline-none transition-colors placeholder:text-ink/35"
            />
            {titleError && (
              <p
                className="text-pink font-body mt-1.5 text-[12.5px]"
                aria-live="polite"
              >
                {titleError}
              </p>
            )}
          </div>

          <div data-reveal className="mt-10 sm:mt-12">
            <div className="flex items-baseline justify-between">
              <p className="text-ink font-body text-[13.5px] font-bold">
                {messageRules.label}
              </p>
              <p className="text-ink/45 font-body text-[13px] tabular-nums">
                {messages.length}/{messageRules.max}
              </p>
            </div>

            {/* The chain: each capsule hangs off a numbered circle, threaded
                to the next by a single line. The open link at the end - a
                dashed circle - is where the next capsule would join. */}
            <div className="mt-5">
              {messages.map((m, i) => (
                <MessageField
                  key={m.id}
                  index={i}
                  label={m.label}
                  value={m.text}
                  error={messageErrors[i]}
                  canRemove={messages.length > messageRules.min}
                  showConnector={i < messages.length - 1 || canAddMore}
                  justAdded={m.id === lastAddedId}
                  onLabelChange={(label) => handleLabelChange(m.id, label)}
                  onChange={(text) => handleChange(m.id, text)}
                  onRemove={() => handleRemove(m.id)}
                />
              ))}
              {canAddMore && <AddMessageRow onAdd={handleAdd} />}
            </div>
          </div>

          <div
            data-reveal
            className="border-ink/12 mt-10 flex items-center justify-end gap-6 border-t pt-8 sm:mt-12"
          >
            <button
              type="button"
              onClick={() => router.push("/")}
              className="text-ink/55 hover:text-ink font-display text-[14px] font-bold transition-colors"
            >
              {createPageContent.back}
            </button>
            <button
              type="button"
              onClick={handlePreview}
              className="border-line bg-pink text-ink-solid font-display focus-visible:outline-blue inline-flex h-[52px] items-center justify-center rounded-full border-2 px-8 text-[15px] font-bold shadow-[0_3px_0_var(--color-line)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_0_var(--color-line)] focus-visible:outline-2 focus-visible:outline-offset-[3px] active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_2px_0_var(--color-line)]"
            >
              {createPageContent.preview}
            </button>
          </div>
        </div>
      </main>
    </Reveal>
  );
}
