"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, ExternalLink, FileText, X } from "lucide-react";
import type { EducationDocument } from "@/lib/types";

/**
 * Boutons « Voir le diplôme / le relevé / le certificat » avec une visionneuse
 * PDF intégrée (modale). Le rendu est porté dans `document.body` pour ne pas
 * être rogné par les conteneurs animés (transform / overflow) de la page.
 */
export function EducationDocumentLinks({
  documents,
  title,
}: {
  documents: EducationDocument[];
  title: string;
}) {
  const [active, setActive] = useState<EducationDocument | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!active) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [active]);

  if (!documents.length) return null;

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        {documents.map((doc) => (
          <button
            key={doc.href}
            type="button"
            onClick={() => setActive(doc)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/60 px-2.5 py-1.5 text-xs font-medium text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10 hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <FileText className="h-3.5 w-3.5 shrink-0" />
            {doc.action}
          </button>
        ))}
      </div>

      {active &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
            <div
              aria-hidden
              onClick={() => setActive(null)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative flex h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p id={titleId} className="truncate text-sm font-semibold sm:text-base">
                      {active.label}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {active.issuer ?? title}
                    </p>
                  </div>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setActive(null)}
                  aria-label="Fermer l'aperçu"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative min-h-0 flex-1 bg-muted">
                <iframe
                  src={`${active.href}#view=FitH`}
                  title={active.label}
                  className="h-full w-full"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2.5 sm:px-5">
                <p className="hidden text-xs text-muted-foreground sm:block">
                  Document PDF · {title}
                </p>
                <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                  <a
                    href={active.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium transition-colors hover:bg-muted sm:flex-none"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Nouvel onglet
                  </a>
                  <a
                    href={active.href}
                    download
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:flex-none"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Télécharger
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
