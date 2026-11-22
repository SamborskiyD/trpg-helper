import { Alert } from "@/components/ui";
import { cx } from "@/lib/cx";
import { buildMausritterInventory, type Slot } from "../../systems/mausritter/inventory";
import type { MausritterSheet } from "../../systems/mausritter/types";
import styles from "./MausritterInventory.module.css";

const PACK_NUMBERS = ["I", "2", "3", "4", "5", "6"]; // the printed sheet uses a serif "I" for 1

function SlotBox({ title, slot }: { title: string; slot: Slot }) {
  return (
    <div className={cx(styles.slot, slot && styles.filled)}>
      <span className={styles.slotTitle}>{title}</span>
      {slot ? (
        <span className={styles.item}>
          {slot.continued ? <span aria-hidden="true">↳ </span> : null}
          {slot.label}
        </span>
      ) : null}
    </div>
  );
}

/** Pips, paw/body slots and the six pack slots, laid out like the printed sheet. */
export function MausritterInventory({ sheet }: { sheet: MausritterSheet | null }) {
  const inventory = sheet ? buildMausritterInventory(sheet) : null;

  return (
    <section aria-labelledby="inventory-title" className={styles.inventory}>
      <div className={styles.head}>
        <h2 className={styles.title} id="inventory-title">
          Inventory
        </h2>
        <div className={styles.pips}>
          <span className={styles.pipsLabel}>Pips</span>
          <span className={styles.pipsValue}>{sheet ? sheet.pips : "—"}</span>
          <span className={styles.pipsMax}>/ 250</span>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.equipped}>
          <div className={styles.grid}>
            <SlotBox slot={inventory?.paws[0] ?? null} title="Main paw" />
            <SlotBox slot={inventory?.body[0] ?? null} title="Body" />
            <SlotBox slot={inventory?.paws[1] ?? null} title="Off paw" />
            <SlotBox slot={inventory?.body[1] ?? null} title="Body" />
          </div>
          <div className={styles.captions}>
            <p>
              <strong>Carried:</strong> Ready to use.
            </p>
            <p>
              <strong>Worn:</strong> Quick to ready.
            </p>
          </div>
        </div>

        <div className={styles.packWrap}>
          <div className={styles.pack}>
            {PACK_NUMBERS.map((number, index) => {
              const slot = inventory?.pack[index] ?? null;
              return (
                <div className={cx(styles.packSlot, slot && styles.filled)} key={number}>
                  <span className={styles.number}>{number}</span>
                  {slot ? <span className={styles.item}>{slot.label}</span> : null}
                </div>
              );
            })}
          </div>
          <p className={styles.caption}>
            <strong>Pack:</strong> Takes time to ready. During combat, requires an action to retrieve.
          </p>
        </div>
      </div>

      {inventory?.overflow.length ? (
        <Alert tone="error">Too much to carry — encumbered: {inventory.overflow.join(", ")}.</Alert>
      ) : null}
    </section>
  );
}
