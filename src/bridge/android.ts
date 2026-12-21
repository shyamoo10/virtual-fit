/**
 * Android WebView bridge.
 *
 * Forwarding: every plugin event is sent to Android via
 * window.AndroidBridge.postMessage(JSON.stringify({type, payload})).
 *
 * Receiving: window.VirtualFitNative.dispatch(jsonString) accepts:
 *   { op: 'init', avatarUrl, theme?, mode?, sizes?, colors?, outfits?, showUI?, bridge? }
 *   { op: 'loadOutfit', item }
 *   { op: 'swapItem', item }
 *   { op: 'setSize', size }
 *   { op: 'setColor', hex }
 *   { op: 'setTheme', theme?, mode? }
 *   { op: 'resetCamera' }
 *   { op: 'destroy' }
 *
 * Only enabled when options.bridge === true (or auto-detected for IIFE builds
 * when window.AndroidBridge exists).
 */

type NativeOp =
  | 'init'
  | 'loadOutfit'
  | 'swapItem'
  | 'setSize'
  | 'setColor'
  | 'setTheme'
  | 'resetCamera'
  | 'destroy'

interface NativeCommand {
  op: NativeOp
  [key: string]: unknown
}

export function setupAndroidBridge(
  instance: VirtualFitInstance,
  bridgeEnabled: boolean
): { destroy: () => void } | null {
  if (!bridgeEnabled) return null
  if (typeof window === 'undefined') return null
  if (!(window as unknown as { AndroidBridge?: unknown }).AndroidBridge) return null

  const androidBridge = (window as unknown as {
    AndroidBridge: { postMessage: (msg: string) => void }
  }).AndroidBridge

  // Forward plugin events to Android
  const events: string[] = [
    'ready',
    'progress',
    'error',
    'outfitChanged',
    'sizeChanged',
    'colorChanged',
    'themeChanged',
  ]

  const listeners: Array<{ event: string; cb: (payload?: unknown) => void }> = []

  events.forEach((event) => {
    const cb = (payload?: unknown) => {
      try {
        androidBridge.postMessage(
          JSON.stringify({ type: event, payload })
        )
      } catch {
        // swallow bridge send errors
      }
    }
    instance.on(event as VirtualFitEvent, cb)
    listeners.push({ event, cb })
  })

  // Expose dispatch to Android
  const dispatch = (json: string): void => {
    try {
      const cmd = JSON.parse(json) as NativeCommand
      if (!cmd || typeof cmd.op !== 'string') {
        sendError('INVALID_COMMAND', 'Missing op field')
        return
      }

      switch (cmd.op) {
        case 'init':
          // Re-init not supported via bridge after initial setup
          sendError('NOT_SUPPORTED', 'init via bridge is not supported after setup')
          break
        case 'loadOutfit':
          instance.loadOutfit(cmd.item as never)
          break
        case 'swapItem':
          instance.swapItem(cmd.item as never)
          break
        case 'setSize':
          instance.setSize(String(cmd.size))
          break
        case 'setColor':
          instance.setColor(String(cmd.hex))
          break
        case 'setTheme':
          instance.setTheme(cmd.theme as never, cmd.mode as never)
          break
        case 'resetCamera':
          instance.resetCamera()
          break
        case 'destroy':
          instance.destroy()
          break
        default:
          sendError('UNKNOWN_OP', `Unknown op: ${cmd.op}`)
      }
    } catch (err) {
      sendError('BRIDGE_ERROR', err instanceof Error ? err.message : String(err))
    }
  }

  function sendError(code: string, message: string): void {
    try {
      androidBridge.postMessage(JSON.stringify({ type: 'error', payload: { code, message } }))
    } catch {
      // swallow
    }
  }

  ;(window as unknown as { VirtualFitNative?: { dispatch: (json: string) => void } }).VirtualFitNative =
    { dispatch }

  return {
    destroy: () => {
      listeners.forEach(({ event, cb }) => {
        ;(instance as unknown as { off: (e: string, c: (p?: unknown) => void) => void }).off(
          event,
          cb
        )
      })
      ;(window as unknown as { VirtualFitNative?: unknown }).VirtualFitNative = undefined
    },
  }
}

import type { VirtualFitEvent, VirtualFitInstance } from '../types'
