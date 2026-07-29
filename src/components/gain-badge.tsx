type GainBadgeProps = {
  amount: number;
};

/**
 * A "+N" that holds fully visible for a beat, then rises a short distance
 * and fades out once, next to a quantity that just increased. `delay-500`
 * is what makes it hold in place before animating — without it, the fade
 * starts immediately on mount and reads as "disappearing", not "floating
 * up". `ease-out` decelerates the rise so it reads as a gentle float rather
 * than a fast, constant-speed move. The parent must be `relative` for
 * positioning to anchor correctly.
 */
export function GainBadge({ amount }: GainBadgeProps) {
  return (
    <span className="animate-out fade-out slide-out-to-top-2 fill-mode-forwards absolute left-full ml-1 text-sm font-semibold text-green-600 delay-500 duration-1000 ease-out dark:text-green-500">
      +{amount}
    </span>
  );
}
