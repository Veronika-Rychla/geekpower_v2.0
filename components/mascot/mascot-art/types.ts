export interface EyeOffset {
  x: number;
  y: number;
}

/** What the chest screen shows. */
export type MascotScreen = "code" | "loading" | "shouting";

export interface MascotArtProps {
  /** "calm" is the default mascot; "wild" is the over-excited one. */
  variant?: "calm" | "wild";
  /** Idle hover, blink, antenna light and orbiting planet (CSS, honours reduced motion). */
  animated?: boolean;
  /** Bolder outline and no glow, for small sizes like the logo. */
  thin?: boolean;
  /** Calm only: the ringed planet and the hover shadow. Off = robot alone, centred. */
  scenery?: boolean;
  screen?: MascotScreen;
  /** Calm only: the pupils look left and right, like reading. */
  reading?: boolean;
  /** Wild only: big wide eyes. */
  staring?: boolean;
  /** Wild only: nervous sweat drop. */
  sweating?: boolean;
  /** Wild only: pupil offsets for the left and right eye (roughly -4…4). */
  eyes?: { left: EyeOffset; right: EyeOffset };
  className?: string;
}
