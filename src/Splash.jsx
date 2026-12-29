import { useEffect, useState } from "react";

let reached = 0; // keeps the bar from restarting between loading screens

const css = `
.splash { position: fixed; inset: 0; z-index: 1000; background: #0f0907; font-family: Inter, system-ui, sans-serif; }
.splash svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.splash text { text-anchor: middle; }
.splash-fill { transition: width 1.2s ease-out; }
@media (prefers-reduced-motion: reduce) { .splash-fill { transition: none; } }
`;

const days = [["Sun",172,956],["Mon",234,940],["Tue",300,922],["Wed",361,904],["Thu",420,883],["Fri",478,867],["Sat",540,859]];
const pills = [["Approved",180,912,118,"#3d4a2c","#7f9a5c"],["Leave",339,943,82,"#9a4527","#d9764c"],["Out of Office",460,971,146,"#33231c","#7a5a4a"]];

export default function Splash({ progress = 30 }) {
  const [shown, setShown] = useState(reached);

  useEffect(() => {
    const t = setTimeout(() => {
      reached = progress;
      setShown(progress);
    }, 50);
    return () => clearTimeout(t);
  }, [progress]);

  return (
    <div className="splash" role="status" aria-label="Loading team calendar">
      <style>{css}</style>

      {/* background: glows, grid and curved lines */}
      <svg viewBox="0 0 756 1344" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="sp-a"><stop offset="0" stopColor="#4a2114" /><stop offset="1" stopColor="#4a2114" stopOpacity="0" /></radialGradient>
          <radialGradient id="sp-b"><stop offset="0" stopColor="#3d1d14" /><stop offset="1" stopColor="#3d1d14" stopOpacity="0" /></radialGradient>
          <pattern id="sp-grid" width="91" height="96" patternUnits="userSpaceOnUse" x="12" y="7">
            <path d="M91 0V96H0" fill="none" stroke="#a8553a" strokeOpacity=".15" strokeWidth="1.5" />
          </pattern>
        </defs>
        <circle cx="0" cy="0" r="520" fill="url(#sp-a)" />
        <circle cx="756" cy="0" r="520" fill="url(#sp-b)" />
        <circle cx="0" cy="1344" r="480" fill="url(#sp-a)" />
        <rect width="756" height="590" fill="url(#sp-grid)" />
        <g fill="none" stroke="#a8553a" strokeOpacity=".22" strokeWidth="1.5">
          <path d="M383 0C440 40 420 150 510 195S640 215 660 300S720 390 756 400" />
          <path d="M440 0C500 60 480 130 570 170S690 190 710 260S740 320 756 330" />
          <path d="M520 0C580 40 560 110 640 130S730 160 756 230" />
          <path d="M0 1035C70 1070 60 1150 140 1180S240 1250 250 1344" />
          <path d="M0 1120C60 1140 60 1200 120 1230S190 1290 190 1344" />
          <path d="M0 1205C50 1220 110 1230 130 1344" />
        </g>
      </svg>

      {/* logo, title, calendar ribbon and loading bar */}
      <svg viewBox="0 0 756 1344" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id="sp-bar"><stop offset="0" stopColor="#d9603a" /><stop offset="1" stopColor="#f0a550" /></linearGradient>
          <linearGradient id="sp-leave"><stop offset="0" stopColor="#e0764a" /><stop offset="1" stopColor="#f0975f" /></linearGradient>
          <filter id="sp-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28" /></filter>
          
        </defs>
        <rect x="270" y="310" width="216" height="216" rx="50" fill="#c8693f" opacity=".7" filter="url(#sp-glow)" />
        <image href="/icon-512.png" x="258" y="298" width="240" height="240" />

        <text x="378" y="672" fontSize="82" fontWeight="700" fill="#f5ede4">Leave<tspan fill="#f5ede4">Quest</tspan></text>
        <text x="378" y="723" fontSize="29" fill="#b8a294">Plan • Manage • Stay Organized</text>

        <g fill="none" stroke="#a8553a" strokeOpacity=".2" strokeWidth="1.5">
          <path d="M70 925C200 955 300 880 440 850S580 830 640 838" />
          <path d="M70 985C200 1010 300 940 440 908S590 882 660 895" />
          <path d="M90 1040C210 1060 320 995 450 960S590 940 665 958" />
          <path d="M140 1085C240 1095 350 1035 470 1005S590 1010 650 1018" />
          <path d="M126 892L185 1085M201 874L262 1100M276 854L340 1085M352 818L420 1070M427 797L498 1045M501 788L570 1055M575 800L640 1070" />
        </g>
        <path d="M70 925C200 955 300 880 440 850S580 830 640 838L648 872C560 862 490 868 440 884S250 975 75 958Z" fill="#a8553a" opacity=".09" />
        <path d="M225 984C320 958 420 905 494 896Q500 896 502 902L509 941Q510 947 504 949C420 970 340 1020 245 1031Q236 1032 234 1024L225 992Q224 986 225 984Z" fill="url(#sp-leave)" fillOpacity=".25" stroke="url(#sp-leave)" strokeWidth="3" />
        <g fontSize="17" fill="#a58f82">
          {days.map(([d, x, y]) => <text key={d} x={x} y={y} transform={`rotate(-12 ${x} ${y})`}>{d}</text>)}
        </g>
        {pills.map(([label, x, y, w, fill, line]) => (
          <g key={label}>
            <rect x={x} y={y} width={w} height="36" rx="18" fill={fill} stroke={line} strokeWidth="1.5" />
            <text x={x + w / 2} y={y + 25} fontSize="20" fill="#fff">{label}</text>
          </g>
        ))}

        <rect x="199" y="1215" width="358" height="18" rx="9" fill="#2c1a14" stroke="#6a4030" strokeWidth="2" />
        <rect className="splash-fill" x="203" y="1219" width={350 * shown / 100} height="10" rx="5" fill="url(#sp-bar)" />
        <text x="378" y="1271" fontSize="24" fill="#b8a294">Loading team calendar...</text>
      </svg>
    </div>
  );
}
