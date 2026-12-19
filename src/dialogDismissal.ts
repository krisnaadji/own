export function shouldDismissBackdrop(isBackdrop: boolean, millisecondsSinceOpen: number, clickCount: number) {
  return isBackdrop && millisecondsSinceOpen >= 300 && clickCount < 2;
}
