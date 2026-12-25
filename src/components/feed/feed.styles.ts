import { css } from 'lit';

/**
 * Styles for sta-feed. Every value is a component token with a semantic fallback from
 * src/tokens/tokens.css (CLAUDE.md section 4). The feed is a stack of cards with a gap; each
 * card's look and its focus ring are Card's (card.styles.ts). Logical layout only. No motion:
 * moving focus scrolls the next article into view at once, as focusing does.
 */
export const styles = css`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  [part='base'] {
    display: flex;
    flex-direction: column;
    gap: var(--sta-feed-gap, var(--sta-space-4));
  }
`;
