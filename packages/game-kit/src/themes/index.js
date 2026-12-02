/**
 * Ready-made themes. The model never draws; a theme is data (palette +
 * decoration flags) that the runtime's drawBackground renders procedurally.
 * kind picks the painter: "pitch" for football, "road" for racing.
 */
export const THEMES = {
  football: {
    day_stadium: {
      kind: "pitch", label: "ملعب نهار",
      sky: "#7ec8e3", ground: "#3f9d4e", groundAlt: "#379146",
      lines: "#ffffff", stands: "#28536b", crowd: ["#f4d35e", "#ee964b", "#faf0ca", "#0d3b66"],
      night: false,
    },
    night_stadium: {
      kind: "pitch", label: "ملعب ليل",
      sky: "#0b1026", ground: "#1f6f3f", groundAlt: "#1a6337",
      lines: "#e8f6ff", stands: "#131c33", crowd: ["#ffd166", "#ef476f", "#06d6a0", "#118ab2"],
      night: true, floodlights: true,
    },
    street: {
      kind: "pitch", label: "حارة",
      sky: "#e8b04b", ground: "#8a6d4b", groundAlt: "#7d6244",
      lines: "#fdf0d5", stands: "#5c4a3a", crowd: ["#d62828", "#003049", "#f77f00", "#eae2b7"],
      night: false, walls: true,
    },
    desert: {
      kind: "pitch", label: "صحرا",
      sky: "#f9c784", ground: "#d9a05b", groundAlt: "#cb9250",
      lines: "#fff3e0", stands: "#a15c2e", crowd: ["#6d3b14", "#f4f1de", "#e07a5f", "#3d405b"],
      night: false, dunes: true,
    },
  },
  racing: {
    city_day: {
      kind: "road", label: "مدينة نهار",
      sky: "#87ceeb", road: "#4b4b52", roadEdge: "#e9ecef", lane: "#f8f9fa",
      side: "#6c9a5b", buildings: ["#8d99ae", "#6d7587", "#adb5bd"], night: false,
    },
    city_night: {
      kind: "road", label: "مدينة ليل",
      sky: "#0d1b2a", road: "#2b2d42", roadEdge: "#8d99ae", lane: "#ffd166",
      side: "#1b263b", buildings: ["#1b263b", "#14213d", "#0f1b2d"], night: true, lights: true,
    },
    desert: {
      kind: "road", label: "صحرا",
      sky: "#f4a261", road: "#5e503f", roadEdge: "#e9edc9", lane: "#fefae0",
      side: "#e0aa3e", buildings: ["#c98d2c", "#b07d24", "#d4a373"], night: false, dunes: true,
    },
    coastal: {
      kind: "road", label: "ساحل",
      sky: "#90e0ef", road: "#495057", roadEdge: "#caf0f8", lane: "#ffffff",
      side: "#0077b6", buildings: ["#00b4d8", "#0096c7", "#48cae4"], night: false, sea: true,
    },
  },
};

export function themeFor(genre, themeId) {
  const g = THEMES[genre] || {};
  return g[themeId] || null;
}
