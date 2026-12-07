const black = "#000000";
const white = "#ffffff";
const luminanceWhereBlackAndWhiteReadAlike = 0.179;

function channelsOf(colour: string) {
  return [1, 3, 5].map((start) =>
    Number.parseInt(colour.slice(start, start + 2), 16),
  );
}

export function mix(from: string, towards: string, share: number) {
  const target = channelsOf(towards);
  const digits = channelsOf(from).map((channel, index) =>
    Math.round(channel + ((target[index] ?? channel) - channel) * share)
      .toString(16)
      .padStart(2, "0"),
  );

  return `#${digits.join("")}`;
}

export function luminanceOf(colour: string) {
  const [red = 0, green = 0, blue = 0] = channelsOf(colour).map((channel) => {
    const share = channel / 255;

    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastBetween(one: string, other: string) {
  const lighter = Math.max(luminanceOf(one), luminanceOf(other));
  const darker = Math.min(luminanceOf(one), luminanceOf(other));

  return (lighter + 0.05) / (darker + 0.05);
}

export function isDark(colour: string) {
  return luminanceOf(colour) < luminanceWhereBlackAndWhiteReadAlike;
}

export function darkerOf(one: string, other: string) {
  return luminanceOf(one) <= luminanceOf(other) ? one : other;
}

export function shadeAwayFrom(page: string, colour: string) {
  const share = 0.125;
  const smallestContrastAPersonSees = 1.1;
  const [away, back] = isDark(page) ? [white, black] : [black, white];
  const shade = mix(colour, away, share);

  return contrastBetween(shade, colour) >= smallestContrastAPersonSees
    ? shade
    : mix(colour, back, share);
}

export function mostReadableOn(
  fills: readonly string[],
  first: string,
  second: string,
) {
  const lowestContrastOf = (words: string) =>
    Math.min(...fills.map((fill) => contrastBetween(words, fill)));

  return lowestContrastOf(first) >= lowestContrastOf(second) ? first : second;
}

export function mixUntilContrast(
  from: string,
  towards: string,
  startingShare: number,
  contrast: number,
) {
  const step = 0.02;
  const steps = Math.ceil((1 - startingShare) / step);
  const shares = Array.from({ length: steps + 1 }, (_, index) =>
    Math.min(1, startingShare + index * step),
  );
  const mixes = shares.map((share) => mix(from, towards, share));

  return (
    mixes.find((mixed) => contrastBetween(mixed, from) >= contrast) ?? towards
  );
}
