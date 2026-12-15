/** The price of a Menu Item in the given Size, falling back to its base price. */
export function priceFor(item, size) {
  return item.sizePrices && size && item.sizePrices[size] != null ? item.sizePrices[size] : item.price;
}
