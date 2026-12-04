export default function CartoonRobot() {
  return (
    <div className="relative mx-auto flex w-full max-w-md items-center justify-center select-none">
      {/* Ambient Deep-Violet & Orange Aura */}
      <div
        className="pointer-events-none absolute inset-12 rounded-full bg-gradient-to-tr from-brand-500/45 to-accent-500/35 blur-3xl animate-pulse"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 360 390"
        className="robot-body-float relative h-auto w-full max-w-[360px] drop-shadow-[0_26px_40px_rgba(10,4,30,0.55)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Cute animated Vetri360 AI Robot with headphones blinking and waving hello"
      >
        <defs>
          {/* Glossy 3D White Head */}
          <radialGradient id="chibiHead" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#F5F3FF" />
            <stop offset="88%" stopColor="#DDD6FE" />
            <stop offset="100%" stopColor="#A78BFA" />
          </radialGradient>

          {/* Glossy 3D White Body & Limbs */}
          <radialGradient id="chibiBody" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#EDE9FE" />
            <stop offset="100%" stopColor="#B8A9F8" />
          </radialGradient>

          {/* Dark Metallic Joint */}
          <linearGradient id="darkJoint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#0F0728" />
          </linearGradient>

          {/* Vibrant Orange Accent */}
          <linearGradient id="orangeBand" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="50%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>

          {/* Violet-Orange Eye Iris */}
          <radialGradient id="chibiIris" cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#9A3412" />
          </radialGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="180" cy="364" rx="82" ry="13" fill="#090318" fillOpacity="0.48" />

        {/* Left Chubby Leg & Boot */}
        <g>
          <rect x="134" y="290" width="24" height="32" rx="12" fill="url(#darkJoint)" />
          <rect x="116" y="304" width="54" height="44" rx="22" fill="url(#chibiBody)" />
          <path d="M118 334C118 326 125 322 143 322C161 322 168 326 168 334L168 342C168 346 160 348 143 348C126 348 118 346 118 342Z" fill="url(#orangeBand)" />
          <rect x="122" y="344" width="42" height="6" rx="3" fill="#1E0B3B" />
        </g>

        {/* Right Chubby Leg & Boot */}
        <g>
          <rect x="202" y="290" width="24" height="32" rx="12" fill="url(#darkJoint)" />
          <rect x="190" y="304" width="54" height="44" rx="22" fill="url(#chibiBody)" />
          <path d="M192 334C192 326 199 322 217 322C235 322 242 326 242 334L242 342C242 346 234 348 217 348C200 348 192 346 192 342Z" fill="url(#orangeBand)" />
          <rect x="196" y="344" width="42" height="6" rx="3" fill="#1E0B3B" />
        </g>

        {/* Left Arm (Waving "Hi!" Upward) */}
        <g className="robot-arm-wave">
          <circle cx="122" cy="236" r="13" fill="url(#darkJoint)" />
          <path
            d="M118 234C96 218 82 194 78 168"
            stroke="url(#chibiBody)"
            strokeWidth="26"
            strokeLinecap="round"
          />
          {/* Orange Wrist Ring */}
          <circle cx="84" cy="182" r="14" stroke="url(#orangeBand)" strokeWidth="5" fill="none" />
          {/* Cute Rounded Hand */}
          <circle cx="75" cy="158" r="17" fill="url(#chibiBody)" />
          <circle cx="75" cy="158" r="9" fill="url(#darkJoint)" />
          {/* Waving Motion Lines */}
          <path d="M46 146C41 155 41 166 46 175" stroke="#FB923C" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
          <path d="M36 152C32 158 32 164 36 170" stroke="#FDBA74" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* Right Arm (Resting) */}
        <g>
          <circle cx="238" cy="236" r="13" fill="url(#darkJoint)" />
          <path
            d="M242 234C258 248 266 268 262 286"
            stroke="url(#chibiBody)"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <ellipse cx="261" cy="276" rx="14" ry="5" transform="rotate(-15 261 276)" fill="url(#orangeBand)" />
          <circle cx="259" cy="292" r="16" fill="url(#chibiBody)" />
          <circle cx="259" cy="292" r="8" fill="url(#darkJoint)" />
        </g>

        {/* Chubby Torso */}
        <g>
          <rect x="128" y="214" width="104" height="92" rx="44" fill="url(#chibiBody)" />
          {/* V-Shaped Glowing Collar (Vetri360 V) */}
          <path
            d="M142 220L180 250L218 220C208 214 195 212 180 212C165 212 152 214 142 220Z"
            fill="url(#orangeBand)"
          />
          <circle cx="180" cy="232" r="6" fill="#FFFFFF" fillOpacity="0.9" />
          {/* Torso Highlight */}
          <ellipse cx="158" cy="264" rx="18" ry="12" fill="#FFFFFF" fillOpacity="0.45" transform="rotate(-15 158 264)" />
        </g>

        {/* Animated Bobbing Head + Headphones */}
        <g className="robot-head-bob">
          {/* Neck */}
          <rect x="164" y="200" width="32" height="18" rx="9" fill="url(#darkJoint)" />

          {/* Headphone Top Arch */}
          <path
            d="M78 148C78 72 122 32 180 32C238 32 282 72 282 148"
            stroke="url(#orangeBand)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M84 148C84 78 125 40 180 40C235 40 276 78 276 148"
            stroke="#FED7AA"
            strokeOpacity="0.55"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Big Cute Glossy White Head */}
          <rect
            x="90"
            y="58"
            width="180"
            height="152"
            rx="72"
            fill="url(#chibiHead)"
          />

          {/* Headphone Ear Cups */}
          <rect x="70" y="112" width="24" height="58" rx="12" fill="url(#darkJoint)" />
          <rect x="65" y="122" width="12" height="38" rx="6" fill="url(#orangeBand)" />
          <rect x="266" y="112" width="24" height="58" rx="12" fill="url(#darkJoint)" />
          <rect x="283" y="122" width="12" height="38" rx="6" fill="url(#orangeBand)" />

          {/* Top Forehead Gloss */}
          <ellipse cx="152" cy="80" rx="38" ry="12" fill="#FFFFFF" fillOpacity="0.75" transform="rotate(-10 152 80)" />

          {/* Cute Eyebrows */}
          <path d="M118 106C128 100 144 100 154 105" stroke="#312E81" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M206 105C216 100 232 100 242 106" stroke="#312E81" strokeWidth="4.5" strokeLinecap="round" />

          {/* Big Glossy Blinking Eyes Directly on Face */}
          <g className="robot-eye-blink">
            {/* Left Eye */}
            <circle cx="136" cy="138" r="26" fill="#0F0728" stroke="#DDD6FE" strokeWidth="3" />
            <circle cx="136" cy="138" r="20" fill="url(#chibiIris)" />
            <circle cx="136" cy="138" r="11" fill="#090318" />
            <circle cx="129" cy="130" r="6" fill="#FFFFFF" />
            <circle cx="143" cy="145" r="2.5" fill="#FFFFFF" fillOpacity="0.85" />

            {/* Right Eye */}
            <circle cx="224" cy="138" r="26" fill="#0F0728" stroke="#DDD6FE" strokeWidth="3" />
            <circle cx="224" cy="138" r="20" fill="url(#chibiIris)" />
            <circle cx="224" cy="138" r="11" fill="#090318" />
            <circle cx="217" cy="130" r="6" fill="#FFFFFF" />
            <circle cx="231" cy="145" r="2.5" fill="#FFFFFF" fillOpacity="0.85" />
          </g>

          {/* Warm Happy Smile */}
          <path
            d="M162 174C172 184 188 184 198 174"
            stroke="#312E81"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
