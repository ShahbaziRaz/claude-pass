(function () {
  if (!window.location.hostname.includes("claude.ai")) return;

  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("spoof-engine.js");
  script.onload = function () {
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);

  const spoofed = {
    language: "en-US",
    languages: ["en-US", "en"],
    platform: "Win32",
    hardwareConcurrency: 8,
    deviceMemory: 8,
    maxTouchPoints: 0,
    vendor: "Google Inc.",
    productSub: "20030107",
    product: "Gecko",
    appVersion:
      "5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    appCodeName: "Mozilla",
    cookieEnabled: true,
    webdriver: false,
    doNotTrack: null,
  };

  Object.keys(spoofed).forEach((key) => {
    try {
      Object.defineProperty(navigator, key, {
        get: () => spoofed[key],
        set: () => {},
        configurable: false,
        enumerable: true,
      });
    } catch (e) {}
  });

  if (navigator.permissions) {
    const origQuery = navigator.permissions.query;
    navigator.permissions.query = function (descriptor) {
      const granted = [
        "geolocation",
        "clipboard-read",
        "clipboard-write",
        "notifications",
      ];
      if (descriptor && granted.includes(descriptor.name)) {
        return Promise.resolve({ state: "granted" });
      }
      return origQuery.call(this, descriptor);
    };
  }

  if (navigator.geolocation) {
    const fakePos = {
      coords: {
        latitude: 40.7128,
        longitude: -74.006,
        accuracy: 10,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    };

    navigator.geolocation.getCurrentPosition = function (success) {
      success && success(fakePos);
    };
    navigator.geolocation.watchPosition = function (success) {
      success && success(fakePos);
      return 0;
    };
  }

  console.log("[Claude Unshackle] V3 spoofs active.");
})();
