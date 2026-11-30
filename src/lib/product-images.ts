const files = import.meta.glob<string>("../assets/products/*.jpg", { eager: true, import: "default" });

export function productImage(id: string): string | undefined {
  return files[`../assets/products/${id}.jpg`];
}

const categoryCoverProductId: Record<string, string> = {
  fruits: "p2",
  dairy: "p6",
  snacks: "p13",
  drinks: "p16",
  instant: "p19",
  care: "p20",
  home: "p23",
  baby: "p24",
};

export function categoryImage(categoryId: string): string | undefined {
  const pid = categoryCoverProductId[categoryId];
  return pid ? productImage(pid) : undefined;
}
