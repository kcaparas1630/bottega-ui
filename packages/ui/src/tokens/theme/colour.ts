export const black = "#000000";
export const white = "#ffffff";
const luminanceWhereBlackAndWhiteReadAlike = 0.179;
export const contrastTextNeeds = 4.5;
const smallestContrastAPersonSees = 1.1;
const hoverShare = 0.125;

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

function luminanceOf(colour: string) {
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

export function isDarkerThan(colour: string, other: string) {
  return luminanceOf(colour) < luminanceOf(other);
}

export function darkened(colour: string, share: number) {
  return mix(colour, black, share);
}

export function mostReadableOn(
  fills: readonly string[],
  words: readonly string[],
) {
  const lowestContrastOf = (colour: string) =>
    Math.min(...fills.map((fill) => contrastBetween(colour, fill)));
  const [first = black, ...others] = words;

  return others.reduce(
    (best, colour) =>
      lowestContrastOf(colour) > lowestContrastOf(best) ? colour : best,
    first,
  );
}

export function fillWithHover(
  fill: string,
  page: string,
  words: readonly string[],
) {
  const [away, back] = isDark(page) ? [white, black] : [black, white];
  const shades = [mix(fill, away, hoverShare), mix(fill, back, hoverShare)].map(
    (hover) => {
      const label = mostReadableOn([fill, hover], words);

      return {
        hover,
        label,
        reads: contrastBetween(label, hover) >= contrastTextNeeds,
        tellsApart: contrastBetween(hover, fill) >= smallestContrastAPersonSees,
      };
    },
  );

  return (
    shades.find(({ reads, tellsApart }) => reads && tellsApart) ??
    shades.find(({ reads }) => reads) ??
    shades.find(({ tellsApart }) => tellsApart) ??
    shades[0] ?? { hover: fill, label: mostReadableOn([fill], words) }
  );
}

export function mixesToward(
  from: string,
  towards: string,
  startingShare: number,
  endingShare: number,
) {
  const step = 0.02;
  const steps = Math.ceil((endingShare - startingShare) / step);

  return Array.from({ length: steps + 1 }, (_, index) =>
    mix(from, towards, Math.min(endingShare, startingShare + index * step)),
  );
}

export function mixUntilContrast(
  from: string,
  towards: string,
  startingShare: number,
  contrast: number,
) {
  return (
    mixesToward(from, towards, startingShare, 1).find(
      (mixed) => contrastBetween(mixed, from) >= contrast,
    ) ?? towards
  );
}
