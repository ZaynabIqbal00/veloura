import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, ShieldCheck, Lock, Sparkles, Heart } from 'lucide-react';
import { apiSignup, apiLogin, apiDemoLogin } from '../api';

/**
 * Custom Botanical & Cozy Wellness SVG Illustration for Screen 1
 */
function CozyWelcomeIllustration() {
  return (
    <div className="relative w-full max-w-[300px] sm:max-w-[330px] mx-auto py-2 flex items-center justify-center animate-gentle-float select-none">
      <svg
        viewBox="0 0 320 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-sm"
      >
        <defs>
          {/* Soft background aura */}
          <radialGradient id="organicAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5EAE6" />
            <stop offset="70%" stopColor="#EFE0DC" />
            <stop offset="100%" stopColor="#E5BEB5" stopOpacity="0.4" />
          </radialGradient>
          <linearGradient id="terracottaPillow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#CE8271" />
            <stop offset="100%" stopColor="#B36655" />
          </linearGradient>
          <linearGradient id="sageSweater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8DA38F" />
            <stop offset="100%" stopColor="#6C846F" />
          </linearGradient>
          <linearGradient id="warmHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4A342D" />
            <stop offset="100%" stopColor="#2E1F1A" />
          </linearGradient>
          <linearGradient id="goldMoon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2D6" />
            <stop offset="100%" stopColor="#F8DEB5" />
          </linearGradient>
        </defs>

        {/* 1. Large organic background blush circle / blob */}
        <path
          d="M160 20C230 18 285 70 285 140C285 210 230 260 160 260C85 260 35 210 35 140C35 70 85 22 160 20Z"
          fill="url(#organicAura)"
        />

        {/* 2. Cozy golden crescent moon & stars in top-right */}
        <g transform="translate(210, 42)">
          <path
            d="M24 0C16 4 10 12 10 22C10 32 16 40 24 44C12 43 2 34 2 22C2 10 12 1 24 0Z"
            fill="url(#goldMoon)"
            opacity="0.95"
          />
          {/* Subtle star sparkles */}
          <path d="M4 6L5.5 10L9.5 11.5L5.5 13L4 17L2.5 13L-1.5 11.5L2.5 10Z" fill="#FCE9C8" opacity="0.8" />
          <circle cx="28" cy="22" r="1.5" fill="#FAF9F6" opacity="0.7" />
          <circle cx="-10" cy="28" r="1" fill="#FAF9F6" opacity="0.6" />
        </g>

        {/* 3. Swaying Botanical Leaves in top-left */}
        <g className="animate-sway" style={{ transformOrigin: '70px 140px' }}>
          <path
            d="M72 145C65 115 55 90 70 65"
            stroke="#5A775E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M70 65C60 62 50 72 58 80C66 88 72 75 70 65Z" fill="#8DA38F" />
          <path d="M66 92C54 90 48 100 56 106C64 112 68 100 66 92Z" fill="#718B73" />
          <path d="M73 118C62 118 60 128 68 132C74 135 76 125 73 118Z" fill="#8DA38F" />
          <path d="M72 80C80 75 88 84 82 92C76 98 72 88 72 80Z" fill="#A4BAA6" />
          <path d="M74 108C84 105 88 115 82 121C76 125 73 115 74 108Z" fill="#718B73" />
        </g>

        {/* 4. Soft floor cushions and draped blanket */}
        {/* Large Terracotta Pillow */}
        <ellipse cx="205" cy="205" rx="42" ry="24" fill="url(#terracottaPillow)" transform="rotate(-8 205 205)" />
        {/* Soft oatmeal drape / cushion */}
        <path
          d="M95 210C100 195 140 195 190 200C225 205 240 220 235 235C200 245 115 240 95 210Z"
          fill="#FAF9F6"
          opacity="0.9"
        />

        {/* 5. Sleeping Cozy Bunny Companion on the cushion */}
        <g transform="translate(202, 192)">
          {/* Bunny Body */}
          <ellipse cx="14" cy="14" rx="15" ry="11" fill="#FAF9F6" />
          {/* Bunny Head */}
          <circle cx="6" cy="10" r="8" fill="#FAF9F6" />
          {/* Bunny Ears tucked back */}
          <path d="M4 4C2 0 8 -2 12 2C15 5 12 7 9 6Z" fill="#FAF9F6" />
          <path d="M6 3C5 1 9 0 12 3C13 4 11 5 9 5Z" fill="#F7D8D5" />
          {/* Sleeping eye arc */}
          <path d="M3 11C4.5 12.5 6.5 12.5 8 11" stroke="#9E8A83" strokeWidth="1" strokeLinecap="round" />
          {/* Rosy cheek */}
          <circle cx="4" cy="13" r="1.5" fill="#F4B7B0" opacity="0.6" />
          {/* Cute tail */}
          <circle cx="28" cy="15" r="3.5" fill="#FAF9F6" />
        </g>

        {/* 6. The Cozy Woman */}
        <g transform="translate(108, 88)">
          {/* Flowing dark hair back layer */}
          <path
            d="M36 25C20 28 8 48 8 72C8 92 18 108 30 112C28 92 30 52 42 35Z"
            fill="url(#warmHair)"
          />
          <path
            d="M52 25C68 28 78 48 80 75C82 95 72 110 60 114C65 92 62 50 50 35Z"
            fill="url(#warmHair)"
          />

          {/* Neck & Shoulders */}
          <rect x="40" y="38" width="12" height="15" rx="5" fill="#F6D5C8" />

          {/* Head & Face */}
          <ellipse cx="46" cy="28" rx="16" ry="19" fill="#F6D5C8" />

          {/* Face details: peaceful closed eyes, serene smile, blush cheeks */}
          <path d="M38 27C40 29 42 29 44 27" stroke="#4A342D" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M49 27C51 29 53 29 55 27" stroke="#4A342D" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M44 34C46 36 48 36 50 34" stroke="#8A584C" strokeWidth="1.2" strokeLinecap="round" />
          {/* Soft rosy cheeks */}
          <circle cx="37" cy="30" r="3" fill="#EFA096" opacity="0.6" />
          <circle cx="56" cy="30" r="3" fill="#EFA096" opacity="0.6" />

          {/* Front hair parted naturally */}
          <path
            d="M32 20C38 12 55 12 60 20C58 14 50 10 46 10C40 10 34 14 32 20Z"
            fill="url(#warmHair)"
          />
          <path
            d="M32 20C34 26 34 35 32 45C30 38 30 28 32 20Z"
            fill="url(#warmHair)"
          />
          <path
            d="M60 20C58 26 59 36 62 46C63 38 62 28 60 20Z"
            fill="url(#warmHair)"
          />

          {/* Chunky oversized knit sweater (Sage) */}
          <path
            d="M26 50C34 46 58 46 66 50C76 56 82 72 82 92C82 108 72 120 58 122C52 122 40 122 34 122C20 120 10 108 10 92C10 72 16 56 26 50Z"
            fill="url(#sageSweater)"
          />
          {/* Cozy cowl/collar */}
          <ellipse cx="46" cy="51" rx="16" ry="6" fill="#78927A" />

          {/* Cozy draped lounge trousers */}
          <path
            d="M24 118C20 135 15 145 2 150C30 155 75 155 94 148C84 142 74 130 68 118Z"
            fill="#54433E"
            opacity="0.85"
          />

          {/* Hands holding warm ceramic tea mug */}
          <ellipse cx="46" cy="88" rx="8" ry="7" fill="#F6D5C8" />
          {/* Ceramic Mug */}
          <rect x="40" y="80" width="13" height="15" rx="3.5" fill="#FAF9F6" />
          {/* Mug handle */}
          <path d="M53 83C56 83 57 89 53 90" stroke="#FAF9F6" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {/* Heart on mug */}
          <path
            d="M46.5 87C45.5 85.5 43.5 86 44 87.5C44.5 89 46.5 90 46.5 90C46.5 90 48.5 89 49 87.5C49.5 86 47.5 85.5 46.5 87Z"
            fill="#CE8271"
          />

          {/* Delicate rising steam wisps */}
          <g className="animate-steam">
            <path
              d="M44 76C42 72 45 68 43 64"
              stroke="#FAF9F6"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M48 77C50 73 47 69 49 65"
              stroke="#FAF9F6"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Custom Peeking Illustration for Screen 2 (Sign Up & Sign In)
 * The serene woman peeks gently right over the curved top edge of the white card.
 */
function CozyPeekingIllustration() {
  return (
    <div className="w-full flex justify-center items-end select-none pointer-events-none -mb-[1px]">
      <svg
        viewBox="0 0 340 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[340px] h-auto drop-shadow-xs"
      >
        <defs>
          <linearGradient id="peekHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4A342D" />
            <stop offset="100%" stopColor="#2E1F1A" />
          </linearGradient>
          <linearGradient id="peekSweater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8DA38F" />
            <stop offset="100%" stopColor="#6C846F" />
          </linearGradient>
          <linearGradient id="journalCover" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9C6254" />
            <stop offset="100%" stopColor="#7E473A" />
          </linearGradient>
        </defs>

        {/* Framing Botanical Leaves left & right */}
        <g className="animate-sway" style={{ transformOrigin: '30px 110px' }}>
          <path d="M25 110C20 80 15 50 35 30" stroke="#5A775E" strokeWidth="2" strokeLinecap="round" />
          <path d="M35 30C28 28 22 36 28 42C34 48 38 38 35 30Z" fill="#8DA38F" />
          <path d="M30 52C22 50 18 58 24 62C30 66 33 58 30 52Z" fill="#718B73" />
          <path d="M32 75C24 75 22 83 28 86C33 88 35 81 32 75Z" fill="#A4BAA6" />
        </g>

        <g className="animate-sway" style={{ transformOrigin: '310px 110px', animationDelay: '1.5s' }}>
          <path d="M315 110C320 80 325 50 305 30" stroke="#5A775E" strokeWidth="2" strokeLinecap="round" />
          <path d="M305 30C312 28 318 36 312 42C306 48 302 38 305 30Z" fill="#8DA38F" />
          <path d="M310 52C318 50 322 58 316 62C310 66 307 58 310 52Z" fill="#718B73" />
        </g>

        {/* Small Teacup on the right side of the card ledge */}
        <g transform="translate(230, 82)">
          <rect x="0" y="14" width="22" height="18" rx="5" fill="#FAF9F6" />
          <path d="M22 18C26 18 27 24 22 26" stroke="#FAF9F6" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Tea surface */}
          <ellipse cx="11" cy="15" rx="8" ry="2.5" fill="#C98B64" />
          {/* Steam */}
          <g className="animate-steam">
            <path d="M8 10C7 6 10 3 8 0" stroke="#FAF9F6" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            <path d="M14 11C15 7 13 4 15 1" stroke="#FAF9F6" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
          </g>
        </g>

        {/* The Peeking Serene Woman */}
        <g transform="translate(100, 10)">
          {/* Hair back silhouette */}
          <path
            d="M30 40C15 45 8 70 8 98C8 108 12 115 18 118C20 90 24 55 38 42Z"
            fill="url(#peekHair)"
          />
          <path
            d="M110 40C125 45 132 70 132 98C132 108 128 115 122 118C120 90 116 55 102 42Z"
            fill="url(#peekHair)"
          />

          {/* Shoulders in knit sweater */}
          <path
            d="M20 92C32 80 50 78 70 78C90 78 108 80 120 92C128 98 132 108 132 120L8 120C8 108 12 98 20 92Z"
            fill="url(#peekSweater)"
          />

          {/* Head & Neck */}
          <rect x="64" y="55" width="12" height="16" rx="5" fill="#F6D5C8" />
          <ellipse cx="70" cy="42" rx="19" ry="22" fill="#F6D5C8" />

          {/* Gentle happy eyes, smile & blush */}
          <path d="M60 41C62.5 43.5 65.5 43.5 68 41" stroke="#4A342D" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M74 41C76.5 43.5 79.5 43.5 82 41" stroke="#4A342D" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M67 50C69 52 71 52 73 50" stroke="#8A584C" strokeWidth="1.4" strokeLinecap="round" />
          {/* Rosy cheeks */}
          <circle cx="58" cy="45" r="3.5" fill="#EFA096" opacity="0.65" />
          <circle cx="83" cy="45" r="3.5" fill="#EFA096" opacity="0.65" />

          {/* Soft center-parted bangs */}
          <path
            d="M52 28C60 20 80 20 88 28C84 22 76 18 70 18C64 18 56 22 52 28Z"
            fill="url(#peekHair)"
          />
          <path d="M52 28C54 36 54 48 50 62C47 52 48 38 52 28Z" fill="url(#peekHair)" />
          <path d="M88 28C86 36 86 48 90 62C93 52 92 38 88 28Z" fill="url(#peekHair)" />

          {/* Cozy Cycle Journal hugged against her chest at the card rim */}
          <g transform="translate(35, 84)">
            {/* Journal leather cover */}
            <rect x="0" y="0" width="70" height="34" rx="7" fill="url(#journalCover)" />
            {/* Journal pages edge */}
            <rect x="3" y="3" width="64" height="6" rx="2" fill="#FAF9F6" opacity="0.9" />
            {/* Ribbon bookmark hanging down */}
            <path d="M46 6L46 28L50 25L54 28L54 6Z" fill="#E5BEB5" />
            {/* Delicate gold foil stamped botanical icon on journal */}
            <circle cx="28" cy="20" r="6" stroke="#F5D6B8" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M28 16C28 24 24 24 24 24" stroke="#F5D6B8" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
            <path d="M28 19C31 18 31 22 28 22" stroke="#F5D6B8" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          </g>

          {/* Gentle hands resting around the journal */}
          <ellipse cx="44" cy="98" rx="8" ry="6" fill="#F6D5C8" />
          <ellipse cx="96" cy="98" rx="8" ry="6" fill="#F6D5C8" />
        </g>
      </svg>
    </div>
  );
}

export default function AuthScreen({ onAuthSuccess, onStartPersonalization }) {
  // Step: 'welcome' (Screen 1) vs 'auth' (Screen 2)
  const [step, setStep] = useState('welcome');
  // In Screen 2: 'signup' vs 'signin'
  const [authMode, setAuthMode] = useState('signup');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (authMode === 'signin') {
        const res = await apiLogin(email, password);
        onAuthSuccess(res.user);
      } else {
        if (!name.trim()) {
          setError('Please enter your name');
          setLoading(false);
          return;
        }
        const res = await apiSignup(name, email, password);
        // Guide new user directly through the 4-step Personalization Wizard
        onStartPersonalization(res.user);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    setError('');
    try {
      const res = await apiDemoLogin();
      onAuthSuccess(res.user);
    } catch (err) {
      setError('Could not load demo account. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    // Responsive Desktop Sand / Cream Canvas (#EDE7E3)
    <div className="min-h-screen bg-[#EDE7E3] flex items-center justify-center p-0 sm:p-4 md:p-8 select-none font-sans">
      {/* Boutique Mobile / Card Container */}
      <div className="w-full max-w-[420px] min-h-screen sm:min-h-[780px] sm:max-h-[860px] bg-gradient-to-b from-[#E5BEB5] via-[#E2B7AE] to-[#DFB2A9] sm:rounded-[36px] shadow-2xl overflow-hidden flex flex-col justify-between relative sm:border sm:border-[#D4C3BE]/80">
        
        {/* Subtle Organic Background Blob Accents (#EFE0DC) */}
        <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-[#EFE0DC]/40 blur-2xl pointer-events-none" />
        <div className="absolute top-1/3 -right-20 w-56 h-56 rounded-full bg-[#EFE0DC]/30 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-64 h-64 rounded-full bg-[#EFE0DC]/25 blur-3xl pointer-events-none" />

        {/* =========================================================================
            SCREEN 1: WELCOME SCREEN (Editorial, Cozy, Botanical)
           ========================================================================= */}
        {step === 'welcome' && (
          <div className="relative z-10 flex-1 flex flex-col justify-between px-6 pt-10 pb-8 sm:px-8 animate-in fade-in duration-300">
            {/* Top Brand Title */}
            <div className="text-center pt-2">
              <p className="text-sm font-medium tracking-widest text-[#1B3B2B]/75 uppercase mb-1">
                Welcome to
              </p>
              <h1 className="text-4xl sm:text-5xl font-serif font-black tracking-tight text-[#1B3B2B]">
                Veloura
              </h1>
            </div>

            {/* Centerpiece Cozy Botanical Illustration */}
            <div className="my-auto">
              <CozyWelcomeIllustration />
            </div>

            {/* Bottom Content Area */}
            <div className="space-y-6 text-center">
              {/* Warm Tagline */}
              <p className="text-sm sm:text-base text-[#1B3B2B]/85 font-normal leading-relaxed max-w-[290px] mx-auto">
                Understand your rhythm, nurture your body, and track your cycle in complete privacy.
              </p>

              {/* Editorial Pagination Dots */}
              <div className="flex items-center justify-center gap-2 pt-1 pb-1">
                <span className="w-6 h-2 rounded-full bg-[#1B3B2B] transition-all" />
                <span className="w-2 h-2 rounded-full bg-[#1B3B2B]/25 transition-all" />
              </div>

              {/* Full-Width Deep Forest Green Primary Button */}
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('auth');
                    setAuthMode('signup');
                    setError('');
                  }}
                  className="w-full py-4 px-6 rounded-full bg-[#1B3B2B] hover:bg-[#142D21] text-[#FAF9F6] text-sm font-semibold tracking-wide shadow-md shadow-[#1B3B2B]/15 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>

                {/* Subtle Sign In Link Underneath */}
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('auth');
                      setAuthMode('signin');
                      setError('');
                    }}
                    className="text-xs text-[#1B3B2B]/80 hover:text-[#1B3B2B] font-medium transition-colors py-1"
                  >
                    Already have an account?{' '}
                    <span className="font-bold underline underline-offset-4 decoration-[#1B3B2B]/40 hover:decoration-[#1B3B2B]">
                      Sign in
                    </span>
                  </button>
                </div>

                {/* Instant Demo Exploration */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6]/60 hover:bg-[#FAF9F6]/90 text-[#1B3B2B] text-[11px] font-medium border border-[#1B3B2B]/10 transition-colors shadow-2xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    <span>Quick Preview with Demo Account</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            SCREEN 2: SIGN UP / SIGN IN CARD (Form Sheet with Peeking Illustration)
           ========================================================================= */}
        {step === 'auth' && (
          <div className="relative z-10 flex-1 flex flex-col justify-between animate-in fade-in duration-300">
            {/* Top Dusty-Rose Header Bar */}
            <div className="px-6 pt-5 pb-0 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setStep('welcome');
                  setError('');
                }}
                className="w-9 h-9 rounded-full bg-[#FAF9F6]/70 hover:bg-[#FAF9F6] text-[#1B3B2B] flex items-center justify-center transition-all shadow-xs"
                title="Back to Welcome"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <span className="font-serif font-bold text-lg text-[#1B3B2B] tracking-tight">
                Veloura
              </span>

              <div className="w-9 h-9 flex items-center justify-center text-[#1B3B2B]/60" title="100% Private">
                <ShieldCheck className="w-4 h-4 text-[#1B3B2B]/80" />
              </div>
            </div>

            {/* Peeking Cute Woman Illustration Over White Sheet Edge */}
            <div className="mt-auto">
              <CozyPeekingIllustration />
            </div>

            {/* Crisp Warm Off-White Bottom Form Sheet (#FAF9F6) */}
            <div className="bg-[#FAF9F6] rounded-t-[36px] sm:rounded-b-[34px] px-6 pt-7 pb-8 sm:px-8 shadow-soft flex flex-col justify-between shrink-0">
              <div>
                {/* Form Heading in Deep Forest Green (#1B3B2B) */}
                <div className="mb-5">
                  <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#1B3B2B] tracking-tight">
                    {authMode === 'signup' ? 'Sign up' : 'Sign in'}
                  </h2>
                  <p className="text-xs text-[#1B3B2B]/65 mt-1 font-normal">
                    {authMode === 'signup'
                      ? 'Create your private cycle space to begin'
                      : 'Welcome back to your private cycle sanctuary'}
                  </p>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="mb-4 p-3 rounded-2xl bg-rose-50 text-rose-800 text-xs font-semibold border border-rose-200 animate-in fade-in">
                    {error}
                  </div>
                )}

                {/* Form Fields */}
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {/* Name field (Only in Sign Up) */}
                  {authMode === 'signup' && (
                    <div>
                      <label className="text-xs font-semibold text-[#1B3B2B]/80 ml-4 mb-1.5 block tracking-wide">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Emma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-[#EBE6E3] text-[#1B3B2B] placeholder-[#9E958F] rounded-full py-3.5 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/30 border-none transition-all font-sans"
                      />
                    </div>
                  )}

                  {/* Email Field */}
                  <div>
                    <label className="text-xs font-semibold text-[#1B3B2B]/80 ml-4 mb-1.5 block tracking-wide">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#EBE6E3] text-[#1B3B2B] placeholder-[#9E958F] rounded-full py-3.5 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/30 border-none transition-all font-sans"
                    />
                  </div>

                  {/* Password Field */}
                  <div>
                    <label className="text-xs font-semibold text-[#1B3B2B]/80 ml-4 mb-1.5 block tracking-wide">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#EBE6E3] text-[#1B3B2B] placeholder-[#9E958F] rounded-full py-3.5 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/30 border-none transition-all font-sans"
                    />
                  </div>

                  {/* Primary Deep Forest Green Pill Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 px-6 rounded-full bg-[#1B3B2B] hover:bg-[#142D21] text-[#FAF9F6] text-sm font-semibold tracking-wide shadow-md shadow-[#1B3B2B]/15 transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-2 group"
                  >
                    <span>
                      {loading
                        ? 'Connecting...'
                        : authMode === 'signup'
                        ? 'Next'
                        : 'Sign In'}
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </form>

                {/* Subtle Demo Account Shortcut Link */}
                <div className="text-center mt-3.5">
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    disabled={loading}
                    className="text-[11px] text-[#1B3B2B]/75 hover:text-[#1B3B2B] font-medium inline-flex items-center gap-1.5 py-1 transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    <span>Continue with Demo Account</span>
                    <span className="text-[#1B3B2B]/40 font-normal">• 3 mo data</span>
                  </button>
                </div>
              </div>

              {/* Bottom Mode Toggle ("Sign in" / "Sign up") */}
              <div className="text-center pt-4 border-t border-[#EBE6E3]/70 mt-4">
                {authMode === 'signup' ? (
                  <p className="text-xs text-[#1B3B2B]/75 font-normal">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signin');
                        setError('');
                      }}
                      className="font-bold text-[#1B3B2B] underline underline-offset-4 decoration-[#1B3B2B]/40 hover:decoration-[#1B3B2B] transition-colors"
                    >
                      Sign in
                    </button>
                  </p>
                ) : (
                  <p className="text-xs text-[#1B3B2B]/75 font-normal">
                    New to Veloura?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setError('');
                      }}
                      className="font-bold text-[#1B3B2B] underline underline-offset-4 decoration-[#1B3B2B]/40 hover:decoration-[#1B3B2B] transition-colors"
                    >
                      Sign up
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
