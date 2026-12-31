// Validate the whole bag before changing any inventory, including duplicate rows.
export function reserveStock(products, cart, now = Date.now()) {
  if (!Array.isArray(cart) || cart.length < 1 || cart.length > 30)
    throw Error("Choose between 1 and 30 items before ordering.");
  const requested = new Map();
  const items = cart.map(row => {
    if (!row || typeof row.id !== "string" || !/^[a-zA-Z0-9_-]{2,80}$/.test(row.id) || !Object.hasOwn(products || {}, row.id) ||
        typeof row.size !== "string" || !Number.isSafeInteger(row.qty) || row.qty < 1 || row.qty > 100)
      throw Error("Please review your bag.");
    const p = products[row.id];
    const stock = p?.stock?.[row.size];
    if (!p || p.status !== "published" || !Array.isArray(p.sizes) || !p.sizes.includes(row.size) ||
        !Number.isSafeInteger(stock) || stock < 0 || !Number.isSafeInteger(p.price) || p.price < 100)
      throw Error("Stock changed. Please review your bag.");
    if (p.releaseAt > now) throw Error(p.name + " has not launched yet.");
    const key = JSON.stringify([row.id, row.size]);
    const quantity = (requested.get(key)?.qty || 0) + row.qty;
    if (quantity > stock) throw Error("Stock changed. Please review your bag.");
    requested.set(key, {p, size: row.size, qty: quantity});
    return {productId: p.id, name: p.name, color: p.color, size: row.size,
      qty: row.qty, price: p.price, image: p.image, tile: p.tile ?? null};
  });
  for (const {p, size, qty} of requested.values()) {
    p.stock[size] -= qty;
    p.updatedAt = Math.max(now, (p.updatedAt || 0) + 1);
  }
  return items;
}
