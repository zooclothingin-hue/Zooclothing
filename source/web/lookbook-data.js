// Store references only. Product photos, colours and names stay in sync.
export function lookbookProducts(products, selection) {
  const visible = products.filter(p => p.status === "published" && p.image);
  if (selection?.mode === "manual") {
    const byId = new Map(visible.map(p => [p.id, p]));
    return (selection.ids || []).slice(0, 4).map(id => byId.get(id)).filter(Boolean);
  }
  return visible
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    .slice(0, 4);
}

export function lookbookSheets(products, selection) {
  return lookbookProducts(products, selection)
    .map((p, i) => ({
      productId: p.id,
      image: p.image,
      tile: p.image === "assets/catalog.webp" && Number.isInteger(p.tile) ? p.tile : undefined,
      alt: p.name + " · " + p.color,
      code: "Look 0" + (i + 1),
      title: p.name,
      detail: p.color
    }));
}
