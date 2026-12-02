/** Opens another page in this tab. On its own so the tests can follow where the page goes. */
export function navigate(url: string) {
  window.location.assign(url)
}
