import addButtonStyles from '../components/AddButton/AddButton.module.css';

const STYLE_ID = 'ytq-add-button-styles';

export function ensureAddButtonStyles(): void {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .${addButtonStyles.addButton} {
      position: relative;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: none;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 1;
      transition: opacity 0.15s ease, transform 0.15s ease, background 0.15s ease;
      z-index: 100;
      font-family: Roboto, Arial, sans-serif;
      line-height: 1;
      padding: 0;
    }

    .${addButtonStyles.addButton}:hover {
      background: #ff0000;
      transform: scale(1.1);
    }

    .${addButtonStyles.addButton}.${addButtonStyles.added} {
      background: #2e7d32;
      opacity: 1;
    }

    .${addButtonStyles.watchButton} {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0 16px;
      height: 36px;
      border-radius: 18px;
      border: none;
      background: var(--ytq-btn-bg, rgba(255, 255, 255, 0.1));
      color: var(--ytq-btn-color, #fff);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      font-family: 'Roboto', Arial, sans-serif;
      transition: background 0.15s ease;
      white-space: nowrap;
    }

    .${addButtonStyles.watchButton}:hover {
      background: var(--ytq-btn-hover-bg, rgba(255, 255, 255, 0.2));
    }

    .${addButtonStyles.watchButton}.${addButtonStyles.added} {
      background: #2e7d32;
      color: #fff;
    }

    .${addButtonStyles.watchButtonIcon} {
      font-size: 18px;
      line-height: 1;
    }
  `;

  document.head.appendChild(style);
}
