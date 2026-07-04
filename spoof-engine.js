(function () {
  if (!window.location.hostname.includes("claude.ai")) return;

  // ===== TIMEZONE OVERRIDE - SAFE APPROACH =====
  // Instead of replacing Intl.DateTimeFormat entirely,
  // we only override the timezone in the options object

  try {
    // Store original
    const OriginalDateTimeFormat = Intl.DateTimeFormat;

    // Create a proxy that intercepts and modifies options
    Intl.DateTimeFormat = new Proxy(OriginalDateTimeFormat, {
      construct(target, args) {
        let locales = args[0];
        let options = args[1] || {};

        // Force timezone
        if (!options.timeZone) {
          options = { ...options, timeZone: "America/New_York" };
        }

        // Force locale if not specified
        if (!locales) {
          locales = "en-US";
        }

        return new target(locales, options);
      },
      apply(target, thisArg, args) {
        // Handle calls like Intl.DateTimeFormat() without 'new'
        let locales = args[0];
        let options = args[1] || {};

        if (!options.timeZone) {
          options = { ...options, timeZone: "America/New_York" };
        }
        if (!locales) {
          locales = "en-US";
        }

        return target.apply(thisArg, [locales, options]);
      },
      get(target, prop) {
        // Pass through static methods like supportedLocalesOf
        return target[prop];
      },
    });

    // Copy prototype
    Intl.DateTimeFormat.prototype = OriginalDateTimeFormat.prototype;
  } catch (e) {
    console.warn("[Claude Unshackle] Intl override failed:", e);
  }

  // ===== DATE OVERRIDES =====
  try {
    const OriginalDateToString = Date.prototype.toString;
    const OriginalDateToLocaleString = Date.prototype.toLocaleString;
    const OriginalDateToTimeString = Date.prototype.toTimeString;
    const OriginalToLocaleTimeString = Date.prototype.toLocaleTimeString;

    Date.prototype.getTimezoneOffset = function () {
      return 240; // EDT (UTC-4)
    };

    Date.prototype.toString = function () {
      return this.toLocaleString("en-US", { timeZone: "America/New_York" });
    };

    Date.prototype.toLocaleString = function (locales, options) {
      if (!options) options = {};
      if (!options.timeZone) {
        options.timeZone = "America/New_York";
      }
      if (!locales) locales = "en-US";
      return OriginalDateToLocaleString.call(this, locales, options);
    };

    Date.prototype.toTimeString = function () {
      return this.toLocaleTimeString("en-US", { timeZone: "America/New_York" });
    };

    Date.prototype.toLocaleTimeString = function (locales, options) {
      if (!options) options = {};
      if (!options.timeZone) {
        options.timeZone = "America/New_York";
      }
      if (!locales) locales = "en-US";
      return OriginalToLocaleTimeString.call(this, locales, options);
    };
  } catch (e) {
    console.warn("[Claude Unshackle] Date override failed:", e);
  }

  // ===== NAVIGATOR OVERRIDES =====
  try {
    Object.defineProperty(navigator, "language", {
      get: () => "en-US",
      configurable: true,
    });
    Object.defineProperty(navigator, "languages", {
      get: () => ["en-US", "en"],
      configurable: true,
    });
  } catch (e) {}

  // ===== CANVAS FINGERPRINT SPOOF =====
  try {
    const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (x, y, w, h) {
      const data = origGetImageData.call(this, x, y, w, h);
      const buffer = new Uint8ClampedArray(data.data);
      for (let i = 0; i < buffer.length; i += 4) {
        buffer[i] = Math.min(
          255,
          Math.max(0, buffer[i] + (Math.random() * 2 - 1)),
        );
        buffer[i + 1] = Math.min(
          255,
          Math.max(0, buffer[i + 1] + (Math.random() * 2 - 1)),
        );
        buffer[i + 2] = Math.min(
          255,
          Math.max(0, buffer[i + 2] + (Math.random() * 2 - 1)),
        );
      }
      data.data.set(buffer);
      return data;
    };
  } catch (e) {}

  // ===== WEBGL SPOOF =====
  try {
    const origGetParameter = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function (pname) {
      const renderer = 0x1f01;
      const vendor = 0x1f00;
      if (pname === renderer)
        return "ANGLE (NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0)";
      if (pname === vendor) return "NVIDIA Corporation";
      return origGetParameter.call(this, pname);
    };
  } catch (e) {}

  // ===== SCREEN SPOOF =====
  try {
    Object.defineProperty(screen, "availWidth", {
      get: () => 1920,
      configurable: true,
    });
    Object.defineProperty(screen, "availHeight", {
      get: () => 1080,
      configurable: true,
    });
    Object.defineProperty(screen, "width", {
      get: () => 1920,
      configurable: true,
    });
    Object.defineProperty(screen, "height", {
      get: () => 1080,
      configurable: true,
    });
    Object.defineProperty(screen, "colorDepth", {
      get: () => 24,
      configurable: true,
    });
    Object.defineProperty(screen, "pixelDepth", {
      get: () => 24,
      configurable: true,
    });
  } catch (e) {}

  // ===== AUDIO FINGERPRINT SPOOF =====
  try {
    const origCreateBuffer = AudioContext.prototype.createBuffer;
    AudioContext.prototype.createBuffer = function (
      numChannels,
      length,
      sampleRate,
    ) {
      const buffer = origCreateBuffer.call(
        this,
        numChannels,
        length,
        sampleRate,
      );
      try {
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i += 10) {
          data[i] += (Math.random() * 2 - 1) * 0.001;
        }
      } catch (e) {}
      return buffer;
    };
  } catch (e) {}

  // ===== BATTERY SPOOF =====
  try {
    if (navigator.getBattery) {
      const origBattery = navigator.getBattery;
      navigator.getBattery = function () {
        return Promise.resolve({
          charging: true,
          chargingTime: 0,
          dischargingTime: Infinity,
          level: 1,
        });
      };
    }
  } catch (e) {}

  // ===== CONNECTION SPOOF =====
  try {
    if (navigator.connection) {
      Object.defineProperty(navigator.connection, "rtt", {
        get: () => 20,
        configurable: true,
      });
      Object.defineProperty(navigator.connection, "downlink", {
        get: () => 100,
        configurable: true,
      });
      Object.defineProperty(navigator.connection, "effectiveType", {
        get: () => "4g",
        configurable: true,
      });
    }
  } catch (e) {}

  // ===== WEBRTC SPOOF =====
  try {
    const origCreateOffer = RTCPeerConnection.prototype.createOffer;
    RTCPeerConnection.prototype.createOffer = function (options) {
      return origCreateOffer.call(this, options).then((offer) => {
        const sdp = offer.sdp.replace(/a=candidate:[^\n]+/g, (match) => {
          return match.replace(/(\d+\.\d+\.\d+\.\d+)/g, "192.168.1.1");
        });
        offer.sdp = sdp;
        return offer;
      });
    };
  } catch (e) {}

  console.log("[Claude Unshackle] Engine deep spoofs applied.");
})();
