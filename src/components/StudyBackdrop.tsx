export function StudyBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#faf6f2]"
    >
      {/* Subtle warm watercolor washes matching a calm study notebook aesthetic */}
      <div
        className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-55 blur-3xl"
        style={{ background: 'radial-gradient(circle, #f7dbe4 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-28 h-[460px] w-[460px] rounded-full opacity-45 blur-3xl"
        style={{ background: 'radial-gradient(circle, #dce9fb 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-32 left-1/3 h-[420px] w-[520px] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, #d9efe2 0%, transparent 72%)' }}
      />

      {/* Delicate line-art study desk illustration (very low contrast behind scrim) */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full object-cover opacity-[0.38]"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Window light beams */}
        <path d="M120 0H380L260 440H20L120 0Z" fill="#f3e9dc" fillOpacity="0.55" />
        <path d="M410 0H610L490 440H290L410 0Z" fill="#f3e9dc" fillOpacity="0.35" />

        {/* Subtle acoustic waveform curves */}
        <path
          d="M-40 610 C180 540, 320 680, 560 610 C800 540, 980 690, 1240 600 C1340 565, 1410 590, 1480 610"
          stroke="#d9c6b6"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <path
          d="M-40 650 C200 720, 380 570, 620 645 C860 720, 1060 565, 1280 640 C1360 668, 1420 655, 1480 640"
          stroke="#d2c3b7"
          strokeWidth="1.2"
        />

        {/* Minimalist stacked books silhouette (bottom-left) */}
        <g stroke="#c8b7a8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="64" y="758" width="168" height="28" rx="6" fill="#f5ede4" />
          <line x1="88" y1="772" x2="210" y2="772" strokeOpacity="0.5" />
          <rect x="78" y="730" width="144" height="28" rx="6" fill="#fbf4ed" />
          <line x1="98" y1="744" x2="196" y2="744" strokeOpacity="0.5" />
          {/* Coffee mug silhouette */}
          <path d="M254 740H296V772C296 780 289 786 281 786H269C261 786 254 780 254 772V740Z" fill="#f7efe6" />
          <path d="M296 749H305C311 749 314 753 314 759C314 765 311 769 305 769H296" />
          <path d="M268 728C268 722 273 722 273 716" strokeOpacity="0.55" />
          <path d="M281 728C281 722 286 722 286 716" strokeOpacity="0.55" />
        </g>

        {/* Minimalist headphones & open notebook (top-right / bottom-right) */}
        <g stroke="#c3b4a7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1230 165C1230 124 1263 92 1304 92C1345 92 1378 124 1378 165" />
          <rect x="1219" y="158" width="22" height="44" rx="10" fill="#f2e7dc" />
          <rect x="1367" y="158" width="22" height="44" rx="10" fill="#f2e7dc" />

          {/* Open notebook */}
          <path d="M1136 746C1170 734 1208 738 1236 752C1264 738 1302 734 1336 746V816C1302 804 1264 808 1236 822C1208 808 1170 804 1136 816V746Z" fill="#fcf7f2" />
          <line x1="1236" y1="752" x2="1236" y2="822" strokeOpacity="0.65" />
          <line x1="1158" y1="768" x2="1214" y2="764" strokeOpacity="0.45" />
          <line x1="1158" y1="784" x2="1214" y2="780" strokeOpacity="0.45" />
          <line x1="1258" y1="764" x2="1314" y2="768" strokeOpacity="0.45" />
          <line x1="1258" y1="780" x2="1314" y2="784" strokeOpacity="0.45" />
        </g>

        {/* Subtle botanical leaf accent */}
        <g stroke="#b7c6b9" strokeWidth="1.4" strokeLinecap="round">
          <path d="M1370 430C1345 390 1320 365 1295 340" />
          <path d="M1344 395C1358 378 1372 372 1384 374C1376 388 1362 396 1344 395Z" fill="#e5efe7" />
          <path d="M1325 372C1310 358 1306 344 1309 332C1322 339 1329 354 1325 372Z" fill="#e5efe7" />
          <path d="M1308 354C1294 348 1282 349 1272 356C1284 364 1296 364 1308 354Z" fill="#e5efe7" />
        </g>
      </svg>

      {/* Soft translucent scrim to guarantee crisp text contrast */}
      <div className="absolute inset-0 bg-[#fffdfa]/62" />
    </div>
  );
}
