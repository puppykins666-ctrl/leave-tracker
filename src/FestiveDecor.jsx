import "./festive.css";
import top from "./assets/xmas-top-clear.png";
import bow from "./assets/xmas-bow.png";
import corner from "./assets/xmas-corner.png";

// Where each light sits in its picture: [left %, top %, size % of picture height]
const TOP_LIGHTS = [
  [1.26, 53.86, 22.0], [4.01, 21.74, 11.0], [6.83, 63.96, 13.6], [8.61, 42.93, 22.0],
  [10.65, 67.55, 11.0], [13.49, 39.08, 22.0], [15.95, 43.64, 22.0], [21.13, 45.48, 20.2],
  [24.47, 32.05, 17.5], [25.74, 23.39, 11.0], [26.75, 71.36, 14.3], [28.46, 54.14, 22.0],
  [31.05, 38.3, 22.0], [33.92, 59.74, 13.9], [35.89, 29.91, 22.0], [40.08, 43.31, 11.0],
  [42.81, 54.65, 15.8], [45.0, 31.41, 22.0], [48.72, 49.67, 19.6], [51.72, 49.71, 18.9],
  [55.19, 32.41, 22.0], [57.25, 54.63, 15.7], [59.95, 42.96, 11.0], [64.08, 29.99, 21.6],
  [66.05, 58.92, 14.4], [68.87, 37.87, 22.0], [71.47, 54.34, 22.0], [73.17, 71.88, 14.2],
  [74.2, 23.6, 11.0], [75.42, 32.58, 17.6], [79.13, 46.1, 22.0], [84.43, 44.29, 22.0],
  [86.9, 39.47, 22.0], [89.61, 67.26, 11.0], [91.62, 43.14, 22.0], [93.38, 64.08, 13.2],
  [96.36, 21.4, 11.0], [99.1, 54.59, 22.0],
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