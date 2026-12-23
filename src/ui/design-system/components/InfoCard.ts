import type { Icon } from '../artwork/Icon';
import { element } from '../element';
import { fitted } from '../typeset';
import { bigNumber, type BigNumberOptions } from './BigNumber';
import { iconCircle } from './IconCircle';

export interface IconRow {
  readonly title: string;
  readonly icon: Icon;
}

export interface SummaryRow {
  readonly label: string;
  readonly value: string;
  readonly icon: Icon;
}

/** The plain rounded surface that groups rows or tiles. It has no action of its own. */
function infoCard(children: readonly Node[], modifier = ''): HTMLDivElement {
  return element('div', { className: `info-card${modifier}`, children });
}

/** Statements with an icon each. */
export function featureCard(rows: readonly IconRow[]): HTMLDivElement {
  return infoCard([
    element('ul', {
      className: 'rows',
      // Safari stops announcing a list without markers unless the role is explicit.
      attributes: { role: 'list' },
      children: rows.map((row) =>
        element('li', {
          className: 'feature-row',
          children: [
            iconCircle(row.icon, 'medium'),
            element('span', { text: row.title }),
          ],
        }),
      ),
    }),
  ]);
}

/** Labels with their values. A value moves under its label when both do not fit on one line. */
export function summaryCard(rows: readonly SummaryRow[]): HTMLDivElement {
  return infoCard([
    element('dl', {
      className: 'rows',
      children: rows.map((row) =>
        element('div', {
          className: 'summary-row',
          children: [
            element('dt', {
              children: [
                iconCircle(row.icon, 'small'),
                document.createTextNode(row.label),
              ],
            }),
            element('dd', { text: row.value }),
          ],
        }),
      ),
    }),
  ]);
}

/** At most two lines that may shrink to 80%, as the design says. */
const TILE_FIT = { lines: 2, minimumPercent: 80 } as const;

/** One large number above tiles that share the width equally. */
export function targetCard(
  target: BigNumberOptions,
  tiles: readonly IconRow[],
): HTMLDivElement {
  return infoCard(
    [
      bigNumber(target),
      element('ul', {
        className: 'icon-tiles',
        attributes: { role: 'list' },
        children: tiles.map((tile) =>
          element('li', {
            className: 'icon-tile',
            children: [
              iconCircle(tile.icon, 'medium'),
              fitted(element('span', { text: tile.title }), TILE_FIT),
            ],
          }),
        ),
      }),
    ],
    ' info-card--centered',
  );
}
