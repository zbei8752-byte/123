import React from 'react';
import type { AccessoryKind, MoodKey, WeatherKey } from '../types/wardrobe';

export const MuseRibbonIcon: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-7 h-4',
  color = '#c95c7c',
}) => (
  <svg viewBox="0 0 48 26" className={className} fill="none" aria-hidden="true">
    <path
      d="M23 13C19 7 9 3 5 8C2 12 8 18 17 16L23 13Z"
      fill={color}
      stroke="#381d25"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M25 13C29 7 39 3 43 8C46 12 40 18 31 16L25 13Z"
      fill={color}
      stroke="#381d25"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M21 15L14 24L18 22L23 16"
      fill={color}
      stroke="#381d25"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M27 15L34 24L30 22L25 16"
      fill={color}
      stroke="#381d25"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <rect
      x="20.5"
      y="9.5"
      width="7"
      height="7"
      rx="2.6"
      fill="#e89cb0"
      stroke="#381d25"
      strokeWidth="1.6"
    />
  </svg>
);

export const DressFormIcon: React.FC<{ className?: string }> = ({ className = 'w-12 h-24' }) => (
  <svg viewBox="0 0 64 116" className={className} fill="none" aria-hidden="true">
    <circle cx="32" cy="8" r="3" stroke="#472830" strokeWidth="1.4" />
    <path
      d="M29 11V17L19 24C19 31 23 39 24 45C24.5 48 21 56 19 64C23 66 41 66 45 64C43 56 39.5 48 40 45C41 39 45 31 45 24L35 17V11"
      stroke="#472830"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M21 31C26 35 38 35 43 31" stroke="#472830" strokeWidth="1.1" strokeDasharray="2 2" />
    <path d="M24 45C28 47 36 47 40 45" stroke="#472830" strokeWidth="1.2" />
    <path d="M32 17V65" stroke="#472830" strokeWidth="0.9" strokeOpacity="0.65" />
    <path d="M25 20C27 36 27 52 25 65" stroke="#472830" strokeWidth="0.8" strokeOpacity="0.45" />
    <path d="M39 20C37 36 37 52 39 65" stroke="#472830" strokeWidth="0.8" strokeOpacity="0.45" />
    <path d="M32 66V102" stroke="#472830" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M22 108L32 100L42 108" stroke="#472830" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M32 100V111" stroke="#472830" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const WeatherGlyph: React.FC<{ weather: WeatherKey; className?: string }> = ({
  weather,
  className = 'w-5 h-5',
}) => {
  switch (weather) {
    case 'sunny':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.16" />
          <path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
        </svg>
      );
    case 'cloudy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.8 18h10.8a3.8 3.8 0 0 0 .6-7.55A5.5 5.5 0 0 0 7.6 9.1 4.2 4.2 0 0 0 6.8 18Z" fill="currentColor" fillOpacity="0.12" />
        </svg>
      );
    case 'rainy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.5 14.2h11a3.2 3.2 0 0 0 .4-6.38 4.8 4.8 0 0 0-9.1-1.3A3.8 3.8 0 0 0 6.5 14.2Z" fill="currentColor" fillOpacity="0.12" />
          <path d="M8.5 17.3l-1 2.7M12.5 17.3l-1 2.7M16.5 17.3l-1 2.7" />
        </svg>
      );
    case 'snowy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
          <path d="M10.2 4.8L12 6.5l1.8-1.7M10.2 19.2L12 17.5l1.8 1.7" />
        </svg>
      );
    case 'windy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M3 9h12.2a2.4 2.4 0 1 0-2.3-3" />
          <path d="M3 13h15.5a2.4 2.4 0 1 1-2.3 3" />
          <path d="M3 17h8.2" />
        </svg>
      );
  }
};

export const MoodGlyph: React.FC<{ mood: MoodKey; className?: string }> = ({
  mood,
  className = 'w-5 h-5',
}) => {
  switch (mood) {
    case 'sweet':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" stroke="#3d1e27" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M12 20s-7.2-4.6-8.7-8.9A4.9 4.9 0 0 1 12 6.7a4.9 4.9 0 0 1 8.7 4.4C19.2 15.4 12 20 12 20Z" />
        </svg>
      );
    case 'happy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.12" />
          <circle cx="9.2" cy="10.2" r="1" fill="currentColor" />
          <circle cx="14.8" cy="10.2" r="1" fill="currentColor" />
          <path d="M8.5 14.2c1 1.7 2.2 2.4 3.5 2.4s2.5-.7 3.5-2.4" />
        </svg>
      );
    case 'lazy':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 10.6c.7-.8 1.9-.8 2.6 0M13.4 10.6c.7-.8 1.9-.8 2.6 0" />
          <path d="M9.6 15.2h4.8" />
        </svg>
      );
    case 'cool':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="8.8" fill="currentColor" fillOpacity="0.12" />
          <path d="M8 10.2h2.8M13.5 9.8l2.2 1.2-2.2 1.2" />
          <path d="M9.2 15.5c1.6.8 3.8.5 5.4-1" />
        </svg>
      );
  }
};

export const OrbitAccessoryArt: React.FC<{
  kind: AccessoryKind;
  tintHex?: string;
  className?: string;
}> = ({ kind, tintHex, className = 'w-16 h-16' }) => {
  switch (kind) {
    case 'pinkCoat': {
      const fill = tintHex ?? '#e592a7';
      return (
        <svg viewBox="0 0 80 76" className={className} fill="none">
          <path
            d="M28 12L40 16L52 12L66 28L58 37L51 31L58 64H22L29 31L22 37L14 28L28 12Z"
            fill={fill}
            stroke="#2e181e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M28 12L40 28L52 12" fill="#f3d6dd" stroke="#2e181e" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M40 28V64" stroke="#2e181e" strokeWidth="1.7" />
          <circle cx="35.5" cy="36" r="1.8" fill="#2e181e" />
          <circle cx="44.5" cy="36" r="1.8" fill="#2e181e" />
          <circle cx="35.5" cy="46" r="1.8" fill="#2e181e" />
          <circle cx="44.5" cy="46" r="1.8" fill="#2e181e" />
          {/* Twin pocket bows */}
          <path d="M29 50C25 47 24 53 29 52C34 53 33 47 29 50Z" fill="#24161b" />
          <path d="M51 50C47 47 46 53 51 52C56 53 55 47 51 50Z" fill="#24161b" />
        </svg>
      );
    }
    case 'creamBlouse': {
      const fill = tintHex ?? '#f8efe2';
      return (
        <svg viewBox="0 0 80 76" className={className} fill="none">
          <path
            d="M27 14L40 19L53 14L65 28C67 36 62 42 56 42L52 34L54 63H26L28 34L24 42C18 42 13 36 15 28L27 14Z"
            fill={fill}
            stroke="#2e181e"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M28 15Q34 25 40 21Q46 25 52 15" stroke="#2e181e" strokeWidth="1.8" />
          <path d="M40 22V62" stroke="#9e7f76" strokeWidth="1.2" strokeDasharray="2 3" />
          {/* Black collar bow */}
          <path d="M40 23C34 18 31 27 38 26L40 24L42 26C49 27 46 18 40 23Z" fill="#23161b" />
          <path d="M39 25L35 37M41 25L45 37" stroke="#23161b" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    }
    case 'plaidSkirt': {
      const fill = tintHex ?? '#412b31';
      return (
        <svg viewBox="0 0 80 72" className={className} fill="none">
          <path d="M24 14H56L67 58Q40 66 13 58L24 14Z" fill={fill} stroke="#1d1115" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M23 19H57" stroke="#e49db0" strokeWidth="1.4" strokeOpacity="0.65" />
          <path d="M18 35H62M15 48H65" stroke="#e49db0" strokeWidth="1.3" strokeOpacity="0.55" />
          <path d="M31 14L25 61M40 14V62M49 14L55 61" stroke="#180e11" strokeWidth="1.8" />
          <path d="M35 14L33 61M45 14L47 61" stroke="#df9cae" strokeWidth="1.1" strokeOpacity="0.5" />
        </svg>
      );
    }
    case 'pinkBeret': {
      const fill = tintHex ?? '#df8ea3';
      return (
        <svg viewBox="0 0 80 68" className={className} fill="none">
          <path d="M40 11L42 18" stroke="#2e181e" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="40" cy="34" rx="28" ry="18" transform="rotate(-7 40 34)" fill={fill} stroke="#2e181e" strokeWidth="2.2" />
          <path d="M19 42C28 50 51 49 62 39" stroke="#2e181e" strokeWidth="2" strokeLinecap="round" />
          {/* Side bow */}
          <path d="M51 40C45 36 44 46 50 44L52 42L54 44C61 46 59 35 51 40Z" fill="#23161b" />
          <circle cx="52" cy="41.5" r="2.2" fill="#23161b" />
          <path d="M27 25C33 20 42 19 50 22" stroke="#fff4f7" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
        </svg>
      );
    }
    case 'heartBag': {
      const fill = tintHex ?? '#231a1d';
      return (
        <svg viewBox="0 0 76 76" className={className} fill="none">
          <path d="M27 29C27 12 49 12 49 29" stroke="#221519" strokeWidth="3.8" strokeLinecap="round" />
          <path
            d="M17 31H59L63 62C63 65 60 67 57 67H19C16 67 13 65 13 62L17 31Z"
            fill={fill}
            stroke="#160e11"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M17 31L38 44L59 31" stroke="#4f3740" strokeWidth="1.8" />
          <path
            d="M38 51C38 51 32 47 32 43.2C32 40.7 35 39.8 38 42.4C41 39.8 44 40.7 44 43.2C44 47 38 51 38 51Z"
            fill="#e2be76"
            stroke="#6f5023"
            strokeWidth="1.2"
          />
          <path d="M21 36L24 58" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.22" strokeLinecap="round" />
        </svg>
      );
    }
    case 'blackBow':
    case 'pinkBow': {
      const fill = tintHex ?? (kind === 'blackBow' ? '#1f171a' : '#ea9ab0');
      const hi = kind === 'blackBow' ? '#58414a' : '#ffd8e3';
      return (
        <svg viewBox="0 0 80 68" className={className} fill="none">
          <path d="M37 26C29 12 11 10 10 25C9 35 23 39 36 32Z" fill={fill} stroke="#26141a" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M43 26C51 12 69 10 70 25C71 35 57 39 44 32Z" fill={fill} stroke="#26141a" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M35 32L21 57L30 53L39 34" fill={fill} stroke="#26141a" strokeWidth="2" strokeLinejoin="round" />
          <path d="M45 32L59 57L50 53L41 34" fill={fill} stroke="#26141a" strokeWidth="2" strokeLinejoin="round" />
          <rect x="34.5" y="23" width="11" height="11" rx="4" fill={fill} stroke="#26141a" strokeWidth="2.1" />
          <path d="M18 22C22 18 28 19 32 23" stroke={hi} strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.7" />
          <path d="M48 23C52 19 58 18 62 22" stroke={hi} strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.7" />
        </svg>
      );
    }
    case 'maryJanes': {
      const fill = tintHex ?? '#1e1619';
      return (
        <svg viewBox="0 0 82 68" className={className} fill="none">
          {/* Left shoe */}
          <g transform="translate(4,6)">
            <path d="M18 42L21 16H27L29 36C34 38 38 41 38 47V52H11C10 47 13 43 18 42Z" fill={fill} stroke="#110a0d" strokeWidth="2" strokeLinejoin="round" />
            <rect x="14" y="49" width="24" height="5" rx="2" fill="#0d080a" />
            <path d="M23 41C20 38 19 44 23 43C27 44 26 38 23 41Z" fill="#e697ad" />
          </g>
          {/* Right shoe */}
          <g transform="translate(30,2)">
            <path d="M18 42L21 16H27L29 36C34 38 38 41 38 47V52H11C10 47 13 43 18 42Z" fill={fill} stroke="#110a0d" strokeWidth="2" strokeLinejoin="round" />
            <rect x="14" y="49" width="24" height="5" rx="2" fill="#0d080a" />
            <path d="M23 41C20 38 19 44 23 43C27 44 26 38 23 41Z" fill="#e697ad" />
            <path d="M31 43L35 46" stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.35" strokeLinecap="round" />
          </g>
        </svg>
      );
    }
  }
};
