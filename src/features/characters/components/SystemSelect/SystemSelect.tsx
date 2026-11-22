"use client";

import { useRouter } from "next/navigation";
import { Dropdown, type DropdownOption } from "@/components/ui";
import { isSystemId, SYSTEM_IDS, SYSTEMS, type SystemId } from "../../systems/meta";

const OPTIONS: DropdownOption[] = SYSTEM_IDS.map((id) => ({
  value: id,
  label: SYSTEMS[id].name,
  description: SYSTEMS[id].tagline,
}));

/** Game-system picker. Selecting a system reloads the list for it. */
export function SystemSelect({ value }: { value: SystemId }) {
  const router = useRouter();
  return (
    <Dropdown
      label="Game system"
      onChange={(next) => {
        if (isSystemId(next)) router.push(`/?system=${next}`);
      }}
      options={OPTIONS}
      value={value}
    />
  );
}
