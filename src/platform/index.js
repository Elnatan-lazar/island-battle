// Platform layer: everything that differs between the website, the installed web app (PWA)
// and the Android / iOS apps (Capacitor). The game talks to the device only through this module.
import { Capacitor } from '@capacitor/core';

export const native = Capacitor.isNativePlatform();
export const os = Capacitor.getPlatform(); // 'web' | 'android' | 'ios'

// events the game listens to: 'pause' (app hidden / call / home button), 'resume', 'back' (Android back button)
const handlers = {};
export const on = (ev, fn) => (handlers[ev] ||= []).push(fn);
const emit = (ev) => (handlers[ev] || []).forEach((f) => { try { f(); } catch (e) { console.error(e); } });

// saved data: settings and story progress. In the apps it is kept in native storage,
// which the OS does not wipe the way it may wipe a web view's localStorage.
const KEYS = ['ib-settings', 'ib-story', 'ib-lang'];

export async function init() {
  document.documentElement.classList.add('plat-' + os);
  document.addEventListener('visibilitychange', () => emit(document.hidden ? 'pause' : 'resume'));
  if (native) {
    const [{ Preferences }, { App }, { StatusBar }] = await Promise.all([
      import('@capacitor/preferences'), import('@capacitor/app'), import('@capacitor/status-bar')]);
    for (const key of KEYS) {
      try { const { value } = await Preferences.get({ key }); if (value != null) localStorage.setItem(key, value); } catch { /* keep going */ }
    }
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      setItem.call(this, k, v);
      if (this === window.localStorage && KEYS.includes(k)) Preferences.set({ key: k, value: String(v) }).catch(() => {});
    };
    App.addListener('backButton', () => emit('back'));
    App.addListener('pause', () => emit('pause'));
    App.addListener('resume', () => emit('resume'));
    StatusBar.hide().catch(() => {});
  } else if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext && window.top === window) {
    // offline play for the website / installed web app. Skipped inside frames such as the
    // claude.ai artifact viewer, which refuses service workers.
    try { const { registerSW } = await import('virtual:pwa-register'); registerSW({ immediate: true }); } catch { /* online only */ }
  }
}

export function exitApp() {
  if (native) import('@capacitor/app').then(({ App }) => App.exitApp());
}

// screen orientation: 'auto' follows the device, 'landscape' or 'portrait' locks it.
// The apps lock it natively; a browser can lock only in full screen or as an installed app, so a refusal there is ignored.
export async function setOrientation(mode) {
  try {
    if (native) {
      const { ScreenOrientation } = await import('@capacitor/screen-orientation');
      if (mode === 'auto') await ScreenOrientation.unlock(); else await ScreenOrientation.lock({ orientation: mode });
      return true;
    }
    const so = screen.orientation;
    if (!so) return false;
    if (mode === 'auto') { so.unlock && so.unlock(); return true; }
    await so.lock(mode);
    return true;
  } catch (e) { return false; }
}

// the web can go full screen on a tap; the apps already are
export const canFullscreen = !native && !!document.documentElement.requestFullscreen;

// default graphics quality for this device: 0 low, 1 medium, 2 high.
// The game also lowers it by itself if the frame rate stays low (see core/loop.js).
export function qualityTier() {
  const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  const touch = matchMedia('(pointer:coarse)').matches;
  if (mem <= 2 || (touch && cores <= 4)) return 0;
  if (touch || mem <= 4) return 1;
  return 2;
}

// online battles: the server's address is fixed when the site or app is built (VITE_MP_URL);
// while developing on this computer, a local server (cd server && npm run dev)
export const mpUrl = import.meta.env.VITE_MP_URL ||
  (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? `ws://${location.hostname}:8787` : '');
// the website's address, for invite links (the apps have no web address of their own)
export const siteUrl = import.meta.env.VITE_SITE_URL || (native ? '' : location.origin + location.pathname);
// inside a frame such as the claude.ai artifact viewer, connections to other servers are refused
export const framed = window.top !== window;
