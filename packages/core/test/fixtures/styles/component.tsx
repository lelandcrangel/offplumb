import { css, html } from 'lit';

/*
 * An example, which is not code: css`.a { color: #111111 }`
 */
export const styles = css`
  :host {
    padding: ${space};
    color: #222222; /* a comment */
  }
  ${shared}
  .inner { margin: 8px ${edge}; }
`;

export const Badge = ({ width }: Props) => (
  <div
    style={{
      padding: 8,
      width: `${width}px`,
      opacity: 0.5,
      '--depth': width,
      backgroundColor: '#333333',
      lineHeight: 1.5,
    }}
  >
    <i style={{ marginTop: '16px' }} />
    <b style={{ top: 'var(--depth)' }} />
  </div>
);
