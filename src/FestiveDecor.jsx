import "./festive.css";
import top from "./assets/xmas-top.png";
import bow from "./assets/xmas-bow.png";
import corner from "./assets/xmas-corner.png";

// Where each light sits in its picture: [left %, top %, size % of picture height]
const TOP_LIGHTS = [
  [35.84, 10.86, 14.27], [44.82, 13.7, 17.3], [55.16, 13.7, 17.3], [64.13, 10.86, 14.27],
  [24.45, 12.69, 13.16], [75.53, 12.69, 13.16], [31.06, 18.3, 15.46], [68.91, 18.3, 15.46],
  [13.26, 21.59, 18.62], [86.71, 21.59, 18.62], [8.63, 26.73, 18.8], [91.34, 26.73, 18.8],
  [15.51, 27.13, 17.64], [84.47, 27.13, 17.64], [20.97, 30.56, 12.77], [79.0, 30.56, 12.77],
  [48.47, 34.88, 14.15], [51.5, 34.88, 14.15], [28.54, 41.67, 18.3], [71.43, 41.67, 18.3],
  [1.0, 42.96, 16.2], [98.98, 42.96, 16.2], [42.77, 42.85, 13.35], [57.2, 42.85, 13.35],
  [33.92, 50.12, 11.31], [66.05, 50.12, 11.31], [6.88, 54.75, 10.21], [93.1, 54.75, 10.21],
  [26.84, 66.97, 10.46], [73.13, 66.97, 10.46],
];

const BOW_LIGHTS = [[38, 6, 9], [8, 65, 9]];

const CORNER_LIGHTS = [
  [9.56, 24.84, 2.41], [6.62, 42.13, 2.59], [6.38, 57.7, 1.88], [9.98, 83.31, 1.92],
  [36.93, 96.44, 2.3], [60.42, 96.98, 1.69],
];

// Each light gets its own rhythm, the same on every load
const rnd = (i) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

function Bulbs({ points, seed }) {
  return points.map(([x, y, size], i) => (
    <i
      key={i}
      className="xm-bulb"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        height: `${size * 3}%`,
        "--delay": `-${(rnd(seed + i) * 3).toFixed(2)}s`,
        "--speed": `${(2 + rnd(seed + i + 50) * 2).toFixed(2)}s`,
      }}
    />
  ));
}

export default function FestiveDecor() {
  return (
    <div className="xmas" aria-hidden="true">
      <div className="xm-top">
        {[0, 1, 2].map((t) => (
          <div key={t} className="xm-tile">
            <img src={top} alt="" />
            <Bulbs points={TOP_LIGHTS} seed={t * 100} />
          </div>
        ))}
      </div>

      <div className="xm-bow">
        <img src={bow} alt="" />
        <Bulbs points={BOW_LIGHTS} seed={400} />
      </div>

      <div className="xm-corner">
        <img src={corner} alt="" />
        <Bulbs points={CORNER_LIGHTS} seed={500} />
      </div>
    </div>
  );
}