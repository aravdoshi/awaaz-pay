// Phone services for the installed Android app. On the web these fall back to the browser.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { App } from '@capacitor/app';

export const isNative = Capacitor.isNativePlatform();
export const langCode = l => (l === 'hi' ? 'hi-IN' : l === 'mr' ? 'mr-IN' : 'en-IN');

// --- Text to speech (the phone's own voices; Marathi falls back to Hindi if not installed) ---
const supported = {};
let speakToken = 0;
async function pickLang(lang) {
  const list = lang === 'mr' ? ['mr-IN', 'hi-IN'] : lang === 'hi' ? ['hi-IN'] : ['en-IN', 'en-GB', 'en-US'];
  for (const l of list) {
    if (supported[l] === undefined) {
      try { supported[l] = (await TextToSpeech.isLanguageSupported({ lang: l })).supported; } catch (e) { supported[l] = false; }
    }
    if (supported[l]) return l;
  }
  return list[0];
}
export async function nativeSpeak(text, lang, rate) {
  const mine = ++speakToken;
  try { await TextToSpeech.stop(); } catch (e) { /* nothing playing */ }
  const l = await pickLang(lang);
  if (mine !== speakToken) return; // a newer message replaced this one
  TextToSpeech.speak({ text, lang: l, rate, pitch: 1, volume: 1, category: 'playback', queueStrategy: 0 }).catch(() => {});
}
export function nativeStopSpeech() { speakToken++; TextToSpeech.stop().catch(() => {}); }
export function openVoiceInstall() { return TextToSpeech.openInstall().catch(() => {}); }
export async function hasVoiceFor(lang) {
  const l = await pickLang(lang);
  return !!supported[l] && (lang !== 'mr' || l === 'mr-IN' || supported['hi-IN']);
}

// --- Speech recognition (voice commands) ---
export async function nativeListen(lang) {
  const { available } = await SpeechRecognition.available();
  if (!available) { const e = new Error('unavailable'); e.code = 'unavailable'; throw e; }
  let p = await SpeechRecognition.checkPermissions();
  if (p.speechRecognition !== 'granted') p = await SpeechRecognition.requestPermissions();
  if (p.speechRecognition !== 'granted') { const e = new Error('denied'); e.code = 'denied'; throw e; }
  const r = await SpeechRecognition.start({ language: langCode(lang), maxResults: 5, popup: false, partialResults: false, prompt: '' });
  return (r && r.matches) || [];
}
export function nativeStopListening() { SpeechRecognition.stop().catch(() => {}); }

// --- Android back button ---
export function onBackButton(handler) {
  if (!isNative) return () => {};
  const p = App.addListener('backButton', handler);
  return () => { p.then(h => h.remove()).catch(() => {}); };
}
export function leaveApp() { (App.minimizeApp ? App.minimizeApp() : App.exitApp()).catch(() => {}); }
