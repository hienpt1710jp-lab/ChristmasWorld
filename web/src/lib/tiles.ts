// Sinh từ docs/design/ui-reference/calendar-tiles/tiles.json – nền, màu số của 24 ô lịch.
import type { CSSProperties } from "react";

export interface TileMotif {
  style: CSSProperties;
  number: string;
  center: boolean;
}

export const TILE_MOTIFS: Record<number, TileMotif> = {
  10: { style: {"backgroundColor":"#FFFFFF","backgroundImage":"radial-gradient(#CFE2EF 1.6px, transparent 1.8px)","backgroundSize":"10px 10px"}, number: "#D7353B", center: false },
  11: { style: {"backgroundColor":"#1E4A8C","backgroundImage":"radial-gradient(#4C74B0 1.6px, transparent 1.8px)","backgroundSize":"10px 10px"}, number: "#FFFFFF", center: false },
  12: { style: {"background":"#FFFFFF"}, number: "#1E4A8C", center: false },
  13: { style: {"background":"#FFFFFF"}, number: "#D7353B", center: false },
  14: { style: {"background":"#1E4A8C"}, number: "#FFFFFF", center: false },
  15: { style: {"background":"#FFFFFF"}, number: "#D7353B", center: false },
  16: { style: {"backgroundColor":"#CFE2EF","backgroundImage":"radial-gradient(#FFFFFF 1.6px, transparent 1.8px)","backgroundSize":"10px 10px"}, number: "#1E4A8C", center: false },
  17: { style: {"background":"#FFFFFF"}, number: "#D7353B", center: false },
  18: { style: {"background":"#1E4A8C"}, number: "#FFFFFF", center: false },
  19: { style: {"background":"#CFE2EF"}, number: "#1E4A8C", center: false },
  20: { style: {"background":"#D7353B"}, number: "#D7353B", center: true },
  21: { style: {"background":"#FFFFFF"}, number: "#D7353B", center: false },
  22: { style: {"background":"repeating-linear-gradient(135deg, #FFFFFF 0 7px, #CFE2EF 7px 14px)"}, number: "#1E4A8C", center: false },
  23: { style: {"background":"#1E4A8C"}, number: "#FFFFFF", center: false },
  24: { style: {"background":"#FFFFFF"}, number: "#D7353B", center: false },
  1: { style: {"background":"#1E4A8C"}, number: "#FFFFFF", center: false },
  2: { style: {"background":"#CFE2EF"}, number: "#D7353B", center: false },
  3: { style: {"background":"#FFFFFF"}, number: "#1E4A8C", center: false },
  4: { style: {"background":"#1E4A8C"}, number: "#FFFFFF", center: false },
  5: { style: {"background":"#FFFFFF"}, number: "#1E4A8C", center: false },
  6: { style: {"background":"#D7353B"}, number: "#FFFFFF", center: false },
  7: { style: {"background":"#CFE2EF"}, number: "#D7353B", center: false },
  8: { style: {"background":"#1E4A8C"}, number: "#FFFFFF", center: false },
  9: { style: {"background":"#CFE2EF"}, number: "#1E4A8C", center: false },
};
