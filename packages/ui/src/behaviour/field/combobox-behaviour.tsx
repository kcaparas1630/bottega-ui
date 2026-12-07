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

export type ComboboxMatchNames = {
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
  matchNames?: ComboboxMatchNames | undefined;
  clearName?: string | undefined;
  openName?: string | undefined;
  classNames?: ComboboxClassNames | undefined;
  arrowMark?: ReactNode;
  clearMark?: ReactNode;
  doneMark?: ReactNode;
};

function plain(text: string) {
  return text
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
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
  const start = plain(label).indexOf(plain(query));

  if (query === "" || start === -1) {
    return label;
  }

  const end = start + query.length;

  return (
    <>
      {label.slice(0, start)}
      <span className={className}>{label.slice(start, end)}</span>
      {label.slice(end)}
    </>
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
  noMatches = "Nothing matches",
  matchNames = { one: "match", other: "matches" },
  clearName = "Clear",
  openName = "Show all",
  classNames = {},
  arrowMark,
  clearMark,
  doneMark,
}: ComboboxBehaviourProperties) {
  const { invalid, disabled } = useFieldCondition();
  const [query, setQuery] = useState("");
  const labels = new Map(options.map((option) => [option.value, option.label]));
  const matching = options.filter((option) =>
    plain(option.label).includes(plain(query)),
  );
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
      itemToStringLabel={(option) => labels.get(option.value) ?? ""}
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
          aria-label={openName}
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
                ? `${noMatches} "${query}"`
                : `${String(matching.length)} ${matching.length === 1 ? matchNames.one : matchNames.other}`}
            </BaseCombobox.Status>
            <BaseCombobox.Empty className={classNames.empty}>
              {`${noMatches} "${query}"`}
            </BaseCombobox.Empty>
            <BaseCombobox.List>
              {(option: ComboboxOption) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className={classNames.option}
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
