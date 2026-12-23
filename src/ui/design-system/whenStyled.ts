/**
 * Ends when every style sheet of the page has loaded or failed.
 *
 * Safari runs a module without waiting for the style sheets, and a screen that is measured without its styles gets a wrong plan.
 */
export async function whenStyled(): Promise<void> {
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]');
  const isStyled = [...links].every((link) => link.sheet !== null);
  if (isStyled || document.readyState === 'complete') return;
  await new Promise((resolve) => {
    window.addEventListener('load', resolve, { once: true });
  });
}
