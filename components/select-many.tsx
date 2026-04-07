"use client";

import * as React from "react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Field, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectManyProps {
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  options: SelectOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
}

export function SelectMany({
  label,
  placeholder = "Select options...",
  emptyMessage = "No results found.",
  options,
  value,
  defaultValue,
  onValueChange,
  className,
}: SelectManyProps) {
  const anchor = useComboboxAnchor();

  const getLabel = React.useCallback(
    (val: string) => {
      return options.find((opt) => opt.value === val)?.label || val;
    },
    [options],
  );

  return (
    <Field className={cn("w-full", className)}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <Combobox
        multiple
        autoHighlight
        items={options.map((opt) => opt.value)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        itemToStringValue={getLabel}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(selectedValues: string[]) => (
              <React.Fragment>
                {selectedValues.map((val) => (
                  <ComboboxChip key={val} value={val}>
                    {getLabel(val)}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput placeholder={placeholder} />
              </React.Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
          <ComboboxList>
            {(itemValue: string) => (
              <ComboboxItem key={itemValue} value={itemValue}>
                {getLabel(itemValue)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
