import { getCategoryTree } from "./queries";

/** Flat, labelled list for category <select> inputs (sub-categories show as "Parent › Child"). */
export async function getCategoryOptions() {
  const tree = await getCategoryTree();
  return tree.flatMap((p) => [
    { id: p.id, label: p.name },
    ...p.children.map((c) => ({ id: c.id, label: `${p.name} › ${c.name}` })),
  ]);
}
