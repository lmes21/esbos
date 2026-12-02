export const DISCIPLINES = [
    "pintura", "escultura", "dibujo", "grabado", "fotografia", "videoarte",
    "diseno", "ilustracion", "ceramica", "arte_digital", "otras",
] as const;

export type Discipline = (typeof DISCIPLINES)[number];