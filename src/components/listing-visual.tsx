import { cn } from "cn";
import { formatNpr } from "@/lib/format";

type ListingVisualProps = {
  title: string;
  imageUrls?: string[];
  priceNpr?: number | null;
  showPrice?: boolean;
  variant?: 0 | 1 | 2;
  className?: string;
};

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function ExteriorScene() {
  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rf-sky-exterior" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="55%" stopColor="#eff6ff" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#rf-sky-exterior)" />
      <circle cx="652" cy="92" r="38" fill="#fde68a" opacity="0.8" />
      <circle cx="652" cy="92" r="58" fill="#fef3c7" opacity="0.35" />

      <path d="M0 244 L92 170 L176 232 L282 132 L402 246 Z" fill="#cbd5e1" opacity="0.75" />
      <path d="M150 268 L288 148 L430 268 Z" fill="#94a3b8" opacity="0.8" />
      <path d="M288 148 L322 202 L288 184 L254 202 Z" fill="#f8fafc" opacity="0.9" />
      <path d="M380 270 L512 142 L664 270 Z" fill="#64748b" opacity="0.85" />
      <path d="M512 142 L548 200 L512 180 L476 200 Z" fill="#f8fafc" opacity="0.95" />
      <path d="M560 270 L680 178 L800 270 Z" fill="#94a3b8" opacity="0.65" />

      <rect y="294" width="800" height="156" fill="#e2e8f0" />
      <rect y="294" width="800" height="10" fill="#cbd5e1" opacity="0.55" />

      <path d="M96 330 L150 330 L150 290 L96 290 Z" fill="#0f766e" opacity="0.9" />
      <path d="M76 300 L162 300 L119 264 Z" fill="#134e4a" />
      <rect x="112" y="312" width="22" height="18" rx="2" fill="#fef3c7" />

      <rect x="214" y="224" width="304" height="176" rx="6" fill="#ffffff" />
      <rect x="214" y="224" width="304" height="12" fill="#e2e8f0" />
      <path d="M198 230 L366 154 L534 230 Z" fill="#0f766e" />
      <path d="M366 154 L366 230 L534 230 Z" fill="#115e59" />
      <rect x="240" y="258" width="62" height="52" rx="3" fill="#ccfbf1" />
      <rect x="322" y="258" width="62" height="52" rx="3" fill="#ccfbf1" />
      <rect x="404" y="258" width="62" height="52" rx="3" fill="#ccfbf1" />
      <rect x="240" y="258" width="62" height="52" rx="3" fill="none" stroke="#99f6e4" />
      <rect x="322" y="258" width="62" height="52" rx="3" fill="none" stroke="#99f6e4" />
      <rect x="404" y="258" width="62" height="52" rx="3" fill="none" stroke="#99f6e4" />
      <rect x="240" y="336" width="62" height="64" rx="3" fill="#0f766e" opacity="0.92" />
      <rect x="322" y="336" width="62" height="64" rx="3" fill="#e2e8f0" />
      <rect x="404" y="336" width="62" height="64" rx="3" fill="#e2e8f0" />
      <rect x="270" y="364" width="4" height="10" rx="2" fill="#fef3c7" />
      <rect x="352" y="364" width="4" height="10" rx="2" fill="#94a3b8" />
      <rect x="434" y="364" width="4" height="10" rx="2" fill="#94a3b8" />

      <rect x="566" y="286" width="170" height="114" rx="5" fill="#ffffff" />
      <path d="M550 292 L650 234 L752 292 Z" fill="#334155" />
      <rect x="588" y="314" width="36" height="34" rx="2" fill="#ccfbf1" />
      <rect x="640" y="314" width="36" height="34" rx="2" fill="#ccfbf1" />
      <rect x="692" y="314" width="26" height="86" rx="2" fill="#0f766e" opacity="0.85" />

      <g fill="#0f766e">
        <rect x="64" y="342" width="6" height="46" rx="3" />
        <circle cx="67" cy="334" r="24" opacity="0.9" />
        <circle cx="48" cy="346" r="16" opacity="0.75" />
        <circle cx="86" cy="346" r="16" opacity="0.75" />
      </g>
      <g fill="#134e4a" opacity="0.8">
        <rect x="744" y="346" width="5" height="42" rx="2.5" />
        <circle cx="746" cy="338" r="20" />
        <circle cx="732" cy="348" r="13" />
        <circle cx="760" cy="348" r="13" />
      </g>

      <path d="M352 450 L360 400 L440 400 L448 450 Z" fill="#cbd5e1" />
      <path d="M0 412 C150 396 230 424 330 412 C430 400 540 420 800 402 L800 450 L0 450 Z" fill="#cbd5e1" opacity="0.55" />
    </svg>
  );
}

function InteriorScene() {
  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rf-wall-interior" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#eef2f7" />
        </linearGradient>
        <linearGradient id="rf-view-interior" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="100%" stopColor="#f0fdfa" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#rf-wall-interior)" />
      <rect y="326" width="800" height="124" fill="#dbe3ec" />
      <rect y="326" width="800" height="8" fill="#cbd5e1" />

      <rect x="430" y="54" width="292" height="232" rx="8" fill="url(#rf-view-interior)" stroke="#cbd5e1" strokeWidth="6" />
      <circle cx="660" cy="104" r="24" fill="#fde68a" opacity="0.85" />
      <path d="M430 226 L520 150 L606 226 Z" fill="#94a3b8" />
      <path d="M520 150 L544 186 L520 172 L496 186 Z" fill="#f8fafc" />
      <path d="M570 238 L668 132 L766 238 Z" fill="#64748b" opacity="0.8" />
      <path d="M668 132 L694 174 L668 158 L642 174 Z" fill="#f8fafc" />
      <path d="M430 244 L540 190 L640 244 Z" fill="#0f766e" opacity="0.28" />
      <rect x="430" y="250" width="292" height="36" fill="#0f766e" opacity="0.14" />
      <rect x="570" y="54" width="8" height="232" fill="#e2e8f0" />
      <rect x="430" y="164" width="292" height="8" fill="#e2e8f0" />

      <rect x="70" y="286" width="292" height="104" rx="10" fill="#ffffff" />
      <rect x="70" y="250" width="292" height="44" rx="8" fill="#0f766e" opacity="0.92" />
      <rect x="92" y="268" width="104" height="52" rx="8" fill="#ccfbf1" />
      <rect x="208" y="268" width="104" height="52" rx="8" fill="#ccfbf1" />
      <rect x="70" y="320" width="292" height="70" rx="8" fill="#f1f5f9" />
      <rect x="70" y="320" width="292" height="12" fill="#0f766e" opacity="0.22" />
      <rect x="84" y="358" width="70" height="16" rx="6" fill="#ffffff" opacity="0.9" />
      <rect x="166" y="358" width="70" height="16" rx="6" fill="#ffffff" opacity="0.9" />
      <rect x="248" y="358" width="70" height="16" rx="6" fill="#ffffff" opacity="0.9" />

      <rect x="46" y="390" width="338" height="10" rx="5" fill="#94a3b8" opacity="0.35" />

      <rect x="398" y="310" width="86" height="8" rx="4" fill="#0f172a" opacity="0.7" />
      <rect x="410" y="318" width="6" height="46" rx="3" fill="#475569" />
      <rect x="466" y="318" width="6" height="46" rx="3" fill="#475569" />
      <rect x="430" y="288" width="34" height="22" rx="3" fill="#0f766e" opacity="0.8" />
      <rect x="440" y="274" width="14" height="16" rx="3" fill="#fef3c7" />
      <path d="M436 310 L452 292 L468 310 Z" fill="#f8fafc" opacity="0.9" />

      <g>
        <rect x="620" y="360" width="46" height="38" rx="6" fill="#0f766e" />
        <rect x="630" y="340" width="26" height="24" rx="4" fill="#115e59" />
        <path d="M643 340 C620 316 606 306 600 294" stroke="#0f766e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M643 340 C666 318 680 310 688 296" stroke="#0f766e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="598" cy="290" rx="20" ry="12" transform="rotate(-28 598 290)" fill="#14b8a6" />
        <ellipse cx="690" cy="292" rx="20" ry="12" transform="rotate(28 690 292)" fill="#0d9488" />
        <ellipse cx="643" cy="316" rx="18" ry="11" fill="#14b8a6" opacity="0.9" />
      </g>

      <rect x="556" y="76" width="88" height="62" rx="4" fill="#ffffff" stroke="#cbd5e1" />
      <path d="M566 122 L594 96 L622 122 Z" fill="#0f766e" opacity="0.65" />
      <circle cx="622" cy="94" r="7" fill="#fbbf24" />

      <rect x="70" y="404" width="430" height="46" rx="23" fill="#cbd5e1" opacity="0.45" />
    </svg>
  );
}

function TerraceScene() {
  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rf-sky-terrace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="60%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#f8fafc" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#rf-sky-terrace)" />
      <circle cx="128" cy="94" r="34" fill="#fde68a" opacity="0.9" />
      <circle cx="128" cy="94" r="52" fill="#fef3c7" opacity="0.35" />

      <path d="M0 232 L112 150 L212 224 L342 116 L470 236 Z" fill="#cbd5e1" opacity="0.8" />
      <path d="M292 254 L430 128 L580 254 Z" fill="#94a3b8" opacity="0.8" />
      <path d="M430 128 L462 184 L430 166 L398 184 Z" fill="#f8fafc" />
      <path d="M520 254 L642 146 L800 254 Z" fill="#64748b" opacity="0.7" />
      <path d="M642 146 L672 194 L642 176 L612 194 Z" fill="#f8fafc" />

      <rect y="276" width="800" height="174" fill="#e2e8f0" />
      <rect y="276" width="800" height="12" fill="#cbd5e1" />

      <g fill="#0f766e">
        <rect x="42" y="216" width="7" height="60" rx="3.5" />
        <circle cx="45" cy="208" r="24" opacity="0.9" />
        <circle cx="24" cy="222" r="16" opacity="0.7" />
        <circle cx="66" cy="222" r="16" opacity="0.7" />
      </g>
      <g fill="#134e4a" opacity="0.85">
        <rect x="744" y="220" width="6" height="56" rx="3" />
        <circle cx="747" cy="212" r="22" />
        <circle cx="728" cy="224" r="14" />
        <circle cx="766" cy="224" r="14" />
      </g>

      <g stroke="#0f766e" strokeWidth="5" strokeLinecap="round" opacity="0.9">
        <line x1="0" y1="326" x2="800" y2="326" />
        <line x1="70" y1="326" x2="70" y2="392" />
        <line x1="150" y1="326" x2="150" y2="392" />
        <line x1="230" y1="326" x2="230" y2="392" />
        <line x1="310" y1="326" x2="310" y2="392" />
        <line x1="390" y1="326" x2="390" y2="392" />
        <line x1="470" y1="326" x2="470" y2="392" />
        <line x1="550" y1="326" x2="550" y2="392" />
        <line x1="630" y1="326" x2="630" y2="392" />
        <line x1="710" y1="326" x2="710" y2="392" />
      </g>

      <rect x="310" y="364" width="190" height="10" rx="5" fill="#0f172a" opacity="0.72" />
      <rect x="326" y="374" width="8" height="42" rx="4" fill="#475569" />
      <rect x="476" y="374" width="8" height="42" rx="4" fill="#475569" />
      <rect x="370" y="340" width="70" height="8" rx="4" fill="#ffffff" opacity="0.9" />
      <rect x="392" y="326" width="26" height="18" rx="3" fill="#0f766e" opacity="0.8" />

      <g fill="#ffffff" stroke="#cbd5e1">
        <rect x="220" y="352" width="62" height="10" rx="5" />
        <rect x="228" y="362" width="8" height="48" rx="4" />
        <rect x="266" y="362" width="8" height="48" rx="4" />
        <rect x="220" y="320" width="62" height="34" rx="8" />
        <rect x="228" y="330" width="46" height="16" rx="4" fill="#0f766e" opacity="0.2" />
      </g>
      <g fill="#ffffff" stroke="#cbd5e1">
        <rect x="528" y="352" width="62" height="10" rx="5" />
        <rect x="536" y="362" width="8" height="48" rx="4" />
        <rect x="574" y="362" width="8" height="48" rx="4" />
        <rect x="528" y="320" width="62" height="34" rx="8" />
        <rect x="536" y="330" width="46" height="16" rx="4" fill="#0f766e" opacity="0.2" />
      </g>

      <g>
        <rect x="660" y="382" width="54" height="30" rx="5" fill="#0f766e" />
        <rect x="672" y="354" width="30" height="30" rx="4" fill="#115e59" />
        <path d="M687 354 C664 330 650 320 644 306" stroke="#0f766e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M687 354 C710 332 724 324 732 310" stroke="#0f766e" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="642" cy="302" rx="19" ry="11" transform="rotate(-28 642 302)" fill="#14b8a6" />
        <ellipse cx="734" cy="306" rx="19" ry="11" transform="rotate(28 734 306)" fill="#0d9488" />
        <ellipse cx="687" cy="330" rx="17" ry="10" fill="#14b8a6" opacity="0.9" />
      </g>

      <g fill="#fbbf24">
        <circle cx="96" cy="272" r="4" />
        <circle cx="176" cy="262" r="4" />
        <circle cx="256" cy="272" r="4" />
        <circle cx="336" cy="262" r="4" />
        <circle cx="416" cy="272" r="4" />
        <circle cx="496" cy="262" r="4" />
        <circle cx="576" cy="272" r="4" />
        <circle cx="656" cy="262" r="4" />
        <circle cx="736" cy="272" r="4" />
      </g>
      <path d="M96 272 C160 244 220 288 284 260 C348 232 408 288 472 258 C536 228 596 288 660 260 C704 240 728 260 736 272" stroke="#fbbf24" strokeWidth="1.5" fill="none" opacity="0.5" />
    </svg>
  );
}

const SCENES = [ExteriorScene, InteriorScene, TerraceScene];

export function ListingVisual({
  title,
  imageUrls = [],
  priceNpr,
  showPrice = true,
  variant,
  className,
}: ListingVisualProps) {
  const image = imageUrls.find(Boolean);
  const sceneIndex = variant ?? (hashString(title) % SCENES.length);
  const Scene = SCENES[sceneIndex] ?? ExteriorScene;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-slate-200/70 bg-slate-100",
        className
      )}
    >
      {image ? (
        // Arbitrary remote and inline data URLs are intentionally supported here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <Scene />
      )}

      {showPrice && priceNpr != null ? (
        <span className="absolute bottom-3 right-3 rounded-lg border border-slate-200/80 bg-white/95 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-slate-800 shadow-sm backdrop-blur-sm">
          {formatNpr(priceNpr)}/mo
        </span>
      ) : null}
    </div>
  );
}
