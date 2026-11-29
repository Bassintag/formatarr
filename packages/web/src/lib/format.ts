const numberFormat = new Intl.NumberFormat();

export function formatNumber(v: number) {
  return numberFormat.format(v);
}
