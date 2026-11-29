// Browser detection selects help only. Native installation is capability-detected.
export const installGuides = {
  ios: {
    name: "iPhone & iPad",
    steps: [
      "Open this site in a full browser, not an in-app preview.",
      "Open the browser’s Share menu and choose Add to Home Screen. Scroll through the actions if needed.",
      "If offered, enable Open as Web App, then tap Add.",
    ],
    note: "On iOS/iPadOS 16.4 and later, supported browsers can offer this through Share. On older versions, or if the action is missing, open the link in Safari and use Share → Add to Home Screen. iOS does not offer the in-page automatic install prompt.",
  },
  samsung: {
    name: "Samsung Internet · Android",
    steps: [
      "Open the browser menu (☰).",
      "Choose Add page to → Home screen, or Install / Add to Home screen if that is the action shown.",
      "Confirm Add or Install.",
    ],
    note: "Menu names vary by version and device. Samsung Internet can install a WebAPK on supported Samsung devices. Otherwise the result may be a home-screen shortcut.",
  },
  firefoxAndroid: {
    name: "Firefox · Android",
    steps: [
      "Open Firefox’s ⋮ menu.",
      "Choose Install or Add to Home screen, depending on the browser version.",
      "Confirm the home-screen action.",
    ],
    note: "The browser may create a browser-badged shortcut rather than a standalone installed app. Abide cannot force an install prompt in Firefox.",
  },
  edgeAndroid: {
    name: "Edge · Android",
    steps: [
      "Open Edge’s browser menu.",
      "Look for Add to phone, Add to Home screen, or Install app.",
      "Confirm the action offered by your browser.",
    ],
    note: "The result can be a home-screen shortcut, not a standalone WebAPK. If no action is available, continue in the browser or try a supported full browser.",
  },
  android: {
    name: "Chrome / Brave / other Android browser",
    steps: [
      "Open the full browser’s ⋮ menu.",
      "Look for Install app or Add to Home screen.",
      "Confirm the action offered by the browser.",
    ],
    note: "The automatic button appears only when the browser offers an install prompt. Some browsers/devices create a shortcut instead of a standalone app. Opera and other browsers may use different menu names or omit installation.",
  },
  macSafari: {
    name: "Safari · Mac",
    steps: [
      "Open this site in Safari.",
      "On macOS Sonoma / Safari 17 or later, choose File → Add to Dock.",
      "Confirm the app name and choose Add.",
    ],
    note: "Older Safari/macOS versions may not offer Add to Dock. You can still use Abide as a website.",
  },
  desktop: {
    name: "Chrome / Edge · desktop",
    steps: [
      "Open this site in Chrome or Edge.",
      "Use the install icon in the address bar, or look in the browser menu for Apps / Install this site as an app.",
      "Confirm Install.",
    ],
    note: "Installation availability is controlled by the browser. Firefox desktop does not support standard manifest-based PWA installation; use a bookmark or another supported browser.",
  },
  other: {
    name: "Other browser / not sure",
    steps: [
      "Open this site directly in a full browser.",
      "Check the browser menu or Share menu for Install app or Add to Home screen.",
      "If there is no installation option, bookmark the page and continue using Abide on the web.",
    ],
    note: "An app cannot add a native install capability to an unsupported browser. Choose your device/browser above for more specific instructions.",
  },
};
export function detectInstallGuide(ua = "", platform = "", touchPoints = 0) {
  if (
    /iPhone|iPad|iPod/i.test(ua) ||
    (platform === "MacIntel" && touchPoints > 1)
  )
    return "ios";
  if (/Android/i.test(ua)) {
    if (/SamsungBrowser/i.test(ua)) return "samsung";
    if (/Firefox|Fennec/i.test(ua)) return "firefoxAndroid";
    if (/EdgA/i.test(ua)) return "edgeAndroid";
    return "android";
  }
  if (
    /Macintosh/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/Chrome|Chromium|Edg|OPR/i.test(ua)
  )
    return "macSafari";
  if (/Chrome|Chromium|Edg/i.test(ua)) return "desktop";
  return "other";
}
export function isInAppBrowser(ua = "") {
  return /FBAN|FBAV|Instagram|TikTok|; wv\)|WebView/i.test(ua);
}
