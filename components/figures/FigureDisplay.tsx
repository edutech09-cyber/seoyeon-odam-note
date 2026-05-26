"use client";

interface Props {
  svg: string | null | undefined;
}

export default function FigureDisplay({ svg }: Props) {
  if (!svg) return null;

  return (
    <div
      className="flex justify-center my-3"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
