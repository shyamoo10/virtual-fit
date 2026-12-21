import type { VirtualFitTheme } from '../types'

export const COLOR_VAR_MAP: Record<string, string> = {
  primary: '--vf-primary',
  primaryText: '--vf-primary-text',
  accent: '--vf-accent',
  bg: '--vf-bg',
  surface: '--vf-surface',
  surfaceAlt: '--vf-surface-alt',
  border: '--vf-border',
  text: '--vf-text',
  textMuted: '--vf-text-muted',
  selected: '--vf-selected',
  selectedBorder: '--vf-selected-border',
}

const RADIUS_VAR_MAP: Record<string, string> = {
  card: '--vf-radius-card',
  control: '--vf-radius-control',
  chip: '--vf-radius-chip',
}

const CSS = `
.vf-container {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: var(--vf-radius-card);
  border: 1px solid var(--vf-border);
  background: var(--vf-surface);
  color: var(--vf-text);
  font-family: var(--vf-font);
  overflow: hidden;
  box-shadow: var(--vf-shadow);
  display: block;
}

.vf-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
}

.vf-fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--vf-space);
  color: var(--vf-text-muted);
  font-family: var(--vf-font);
  font-size: 14px;
  background: var(--vf-surface);
  z-index: 10;
  padding: calc(var(--vf-space) * 2);
  box-sizing: border-box;
}

.vf-fallback button {
  background: var(--vf-primary);
  color: var(--vf-primary-text);
  border: none;
  border-radius: var(--vf-radius-control);
  padding: calc(var(--vf-space) * 0.5) calc(var(--vf-space) * 1.5);
  font: inherit;
  cursor: pointer;
}

.vf-fallback button:hover {
  opacity: 0.9;
}

/* ---- UI components ---- */

.vf-ui {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: calc(var(--vf-space) * 1.5);
  display: flex;
  flex-direction: column;
  gap: var(--vf-space);
  background: var(--vf-surface);
  border-top: 1px solid var(--vf-border);
  z-index: 20;
  box-sizing: border-box;
}

.vf-control-group {
  display: flex;
  align-items: center;
  gap: var(--vf-space);
  flex-wrap: wrap;
}

.vf-control-label {
  font: inherit;
  font-size: 12px;
  color: var(--vf-text-muted);
  white-space: nowrap;
}

.vf-size-chip {
  border-radius: var(--vf-radius-chip);
  border: 1px solid var(--vf-border);
  background: var(--vf-surface);
  color: var(--vf-text);
  padding: calc(var(--vf-space) * 0.5) var(--vf-space);
  font: inherit;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  min-height: 44px;
  min-width: 44px;
  text-align: center;
}

.vf-size-chip.is-selected {
  background: var(--vf-selected);
  border-color: var(--vf-selected-border);
  color: var(--vf-neutral-dark);
}

.vf-size-chip:focus-visible {
  outline: 2px solid var(--vf-primary);
  outline-offset: 2px;
}

.vf-color-picker {
  display: flex;
  align-items: center;
  gap: calc(var(--vf-space) * 0.5);
}

.vf-color-swatch {
  width: 32px;
  height: 32px;
  border-radius: var(--vf-radius-round);
  border: 2px solid var(--vf-border);
  background: var(--vf-surface);
  cursor: pointer;
  box-sizing: border-box;
}

.vf-color-swatch.is-selected {
  border-color: var(--vf-neutralDark);
  box-shadow: 0 0 0 2px var(--vf-neutralDark);
}

.vf-color-swatch:focus-visible {
  outline: 2px solid var(--vf-primary);
  outline-offset: 2px;
}

.vf-outfit-picker {
  display: flex;
  gap: var(--vf-space);
  overflow-x: auto;
  padding-bottom: var(--vf-space);
}

.vf-outfit-card {
  border-radius: var(--vf-radius-card);
  border: 1px solid var(--vf-border);
  background: var(--vf-surface);
  width: 72px;
  height: 96px;
  overflow: hidden;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}

.vf-outfit-card.is-selected {
  border-color: var(--vf-selected-border);
  box-shadow: 0 0 0 2px var(--vf-selected);
}

.vf-outfit-card:focus-visible {
  outline: 2px solid var(--vf-primary);
  outline-offset: 2px;
}

.vf-outfit-thumb {
  width: 100%;
  height: 72px;
  object-fit: cover;
  background: var(--vf-surfaceAlt);
  display: block;
}

.vf-outfit-thumb-wrap {
  width: 100%;
  height: 72px;
  position: relative;
  overflow: hidden;
}

.vf-outfit-fallback {
  position: absolute;
  inset: 0;
  display: none;
  align-items: center;
  justify-content: center;
  color: var(--vf-primaryText);
  font: inherit;
  font-weight: 700;
  font-size: 16px;
}

.vf-outfit-name {
  font: inherit;
  font-size: 11px;
  color: var(--vf-text);
  padding: calc(var(--vf-space) * 0.5);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vf-loader {
  width: 100%;
}

.vf-loader-bar {
  height: 4px;
  background: var(--vf-surfaceAlt);
  border-radius: var(--vf-radius-control);
  overflow: hidden;
  width: 100%;
}

.vf-loader-progress {
  height: 100%;
  background: var(--vf-primary);
  width: 0%;
  transition: width 0.1s ease;
}

.vf-button {
  border-radius: var(--vf-radius-control);
  border: none;
  padding: calc(var(--vf-space) * 0.5) var(--vf-space);
  font: inherit;
  font-weight: 600;
  font-size: 12px;
  cursor: pointer;
  min-height: 44px;
  min-width: 80px;
}

.vf-button-primary {
  background: var(--vf-primary);
  color: var(--vf-primaryText);
}

.vf-button-secondary {
  background: var(--vf-neutralDark);
  color: var(--vf-primaryText);
}

.vf-button:focus-visible {
  outline: 2px solid var(--vf-primary);
  outline-offset: 2px;
}

.vf-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`

let stylesInjected = false

export function injectStyles(): void {
  if (stylesInjected) return
  const el = document.createElement('style')
  el.textContent = CSS
  document.head.appendChild(el)
  stylesInjected = true
}

export function applyTheme(container: HTMLElement, theme: VirtualFitTheme): void {
  const style = container.style
  const { colors, radius } = theme

  for (const [key, varName] of Object.entries(COLOR_VAR_MAP)) {
    style.setProperty(varName, colors[key as keyof typeof colors])
  }
  for (const [key, varName] of Object.entries(RADIUS_VAR_MAP)) {
    style.setProperty(varName, radius[key as keyof typeof radius])
  }
  style.setProperty('--vf-font', theme.font)
  style.setProperty('--vf-shadow', theme.shadow)
  style.setProperty('--vf-space', `${theme.spacing}px`)
}
