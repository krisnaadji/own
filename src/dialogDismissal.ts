export function shouldDismissBackdrop(isBackdrop: boolean, millisecondsSinceOpen: number) {
  return isBackdrop && millisecondsSinceOpen >= 300;
}
