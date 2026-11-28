import { cn } from "@/lib/utils";
import { CalmHead } from "./calm-head";
import { CalmScenery } from "./calm-scenery";
import { CENTRED } from "./constants";
import { Screen } from "./screen";
import { Torso } from "./torso";
import type { MascotArtProps } from "./types";
import { WildRobot } from "./wild-robot";

import "../mascot.css";

/*
 * The GeekPower robot, ported from the public website
 * (geekpower_website/components/mascot/MascotArt.tsx). Keep the drawing in
 * sync with it. Colours come from the --mascot-* variables in mascot.css,
 * because this app doesn't have the website's accent palette.
 */

export function MascotArt({
  variant = "calm",
  animated = false,
  thin = false,
  scenery = true,
  screen = variant === "wild" ? "shouting" : "code",
  reading = false,
  staring = false,
  sweating = false,
  eyes = { left: { x: 0, y: 0 }, right: { x: 0, y: 0 } },
  className,
}: MascotArtProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      width="100%"
      height="100%"
      aria-hidden="true"
      className={cn(
        "mascot block overflow-visible",
        thin
          ? "mascot-thin"
          : variant === "wild"
            ? "mascot-glow-strong"
            : "mascot-glow",
        animated && "mascot-animated",
        reading && "mascot-reading",
        className,
      )}
    >
      {variant === "calm" ? (
        <>
          {scenery && <CalmScenery />}
          <g transform={scenery ? undefined : CENTRED}>
            <g className="mascot-body">
              <Torso>
                <Screen kind={screen} />
              </Torso>
              <CalmHead />
            </g>
          </g>
        </>
      ) : (
        <WildRobot
          screen={screen}
          staring={staring}
          sweating={sweating}
          eyes={eyes}
        />
      )}
    </svg>
  );
}
