import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProgressStepper } from "../components/ProgressStepper";
import { TTSButton } from "../components/TTSButton";
import { useTriage } from "../context/TriageContext";
import { t } from "../translations";

const FRONT_BODY_PARTS = [
  { key: "head", label: "Head" },
  { key: "face", label: "Face" },
  { key: "neck", label: "Neck" },
  { key: "chest", label: "Chest" },
  { key: "stomach", label: "Stomach" },
  { key: "hip", label: "Hip" },
  { key: "arm", label: "Arm" },
  { key: "elbow", label: "Elbow" },
  { key: "hand", label: "Hand" },
  { key: "fingers", label: "Fingers" },
  { key: "leg", label: "Leg" },
  { key: "knee", label: "Knee" },
  { key: "foot", label: "Foot" },
];

const BACK_BODY_PARTS = [
  { key: "upper_back", label: "Upper Back" },
  { key: "lower_back", label: "Lower Back" },
  { key: "rear", label: "Rear End" },
  { key: "back_of_legs", label: "Back of Legs" },
];

type BodyRegion = {
  key: string;
  label: string;
  shape: "circle" | "rect" | "ellipse";
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
};

const FRONT_REGIONS: BodyRegion[] = [
  {
    key: "head",
    label: "Head",
    shape: "circle",
    cx: 140,
    cy: 40,
    rx: 30,
    ry: 30,
  },
  {
    key: "face",
    label: "Face",
    shape: "ellipse",
    cx: 140,
    cy: 48,
    rx: 18,
    ry: 14,
  },
  {
    key: "neck",
    label: "Neck",
    shape: "rect",
    x: 128,
    y: 70,
    width: 24,
    height: 20,
  },
  {
    key: "chest",
    label: "Chest",
    shape: "rect",
    x: 95,
    y: 90,
    width: 90,
    height: 50,
  },
  {
    key: "stomach",
    label: "Stomach",
    shape: "rect",
    x: 103,
    y: 140,
    width: 74,
    height: 38,
  },
  {
    key: "hip",
    label: "Hip",
    shape: "rect",
    x: 100,
    y: 178,
    width: 80,
    height: 28,
  },
  {
    key: "arm",
    label: "L Arm",
    shape: "rect",
    x: 60,
    y: 92,
    width: 30,
    height: 80,
  },
  {
    key: "arm",
    label: "R Arm",
    shape: "rect",
    x: 190,
    y: 92,
    width: 30,
    height: 80,
  },
  {
    key: "elbow",
    label: "L Elbow",
    shape: "circle",
    cx: 75,
    cy: 172,
    rx: 10,
    ry: 10,
  },
  {
    key: "elbow",
    label: "R Elbow",
    shape: "circle",
    cx: 205,
    cy: 172,
    rx: 10,
    ry: 10,
  },
  {
    key: "hand",
    label: "L Hand",
    shape: "ellipse",
    cx: 70,
    cy: 205,
    rx: 13,
    ry: 9,
  },
  {
    key: "hand",
    label: "R Hand",
    shape: "ellipse",
    cx: 210,
    cy: 205,
    rx: 13,
    ry: 9,
  },
  {
    key: "fingers",
    label: "L Fingers",
    shape: "ellipse",
    cx: 65,
    cy: 220,
    rx: 9,
    ry: 6,
  },
  {
    key: "fingers",
    label: "R Fingers",
    shape: "ellipse",
    cx: 215,
    cy: 220,
    rx: 9,
    ry: 6,
  },
  {
    key: "leg",
    label: "L Leg",
    shape: "rect",
    x: 102,
    y: 206,
    width: 30,
    height: 90,
  },
  {
    key: "leg",
    label: "R Leg",
    shape: "rect",
    x: 148,
    y: 206,
    width: 30,
    height: 90,
  },
  {
    key: "knee",
    label: "L Knee",
    shape: "circle",
    cx: 117,
    cy: 295,
    rx: 12,
    ry: 12,
  },
  {
    key: "knee",
    label: "R Knee",
    shape: "circle",
    cx: 163,
    cy: 295,
    rx: 12,
    ry: 12,
  },
  {
    key: "foot",
    label: "L Foot",
    shape: "ellipse",
    cx: 112,
    cy: 320,
    rx: 18,
    ry: 9,
  },
  {
    key: "foot",
    label: "R Foot",
    shape: "ellipse",
    cx: 168,
    cy: 320,
    rx: 18,
    ry: 9,
  },
];

const BACK_REGIONS: BodyRegion[] = [
  // Head back
  {
    key: "head",
    label: "Head",
    shape: "circle",
    cx: 140,
    cy: 40,
    rx: 30,
    ry: 30,
  },
  // Neck back
  {
    key: "neck",
    label: "Neck",
    shape: "rect",
    x: 128,
    y: 70,
    width: 24,
    height: 20,
  },
  // Upper back
  {
    key: "upper_back",
    label: "Upper Back",
    shape: "rect",
    x: 90,
    y: 92,
    width: 100,
    height: 68,
  },
  // Lower back
  {
    key: "lower_back",
    label: "Lower Back",
    shape: "rect",
    x: 92,
    y: 162,
    width: 96,
    height: 58,
  },
  // Rear
  {
    key: "rear",
    label: "Rear End",
    shape: "rect",
    x: 82,
    y: 222,
    width: 116,
    height: 60,
  },
  // Arms from back
  {
    key: "arm",
    label: "L Arm",
    shape: "rect",
    x: 60,
    y: 92,
    width: 28,
    height: 80,
  },
  {
    key: "arm",
    label: "R Arm",
    shape: "rect",
    x: 192,
    y: 92,
    width: 28,
    height: 80,
  },
  // Back of legs
  {
    key: "back_of_legs",
    label: "L Back Leg",
    shape: "rect",
    x: 100,
    y: 284,
    width: 30,
    height: 90,
  },
  {
    key: "back_of_legs",
    label: "R Back Leg",
    shape: "rect",
    x: 150,
    y: 284,
    width: 30,
    height: 90,
  },
];

function FlipIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
      role="img"
      aria-label="Flip body"
    >
      <title>Flip body</title>
      <path d="M7 16V4m0 0L3 8m4-4l4 4" />
      <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function getShapeElement(
  region: BodyRegion,
  isHovered: boolean,
  onClick: () => void,
  onMouseEnter: () => void,
  onMouseLeave: () => void,
) {
  const fill = isHovered ? "#3a9e8f" : "#c8ede6";
  const stroke = isHovered ? "#2d7a6e" : "#7abfb4";
  const opacity =
    region.key === "back" ||
    region.key === "upper_back" ||
    region.key === "lower_back"
      ? isHovered
        ? 0.7
        : 0.55
      : 1;
  const commonProps = {
    fill,
    stroke,
    strokeWidth: isHovered ? 2.5 : 1.5,
    opacity,
    onClick,
    onMouseEnter,
    onMouseLeave,
    style: { cursor: "pointer", transition: "fill 0.15s, opacity 0.15s" },
  };

  if (region.shape === "circle" || region.shape === "ellipse") {
    return (
      <ellipse
        key={`${region.key}-${region.label}-shape`}
        cx={region.cx}
        cy={region.cy}
        rx={region.rx!}
        ry={region.ry!}
        {...commonProps}
      />
    );
  }
  return (
    <rect
      key={`${region.key}-${region.label}-shape`}
      x={region.x}
      y={region.y}
      width={region.width}
      height={region.height}
      rx={6}
      {...commonProps}
    />
  );
}

export function BodySelectPage() {
  const navigate = useNavigate();
  const { state, setBodyPart, setSymptoms } = useTriage();
  const lang = state.language;
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [viewSide, setViewSide] = useState<"front" | "back">("front");

  const isFront = viewSide === "front";
  const currentRegions = isFront ? FRONT_REGIONS : BACK_REGIONS;
  const currentParts = isFront ? FRONT_BODY_PARTS : BACK_BODY_PARTS;

  const handleSelect = (key: string) => {
    setBodyPart(key);
    setSymptoms([]);
    navigate(`/symptom-description?bodyPart=${key}`);
  };

  const pageTexts = [
    t(lang, "body_select_title"),
    t(lang, "tap_body_part"),
    ...currentParts.map((bp) => t(lang, `body_${bp.key}`)),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <ProgressStepper currentStep={4} />
      <div className="px-5 pb-8 max-w-xl mx-auto w-full">
        <div className="flex items-center justify-between mt-6 mb-1">
          <h1 className="text-2xl font-extrabold text-foreground text-center flex-1">
            {t(lang, "body_select_title")}
          </h1>
          <TTSButton texts={pageTexts} lang={lang} />
        </div>
        <p className="text-sm text-muted-foreground text-center mb-4">
          {t(lang, "tap_body_part")}
        </p>

        {/* Flip button */}
        <div className="flex justify-center mb-4">
          <button
            type="button"
            data-ocid="body.flip.button"
            onClick={() => {
              setViewSide(isFront ? "back" : "front");
              setHoveredKey(null);
              setHoveredLabel(null);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border-2 border-primary text-primary font-bold text-sm bg-secondary hover:bg-primary hover:text-primary-foreground transition-all active:scale-95 shadow-sm"
          >
            <FlipIcon />
            <span>
              {isFront ? t(lang, "flip_to_back") : t(lang, "flip_to_front")}
            </span>
          </button>
        </div>

        {/* View indicator */}
        <div className="flex justify-center gap-3 mb-4">
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full transition-all ${
              isFront
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {t(lang, "view_front")}
          </span>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full transition-all ${
              !isFront
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {t(lang, "view_back")}
          </span>
        </div>

        {/* SVG Body Diagram */}
        <div className="flex justify-center mb-5">
          <div className="relative bg-card rounded-2xl shadow-card border border-border/50 p-4">
            {hoveredKey && (
              <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-foreground text-background text-xs px-3 py-1.5 rounded-full pointer-events-none z-10 whitespace-nowrap font-semibold shadow-md">
                {t(lang, `body_${hoveredKey}`)}
              </div>
            )}
            {isFront ? (
              <svg
                viewBox="0 0 280 380"
                width="260"
                height="360"
                aria-label="Front body diagram"
                role="img"
              >
                {/* Front silhouette */}
                <ellipse
                  cx="140"
                  cy="150"
                  rx="50"
                  ry="75"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="140"
                  cy="40"
                  rx="31"
                  ry="31"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="127"
                  y="69"
                  width="26"
                  height="22"
                  rx="4"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="59"
                  y="91"
                  width="32"
                  height="82"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="189"
                  y="91"
                  width="32"
                  height="82"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="70"
                  cy="205"
                  rx="14"
                  ry="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="210"
                  cy="205"
                  rx="14"
                  ry="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="98"
                  y="177"
                  width="84"
                  height="30"
                  rx="12"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="100"
                  y="205"
                  width="32"
                  height="118"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="148"
                  y="205"
                  width="32"
                  height="118"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="112"
                  cy="328"
                  rx="20"
                  ry="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="168"
                  cy="328"
                  rx="20"
                  ry="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                {currentRegions.map((region) => {
                  const isHovered =
                    hoveredKey === region.key && hoveredLabel === region.label;
                  return (
                    <g key={`${region.key}-${region.label}`}>
                      {getShapeElement(
                        region,
                        isHovered,
                        () => handleSelect(region.key),
                        () => {
                          setHoveredKey(region.key);
                          setHoveredLabel(region.label);
                        },
                        () => {
                          setHoveredKey(null);
                          setHoveredLabel(null);
                        },
                      )}
                    </g>
                  );
                })}
              </svg>
            ) : (
              <svg
                viewBox="0 0 280 380"
                width="260"
                height="360"
                aria-label="Back body diagram"
                role="img"
              >
                {/* Back silhouette */}
                <ellipse
                  cx="140"
                  cy="40"
                  rx="31"
                  ry="31"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="127"
                  y="69"
                  width="26"
                  height="22"
                  rx="4"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                {/* Torso back */}
                <rect
                  x="88"
                  y="90"
                  width="104"
                  height="196"
                  rx="18"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                {/* Arms */}
                <rect
                  x="58"
                  y="91"
                  width="30"
                  height="82"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="192"
                  y="91"
                  width="30"
                  height="82"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                {/* Legs back */}
                <rect
                  x="98"
                  y="286"
                  width="32"
                  height="78"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <rect
                  x="150"
                  y="286"
                  width="32"
                  height="78"
                  rx="10"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="112"
                  cy="368"
                  rx="20"
                  ry="8"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                <ellipse
                  cx="168"
                  cy="368"
                  rx="20"
                  ry="8"
                  fill="#eaf6f3"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                />
                {/* Spine line */}
                <line
                  x1="140"
                  y1="92"
                  x2="140"
                  y2="285"
                  stroke="#b8e0d8"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                {currentRegions.map((region) => {
                  const isHovered =
                    hoveredKey === region.key && hoveredLabel === region.label;
                  return (
                    <g key={`${region.key}-${region.label}`}>
                      {getShapeElement(
                        region,
                        isHovered,
                        () => handleSelect(region.key),
                        () => {
                          setHoveredKey(region.key);
                          setHoveredLabel(region.label);
                        },
                        () => {
                          setHoveredKey(null);
                          setHoveredLabel(null);
                        },
                      )}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>

        {/* Accessibility backup button list */}
        <div className="bg-card rounded-2xl shadow-card border border-border/50 p-4">
          <p className="text-xs text-muted-foreground text-center mb-3 font-semibold uppercase tracking-wide">
            Or choose from the list
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[...new Set(currentParts.map((bp) => bp.key))].map((key) => (
              <button
                key={key}
                type="button"
                data-ocid={`body.${key}.button`}
                onClick={() => handleSelect(key)}
                className="h-12 rounded-xl bg-secondary border border-border text-foreground font-semibold text-sm hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all active:scale-95"
              >
                {t(lang, `body_${key}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
