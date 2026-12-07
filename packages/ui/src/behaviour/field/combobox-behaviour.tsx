"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useState, type ReactNode } from "react";
import { useFieldCondition } from "./field-context";

export type ComboboxOption = {
  value: string;
  label: string;
  disabled?: boolean | undefined;
};

export type ComboboxClassNames = {
  control?: string | undefined;
  input?: string | undefined;
  clear?: string | undefined;
  arrow?: string | undefined;
  positioner?: string | undefined;
  popup?: string | undefined;
  option?: string | undefined;
  optionMark?: string | undefined;
  optionText?: string | undefined;
  match?: string | undefined;
  empty?: string | undefined;
  status?: string | undefined;
};

export type ComboboxMatchCount = {
  one: string;
  other: string;
};

export type ComboboxBehaviourProperties = {
  options: readonly ComboboxOption[];
  placeholder?: string | undefined;
  value?: string | null | undefined;
  defaultValue?: string | null | undefined;
  onValueChange?: ((value: string | null) => void) | undefined;
  name?: string | undefined;
  required?: boolean | undefined;
  noMatches?: string | undefined;
  matchCount?: ComboboxMatchCount | undefined;
  clearName?: string | undefined;
  showAllName?: string | undefined;
  classNames?: ComboboxClassNames | undefined;
  arrowMark?: ReactNode;
  clearMark?: ReactNode;
  doneMark?: ReactNode;
};

function foldForMatching(text: string) {
  return text
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function lettersOf(text: string) {
  return Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
}

function findTyped(label: string, query: string) {
  const characters = lettersOf(label);
  const origins: number[] = [];
  let folded = "";

  for (const [index, character] of characters.entries()) {
    const foldedCharacter = foldForMatching(character);

    folded += foldedCharacter;
    origins.push(...Array.from(foldedCharacter, () => index));
  }

  const typed = foldForMatching(query);
  const start = folded.indexOf(typed);

  if (typed === "" || start === -1) {
    return undefined;
  }

  const end = origins[start + typed.length] ?? characters.length;

  return {
    before: characters.slice(0, origins[start]).join(""),
    typed: characters.slice(origins[start], end).join(""),
    after: characters.slice(end).join(""),
  };
}

function Marked({
  label,
  query,
  className,
}: {
  label: string;
  query: string;
  className: string | undefined;
}) {
  const found = findTyped(label, query);

  if (found === undefined) {
    return label;
  }

  return (
    <>
      {found.before}
      <span className={className}>{found.typed}</span>
      {found.after}
    </>
  );
}

function fill(template: string, values: Record<string, string>) {
  return template.replaceAll(
    /\{(\w+)\}/g,
    (whole, key: string) => values[key] ?? whole,
  );
}

export function ComboboxBehaviour({
  options,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  noMatches = 'Nothing matches "{query}"',
  matchCount = { one: "{count} match", other: "{count} matches" },
  clearName = "Clear",
  showAllName = "Show all",
  classNames = {},
  arrowMark,
  clearMark,
  doneMark,
}: ComboboxBehaviourProperties) {
  const { invalid, disabled } = useFieldCondition();
  const [query, setQuery] = useState("");
  const matching = options.filter((option) =>
    foldForMatching(option.label).includes(foldForMatching(query)),
  );
  const nothingMatches = fill(noMatches, { query });
  const findValue = (chosen: string | null | undefined) =>
    chosen === undefined
      ? undefined
      : (options.find((option) => option.value === chosen) ?? null);

  return (
    <BaseCombobox.Root<ComboboxOption>
      items={options}
      filteredItems={matching}
      value={findValue(value)}
      defaultValue={findValue(defaultValue)}
      onValueChange={(chosen) => {
        onValueChange?.(chosen === null ? null : chosen.value);
      }}
      onInputValueChange={(typed, details) => {
        setQuery(details.reason === "input-change" ? typed : "");
      }}
      itemToStringLabel={(option) => option.label}
      itemToStringValue={(option) => option.value}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      autoHighlight
      name={name}
      required={required}
      disabled={disabled}
    >
      <BaseCombobox.InputGroup
        className={classNames.control}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <BaseCombobox.Input
          className={classNames.input}
          placeholder={placeholder}
          aria-invalid={invalid ? true : undefined}
        />
        {!disabled && (
          <BaseCombobox.Clear
            className={classNames.clear}
            aria-label={clearName}
          >
            {clearMark}
          </BaseCombobox.Clear>
        )}
        <BaseCombobox.Trigger
          className={classNames.arrow}
          aria-label={showAllName}
          render={(triggerProperties, state) => (
            <button
              {...triggerProperties}
              type="button"
              data-open={state.open ? "" : undefined}
            />
          )}
        >
          {arrowMark}
        </BaseCombobox.Trigger>
      </BaseCombobox.InputGroup>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner
          className={classNames.positioner}
          side="bottom"
          sideOffset={4}
        >
          <BaseCombobox.Popup className={classNames.popup}>
            <BaseCombobox.Status className={classNames.status}>
              {matching.length === 0
                ? nothingMatches
                : fill(
                    matching.length === 1 ? matchCount.one : matchCount.other,
                    { count: String(matching.length) },
                  )}
            </BaseCombobox.Status>
            <BaseCombobox.Empty className={classNames.empty}>
              {nothingMatches}
            </BaseCombobox.Empty>
            <BaseCombobox.List>
              {(option: ComboboxOption) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className={classNames.option}
                  render={(optionProperties, state) => (
                    <div
                      {...optionProperties}
                      data-highlighted={state.highlighted ? "" : undefined}
                      data-chosen={state.selected ? "" : undefined}
                      data-disabled={state.disabled ? "" : undefined}
                    />
                  )}
                >
                  <BaseCombobox.ItemIndicator className={classNames.optionMark}>
                    {doneMark}
                  </BaseCombobox.ItemIndicator>
                  <span className={classNames.optionText}>
                    <Marked
                      label={option.label}
                      query={query}
                      className={classNames.match}
                    />
                  </span>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
