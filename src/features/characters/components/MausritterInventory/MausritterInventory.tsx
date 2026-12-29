import { useTranslations } from "next-intl";
import { Alert } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { MausritterInventory as Inventory, Slot } from "../../systems/mausritter/inventory";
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
export function MausritterInventory({ inventory, pips }: { inventory: Inventory | null; pips: number | null }) {
  const t = useTranslations("sheet.mausritter");
  const strong = (chunks: React.ReactNode) => <strong>{chunks}</strong>;

  return (
    <section aria-labelledby="inventory-title" className={styles.inventory}>
      <div className={styles.head}>
        <h2 className={styles.title} id="inventory-title">
          {t("inventory")}
        </h2>
        <div className={styles.pips}>
          <span className={styles.pipsLabel}>{t("pips")}</span>
          <span className={styles.pipsValue}>{pips ?? "—"}</span>
          <span className={styles.pipsMax}>/ 250</span>
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.equipped}>
          <div className={styles.grid}>
            <SlotBox slot={inventory?.paws[0] ?? null} title={t("mainPaw")} />
            <SlotBox slot={inventory?.body[0] ?? null} title={t("body")} />
            <SlotBox slot={inventory?.paws[1] ?? null} title={t("offPaw")} />
            <SlotBox slot={inventory?.body[1] ?? null} title={t("body")} />
          </div>
          <div className={styles.captions}>
            <p>{t.rich("carried", { strong })}</p>
            <p>{t.rich("worn", { strong })}</p>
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
          <p className={styles.caption}>{t.rich("pack", { strong })}</p>
        </div>
      </div>

      {inventory?.overflow.length ? (
        <Alert tone="error">{t("overflow", { items: inventory.overflow.join(", ") })}</Alert>
      ) : null}
    </section>
  );
}
