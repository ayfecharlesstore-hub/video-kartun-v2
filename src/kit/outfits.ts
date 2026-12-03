// Tabel pakaian tokoh Indonesia v2 (siap pakai di bodyFront). Ganti warna lewat spread: { ...OUTFITS.nenek, jacket: "#..." }.
import type { Outfit } from "../videos/bridge/toon";

export const OUTFITS = {
  nenek: { jacket: "#b0586a", pants: "#5a3b2a", boots: "#5a3b2a", dress: "#7a5a8c", pattern: "#e8c07a", hat: "kerudung", cap: "#e6b8c8", glasses: "#5a3a2a", skin: "#e6b085", build: "stout" },
  kakek: { jacket: "#ececec", pants: "#444444", boots: "#222222", hat: "peci", cap: "#2a2430", moustache: "#5a5a5a", beard: "#8a8a8a", skin: "#e6b085", buttons: "#bbbbbb" },
  anak: { jacket: "#f2c230", pants: "#c0453c", boots: "#e8e0d0", hat: "keriting", hair: "#2a1e1a", skin: "#f5c9a0", build: "kid" },
  ibuWarung: { jacket: "#c25d6a", pants: "#4a3d36", boots: "#3a2a22", hat: "kuncir", hair: "#2c2028", apron: "#e8c45a", skin: "#c99067" },
  ojol: { jacket: "#2e9e4f", pants: "#2f3440", boots: "#2a2420", hat: "cap", cap: "#2e9e4f", skin: "#d9a070", buttons: "#f0e6cc" },
  petani: { jacket: "#7f8c5a", pants: "#4a3f34", boots: "#5a4a3a", hat: "caping", cap: "#d8be7a", skin: "#c08a5c" },
  bapakRT: { jacket: "#6a8a9a", pants: "#3a3f52", boots: "#2a2420", hat: "peci", cap: "#1f1f24", moustache: "#2a201a", skin: "#d9a070", build: "stout" },
  ibuBatik: { jacket: "#e8d29a", pants: "#5a3b2a", boots: "#5a3b2a", dress: "#5d7ab0", pattern: "#f0e0b0", hat: "sanggul", hair: "#2c2028", skin: "#f5c9a0" },
} satisfies Record<string, Outfit>;
export type OutfitName = keyof typeof OUTFITS;

/** Daftar ekspresi untuk lembar pratinjau */
export const EXPRS = ["neutral", "grin", "laugh", "shock", "tender", "wistful", "snore", "stubborn", "squint", "proud"] as const;
export const POSES = ["pinggang", "salam", "tunjuk", "peluk", "angkat"] as const;
