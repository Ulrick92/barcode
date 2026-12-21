import type { ComponentType, ReactNode } from "react";
import { splitDin } from "../utils/format";

interface DinStyles {
  Din: ComponentType<{ children?: ReactNode }>;
  Span: ComponentType<{ children?: ReactNode }>;
  Flag: ComponentType<{ children?: ReactNode }>;
  CheckCharacter: ComponentType<{ children?: ReactNode }>;
}

interface DinTextProps {
  din: string;
  styles: DinStyles;
}

/** DIN lisible : établissement, année, séquence, drapeau et caractère de contrôle encadré. */
export const DinText = ({ din, styles }: DinTextProps) => {
  const { Din, Span, Flag, CheckCharacter } = styles;
  const parts = splitDin(din);
  return (
    <Din data-testid="din">
      <Span>{parts.facility}</Span>
      <Span>{parts.year}</Span>
      <Span>{parts.sequence}</Span>
      <Flag>{parts.flag}</Flag>
      <CheckCharacter>{parts.check}</CheckCharacter>
    </Din>
  );
};
