import { MOTION_RUBBER_BAND } from '@/theme/motion';

/**
 * How far content moves when a finger drags it `pull` px past its edge, inside
 * a viewport `size` px long on that axis. Keeps the sign of `pull`, starts at
 * about half the finger's travel, and never reaches `size`.
 *
 * ```ts
 * y.set(edge + rubberBand(finger - edge, stage.height));
 * ```
 */
export const rubberBand = (pull: number, size: number): number => {
  if (size <= 0) return 0;
  const moved =
    (1 - 1 / ((MOTION_RUBBER_BAND * Math.abs(pull)) / size + 1)) * size;
  return pull < 0 ? -moved : moved;
};

/**
 * The pull that {@link rubberBand} turns into `moved`. A drag that catches
 * content still past its edge starts from this, so the content stays under the
 * finger instead of being resisted twice.
 */
export const undoRubberBand = (moved: number, size: number): number => {
  if (size <= 0) return 0;
  // The curve only approaches `size`; just short of it keeps the result finite.
  const share = Math.min(Math.abs(moved) / size, 0.999);
  const pull = ((1 / (1 - share) - 1) * size) / MOTION_RUBBER_BAND;
  return moved < 0 ? -pull : pull;
};
