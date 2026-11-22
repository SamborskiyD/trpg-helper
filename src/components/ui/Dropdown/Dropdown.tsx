"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./Dropdown.module.css";

export type DropdownOption = {
  value: string;
  label: string;
  /** Optional logo/icon shown before the label. */
  icon?: ReactNode;
  description?: string;
};

type DropdownProps = {
  /** Accessible name of the control. */
  label: string;
  options: readonly DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

/** Listbox-style select that can show an icon next to every option. */
export function Dropdown({ label, options, value, onChange, className }: DropdownProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the keyboard-highlighted option visible in long lists.
  useEffect(() => {
    if (open) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, id]);

  function openList() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    setOpen(false);
    triggerRef.current?.focus();
    if (option && option.value !== value) onChange(option.value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList();
        else setActiveIndex((i) => Math.min(i + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) openList();
        else setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
      case "End": {
        event.preventDefault();
        const target = event.key === "Home" ? 0 : options.length - 1;
        if (!open) setOpen(true);
        setActiveIndex(target);
        break;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        if (open) choose(activeIndex);
        else openList();
        break;
      case "Escape":
      case "Tab":
        setOpen(false);
        break;
    }
  }

  const listId = `${id}-list`;

  return (
    <div className={cx(styles.root, className)} ref={rootRef}>
      <button
        aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className={styles.trigger}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        ref={triggerRef}
        role="combobox"
        type="button"
      >
        {selected?.icon ? <span className={styles.icon}>{selected.icon}</span> : null}
        <span className={styles.text}>{selected?.label}</span>
        <svg aria-hidden="true" className={cx(styles.chevron, open && styles.open)} viewBox="0 0 20 20">
          <path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        </svg>
      </button>

      {open ? (
        <ul aria-label={label} className={styles.list} id={listId} role="listbox">
          {options.map((option, index) => (
            <li
              aria-selected={option.value === value}
              className={cx(
                styles.option,
                index === activeIndex && styles.active,
                option.value === value && styles.selected,
              )}
              id={`${id}-option-${index}`}
              key={option.value}
              onClick={() => choose(index)}
              onMouseDown={(event) => event.preventDefault()} // keep focus on the trigger
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
            >
              {option.icon ? <span className={styles.icon}>{option.icon}</span> : null}
              <span className={styles.optionText}>
                <span className={styles.optionLabel}>{option.label}</span>
                {option.description ? (
                  <span className={styles.description}>{option.description}</span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
