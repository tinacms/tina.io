interface SectionProps {
  children: any | any[];
  color?: SectionColor;
}

export type SectionColor = 'seafoam' | 'white' | 'night';

const BAND: Record<SectionColor, string> = {
  white: '',
  seafoam: 'bg-linear-to-br from-seafoam-150/50 via-seafoam-100/30 to-white',
  // Put ON_DARK on the text inside.
  night: 'band-night',
};

export const Section = ({ children, color = 'white' }: SectionProps) => {
  return (
    <section className={`py-12 lg:py-16 w-full ${BAND[color]}`}>
      {children}
    </section>
  );
};
