import styles from '../components/HeaderToggle/HeaderToggle.module.css';

const STYLE_ID = 'ytq-header-toggle-styles';

export function ensureHeaderToggleStyles(): void {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .${styles.button} {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: none;
      background: rgba(15, 15, 15, 0.9);
      color: #fff;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
      transition: background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
    }

    .${styles.button}:hover {
      background: rgba(15, 15, 15, 1);
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
    }

    .${styles.button}:active {
      transform: translateY(1px);
    }

    .${styles.icon} {
      width: 16px;
      height: 16px;
    }
  `;

  document.head.appendChild(style);
}
