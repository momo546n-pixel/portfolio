"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Portrait du hero : cadre arrondi, liseré dégradé violet → fuchsia → cyan,
 * et fondu progressif vers le fond sombre pour que la photo se prolonge
 * naturellement dans le thème du hero.
 * Si aucune photo n'est disponible (ou si le fichier est introuvable),
 * on retombe sur les initiales, sans casser la mise en page.
 */
export function HeroPortrait({
  src,
  alt,
  initials,
}: {
  src?: string | null;
  alt: string;
  initials: string;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className="group relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-500/70 via-fuchsia-500/40 to-cyan-400/40 p-[1.5px] shadow-[0_30px_90px_-25px_rgba(139,92,246,0.75)]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.9rem] bg-[#0b0b14]">
        {showImage ? (
          <Image
            src={src as string}
            alt={alt}
            fill
            priority
            sizes="(max-width: 768px) 78vw, 420px"
            className="object-cover object-[50%_30%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_50%_35%,rgba(139,92,246,0.4),rgba(11,11,20,0.9)_65%)] text-white">
            <span className="text-6xl font-extrabold tracking-tight">{initials}</span>
            <span className="text-[10px] uppercase tracking-[0.35em] text-white/40">
              Photo de profil
            </span>
          </div>
        )}

        {/* Teinte violette discrète + fondu bas pour fondre la photo dans le hero */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#09090f_2%,rgba(9,9,15,0.65)_18%,rgba(9,9,15,0.15)_42%,transparent_65%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(167,139,250,0.22),transparent_55%)] mix-blend-screen"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(139,92,246,0.22),transparent_45%,rgba(217,70,239,0.08))] mix-blend-soft-light"
        />
        {/* Reflet / bord intérieur */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[1.9rem] ring-1 ring-inset ring-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"
        />
      </div>
    </div>
  );
}
