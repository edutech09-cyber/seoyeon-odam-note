import type { MathFigureSpec } from "./types";
import { render2D } from "./render2D";
import { render3D } from "./render3D";

export function renderMathFigure(figure: MathFigureSpec): string {
  if (figure.kind === "geometry2d") return render2D(figure);
  if (figure.kind === "solid3d") return render3D(figure);
  return "";
}

// Wraps SVG in a minimal HTML document for standalone display / PDF export
export function wrapSvgDocument(svg: string): string {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8"/>
<style>body{display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#fff;}</style>
</head>
<body>${svg}</body>
</html>`;
}

// Alias kept for API route compatibility
export const wrapTikzDocument = wrapSvgDocument;
