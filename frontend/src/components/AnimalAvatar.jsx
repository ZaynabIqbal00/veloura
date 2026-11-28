import React from 'react';

export const ANIMAL_AVATARS = [
  {
    id: 'bunny',
    name: 'Sleepy Bunny',
    description: 'Gentle, comforting, and loves cozy naps and warm tea.',
    bg: '#FCE7F3', // soft pink
    accent: '#F472B6',
  },
  {
    id: 'cat',
    name: 'Cozy Cat',
    description: 'Curious, peaceful, and purrs through every cycle phase.',
    bg: '#FEF3C7', // soft peach/amber
    accent: '#F59E0B',
  },
  {
    id: 'bear',
    name: 'Little Bear',
    description: 'Warm, grounded, and gives the best restorative hugs.',
    bg: '#FED7AA', // warm cinnamon
    accent: '#EA580C',
  },
  {
    id: 'axolotl',
    name: 'Pink Axolotl',
    description: 'Sweet, aquatic, with playful feathery gills and a calm smile.',
    bg: '#FDF2F8', // pastel rose
    accent: '#EC4899',
  },
  {
    id: 'panda',
    name: 'Baby Panda',
    description: 'Earthy, mindful, and nibbles on fresh bamboo and greens.',
    bg: '#E2E8F0', // soft slate
    accent: '#475569',
  },
  {
    id: 'fox',
    name: 'Shy Fox',
    description: 'Intuitive, perceptive, and in tune with natural rhythms.',
    bg: '#FFEDD5', // soft orange
    accent: '#F97316',
  },
  {
    id: 'penguin',
    name: 'Chubby Penguin',
    description: 'Resilient, cheerful, and waddles gracefully through all weather.',
    bg: '#E0F2FE', // soft ice blue
    accent: '#0284C7',
  },
  {
    id: 'deer',
    name: 'Pastel Deer',
    description: 'Gentle, graceful, and sensitive to forest breezes and quiet moments.',
    bg: '#DCFCE7', // soft sage
    accent: '#16A34A',
  },
];

export default function AnimalAvatar({ avatarId = 'bunny', size = 'md', className = '', animate = true }) {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    xxl: 'w-32 h-32',
  };

  const sz = sizeClasses[size] || sizeClasses.md;
  const animClass = animate ? 'hover:scale-105 transition-transform duration-200' : '';

  const renderSvg = () => {
    switch (avatarId) {
      case 'cat':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#FEF3C7" />
            {/* Ears */}
            <polygon points="25,45 35,18 50,38" fill="#FDE68A" />
            <polygon points="30,40 37,24 46,36" fill="#F472B6" />
            <polygon points="75,45 65,18 50,38" fill="#FDE68A" />
            <polygon points="70,40 63,24 54,36" fill="#F472B6" />
            {/* Head */}
            <circle cx="50" cy="56" r="32" fill="#FDE68A" />
            {/* Cheeks */}
            <circle cx="33" cy="62" r="5" fill="#FBCFE8" opacity="0.8" />
            <circle cx="67" cy="62" r="5" fill="#FBCFE8" opacity="0.8" />
            {/* Eyes */}
            <ellipse cx="38" cy="52" rx="3.5" ry="4" fill="#374151" className={animate ? 'animate-pulse' : ''} />
            <circle cx="37" cy="50" r="1.2" fill="#FFFFFF" />
            <ellipse cx="62" cy="52" rx="3.5" ry="4" fill="#374151" className={animate ? 'animate-pulse' : ''} />
            <circle cx="61" cy="50" r="1.2" fill="#FFFFFF" />
            {/* Nose & Mouth */}
            <polygon points="48,58 52,58 50,60" fill="#F472B6" />
            <path d="M 46 62 Q 50 65 50 61 Q 50 65 54 62" stroke="#374151" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* Whiskers */}
            <line x1="22" y1="56" x2="12" y2="54" stroke="#9CA3AF" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="22" y1="60" x2="11" y2="61" stroke="#9CA3AF" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="78" y1="56" x2="88" y2="54" stroke="#9CA3AF" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="78" y1="60" x2="89" y2="61" stroke="#9CA3AF" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );

      case 'bear':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#FED7AA" />
            {/* Ears */}
            <circle cx="28" cy="28" r="12" fill="#D97706" />
            <circle cx="28" cy="28" r="7" fill="#FDE68A" />
            <circle cx="72" cy="28" r="12" fill="#D97706" />
            <circle cx="72" cy="28" r="7" fill="#FDE68A" />
            {/* Head */}
            <circle cx="50" cy="56" r="33" fill="#D97706" />
            {/* Snout */}
            <ellipse cx="50" cy="64" rx="16" ry="12" fill="#FEF3C7" />
            <ellipse cx="50" cy="59" rx="5" ry="3.5" fill="#1F2937" />
            <path d="M 50 63 L 50 68" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M 45 68 Q 50 71 55 68" stroke="#1F2937" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* Eyes */}
            <circle cx="37" cy="48" r="3.5" fill="#1F2937" />
            <circle cx="36" cy="46" r="1.2" fill="#FFFFFF" />
            <circle cx="63" cy="48" r="3.5" fill="#1F2937" />
            <circle cx="62" cy="46" r="1.2" fill="#FFFFFF" />
            {/* Cheeks */}
            <circle cx="31" cy="58" r="4.5" fill="#F472B6" opacity="0.6" />
            <circle cx="69" cy="58" r="4.5" fill="#F472B6" opacity="0.6" />
          </svg>
        );

      case 'axolotl':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#FCE7F3" />
            {/* Gills Left */}
            <path d="M 28 42 C 14 36 10 46 22 52" fill="#F43F5E" opacity="0.85" />
            <path d="M 26 50 C 10 52 12 62 24 60" fill="#FB7185" opacity="0.85" />
            <path d="M 28 58 C 14 66 18 76 26 68" fill="#FDA4AF" opacity="0.85" />
            {/* Gills Right */}
            <path d="M 72 42 C 86 36 90 46 78 52" fill="#F43F5E" opacity="0.85" />
            <path d="M 74 50 C 90 52 88 62 76 60" fill="#FB7185" opacity="0.85" />
            <path d="M 72 58 C 86 66 82 76 74 68" fill="#FDA4AF" opacity="0.85" />
            {/* Head */}
            <ellipse cx="50" cy="54" rx="30" ry="24" fill="#FDA4AF" />
            {/* Cheeks */}
            <circle cx="30" cy="58" r="5" fill="#F43F5E" opacity="0.5" />
            <circle cx="70" cy="58" r="5" fill="#F43F5E" opacity="0.5" />
            {/* Eyes */}
            <circle cx="38" cy="50" r="3.5" fill="#1F2937" />
            <circle cx="37" cy="48" r="1.2" fill="#FFFFFF" />
            <circle cx="62" cy="50" r="3.5" fill="#1F2937" />
            <circle cx="61" cy="48" r="1.2" fill="#FFFFFF" />
            {/* Happy Smile */}
            <path d="M 44 59 Q 50 64 56 59" stroke="#9F1239" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );

      case 'panda':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#F1F5F9" />
            {/* Ears */}
            <circle cx="26" cy="28" r="12" fill="#1E293B" />
            <circle cx="74" cy="28" r="12" fill="#1E293B" />
            {/* Head */}
            <circle cx="50" cy="56" r="33" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            {/* Eye Patches */}
            <ellipse cx="36" cy="50" rx="8" ry="10" fill="#1E293B" transform="rotate(-15 36 50)" />
            <ellipse cx="64" cy="50" rx="8" ry="10" fill="#1E293B" transform="rotate(15 64 50)" />
            {/* Eyes */}
            <circle cx="37" cy="49" r="2.8" fill="#FFFFFF" />
            <circle cx="38" cy="49" r="1.5" fill="#0F172A" />
            <circle cx="63" cy="49" r="2.8" fill="#FFFFFF" />
            <circle cx="62" cy="49" r="1.5" fill="#0F172A" />
            {/* Cheeks */}
            <circle cx="28" cy="62" r="4.5" fill="#FDA4AF" opacity="0.7" />
            <circle cx="72" cy="62" r="4.5" fill="#FDA4AF" opacity="0.7" />
            {/* Nose & Smile */}
            <ellipse cx="50" cy="61" rx="4.5" ry="3" fill="#1E293B" />
            <path d="M 46 66 Q 50 69 54 66" stroke="#1E293B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>
        );

      case 'fox':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#FFEDD5" />
            {/* Ears */}
            <polygon points="20,40 32,14 48,34" fill="#EA580C" />
            <polygon points="26,38 34,22 44,34" fill="#FFFFFF" />
            <polygon points="80,40 68,14 52,34" fill="#EA580C" />
            <polygon points="74,38 66,22 56,34" fill="#FFFFFF" />
            {/* Head */}
            <circle cx="50" cy="54" r="30" fill="#EA580C" />
            {/* White face patches */}
            <path d="M 23 52 C 26 68 45 74 50 74 C 55 74 74 68 77 52 C 68 46 56 50 50 60 C 44 50 32 46 23 52 Z" fill="#FFFFFF" />
            {/* Cheeks */}
            <circle cx="31" cy="62" r="4" fill="#FDA4AF" opacity="0.6" />
            <circle cx="69" cy="62" r="4" fill="#FDA4AF" opacity="0.6" />
            {/* Eyes */}
            <path d="M 33 53 Q 38 48 43 53" stroke="#1F2937" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M 57 53 Q 62 48 67 53" stroke="#1F2937" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            {/* Nose */}
            <circle cx="50" cy="66" r="3.2" fill="#1F2937" />
          </svg>
        );

      case 'penguin':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#E0F2FE" />
            {/* Head & Body outline */}
            <ellipse cx="50" cy="54" rx="28" ry="32" fill="#1E293B" />
            {/* White Belly/Face */}
            <ellipse cx="50" cy="57" rx="20" ry="26" fill="#FFFFFF" />
            {/* Cheeks */}
            <circle cx="34" cy="58" r="4.5" fill="#FDA4AF" opacity="0.8" />
            <circle cx="66" cy="58" r="4.5" fill="#FDA4AF" opacity="0.8" />
            {/* Eyes */}
            <circle cx="41" cy="49" r="3" fill="#1E293B" />
            <circle cx="40" cy="48" r="1" fill="#FFFFFF" />
            <circle cx="59" cy="49" r="3" fill="#1E293B" />
            <circle cx="58" cy="48" r="1" fill="#FFFFFF" />
            {/* Golden Beak */}
            <polygon points="46,55 54,55 50,61" fill="#F59E0B" />
          </svg>
        );

      case 'deer':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#DCFCE7" />
            {/* Little Antlers */}
            <path d="M 34 26 L 30 14 M 32 18 L 26 18" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 66 26 L 70 14 M 68 18 L 74 18" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
            {/* Ears */}
            <ellipse cx="24" cy="38" rx="8" ry="5" fill="#B45309" transform="rotate(-30 24 38)" />
            <ellipse cx="24" cy="38" rx="5" ry="3" fill="#FED7AA" transform="rotate(-30 24 38)" />
            <ellipse cx="76" cy="38" rx="8" ry="5" fill="#B45309" transform="rotate(30 76 38)" />
            <ellipse cx="76" cy="38" rx="5" ry="3" fill="#FED7AA" transform="rotate(30 76 38)" />
            {/* Head */}
            <ellipse cx="50" cy="56" rx="27" ry="25" fill="#D97706" />
            {/* Spots */}
            <circle cx="46" cy="42" r="1.5" fill="#FEF3C7" />
            <circle cx="54" cy="42" r="1.5" fill="#FEF3C7" />
            <circle cx="50" cy="46" r="1.5" fill="#FEF3C7" />
            {/* Snout */}
            <ellipse cx="50" cy="65" rx="12" ry="10" fill="#FEF3C7" />
            <ellipse cx="50" cy="61" rx="4" ry="2.8" fill="#1F2937" />
            <path d="M 47 67 Q 50 70 53 67" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {/* Cheeks */}
            <circle cx="33" cy="58" r="4" fill="#FDA4AF" opacity="0.6" />
            <circle cx="67" cy="58" r="4" fill="#FDA4AF" opacity="0.6" />
            {/* Eyes */}
            <ellipse cx="38" cy="51" rx="3.5" ry="4" fill="#1F2937" />
            <circle cx="37" cy="49" r="1.2" fill="#FFFFFF" />
            <ellipse cx="62" cy="51" rx="3.5" ry="4" fill="#1F2937" />
            <circle cx="61" cy="49" r="1.2" fill="#FFFFFF" />
          </svg>
        );

      case 'bunny':
      default:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="48" fill="#FCE7F3" />
            {/* Ears */}
            <ellipse cx="36" cy="26" rx="8" ry="22" fill="#FBCFE8" transform="rotate(-6 36 26)" />
            <ellipse cx="36" cy="27" rx="4.5" ry="16" fill="#F472B6" transform="rotate(-6 36 27)" />
            <ellipse cx="64" cy="26" rx="8" ry="22" fill="#FBCFE8" transform="rotate(6 64 26)" />
            <ellipse cx="64" cy="27" rx="4.5" ry="16" fill="#F472B6" transform="rotate(6 64 27)" />
            {/* Head */}
            <circle cx="50" cy="58" r="30" fill="#FFF1F2" stroke="#FCE7F3" strokeWidth="1" />
            {/* Cheeks */}
            <circle cx="32" cy="63" r="5" fill="#FDA4AF" opacity="0.7" />
            <circle cx="68" cy="63" r="5" fill="#FDA4AF" opacity="0.7" />
            {/* Sleeping Eyes */}
            <path d="M 34 54 Q 39 50 44 54" stroke="#4B5563" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M 56 54 Q 61 50 66 54" stroke="#4B5563" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            {/* Cute nose & mouth */}
            <polygon points="48,61 52,61 50,63" fill="#FB7185" />
            <path d="M 46 65 Q 50 68 50 64 Q 50 68 54 65" stroke="#4B5563" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <div className={`relative inline-flex items-center justify-center rounded-2xl overflow-hidden shadow-2xs select-none ${sz} ${animClass} ${className}`}>
      {renderSvg()}
    </div>
  );
}
