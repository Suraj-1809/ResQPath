/* ==========================================================================
   ResQPath — Core JavaScript Engine
   ========================================================================== */

/**
 * 1. ResQStore — Robust LocalStorage Controller with Typed Keys
 */
const ResQStore = (function() {
  const KEYS = {
    SOS_STATE: "resqpath_sos_active",
    SOS_DATA: "resqpath_sos_data",
    USER_LOCATION: "resqpath_user_location",
    HELP_REQUESTS: "resqpath_help_requests",
    EMERGENCY_CONTACTS: "resqpath_emergency_contacts",
    USER_PROFILE: "resqpath_user_profile",
    ONBOARDING_COMPLETE: "resqpath_onboarding_complete"
  };

  function getItem(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error(`[ResQStore] Error reading key "${key}":`, e);
      return defaultValue;
    }
  }

  function setItem(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[ResQStore] Error writing key "${key}":`, e);
      return false;
    }
  }

  function removeItem(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error(`[ResQStore] Error removing key "${key}":`, e);
      return false;
    }
  }

  return {
    KEYS,
    getItem,
    setItem,
    removeItem,

    // SOS State Helpers
    getSOSState: function() {
      return getItem(KEYS.SOS_STATE, false);
    },
    setSOSState: function(active, sosPayload = null) {
      setItem(KEYS.SOS_STATE, !!active);
      if (active && sosPayload) {
        setItem(KEYS.SOS_DATA, sosPayload);
      } else if (!active) {
        removeItem(KEYS.SOS_DATA);
      }
    },
    getSOSData: function() {
      return getItem(KEYS.SOS_DATA, null);
    },

    // Help Requests Helpers
    getHelpRequests: function() {
      return getItem(KEYS.HELP_REQUESTS, []);
    },
    addHelpRequest: function(request) {
      const requests = this.getHelpRequests();
      const newRequest = {
        id: "REQ-" + Date.now(),
        timestamp: new Date().toISOString(),
        status: "Pending",
        ...request
      };
      requests.unshift(newRequest);
      setItem(KEYS.HELP_REQUESTS, requests);
      return newRequest;
    },

    // Emergency Contacts Helpers
    getContacts: function() {
      const defaultContacts = [
        { id: "C1", name: "Primary Kin / Spouse", phone: "+1-555-019-2831", relationship: "Family" },
        { id: "C2", name: "Neighborhood Warden", phone: "+1-555-014-9922", relationship: "Community Leader" }
      ];
      return getItem(KEYS.EMERGENCY_CONTACTS, defaultContacts);
    },
    addContact: function(contact) {
      const contacts = this.getContacts();
      const newContact = { id: "CNT-" + Date.now(), ...contact };
      contacts.push(newContact);
      setItem(KEYS.EMERGENCY_CONTACTS, contacts);
      return newContact;
    },
    deleteContact: function(id) {
      const contacts = this.getContacts().filter(c => c.id !== id);
      setItem(KEYS.EMERGENCY_CONTACTS, contacts);
    },

    // Profile Helpers
    getProfile: function() {
      return getItem(KEYS.USER_PROFILE, {
        name: "Emergency User",
        bloodGroup: "O+",
        medicalNotes: "No known allergies. Asthma inhaler in bag.",
        phone: "+1-555-012-9988",
        address: "742 Evergreen Terrace, Sector 4"
      });
    },
    saveProfile: function(profile) {
      return setItem(KEYS.USER_PROFILE, profile);
    },

    // Onboarding Helpers
    getOnboardingComplete: function() {
      return getItem(KEYS.ONBOARDING_COMPLETE, false);
    },
    setOnboardingComplete: function(complete = true) {
      return setItem(KEYS.ONBOARDING_COMPLETE, !!complete);
    },

    // Location Cache Helpers
    getLocationCache: function() {
      return getItem(KEYS.USER_LOCATION, null);
    },
    setLocationCache: function(coords) {
      return setItem(KEYS.USER_LOCATION, {
        lat: coords.lat,
        lng: coords.lng,
        accuracy: coords.accuracy || null,
        timestamp: Date.now()
      });
    }
  };
})();

/**
 * 2. ResQToast — Notification Snackbar Controller
 */
const ResQToast = (function() {
  let containerEl = null;
  let activeTimeout = null;

  function getContainer() {
    if (!containerEl) {
      containerEl = document.querySelector(".toast-container");
      if (!containerEl) {
        containerEl = document.createElement("div");
        containerEl.className = "toast-container";
        document.querySelector(".app-container")?.appendChild(containerEl) || document.body.appendChild(containerEl);
      }
    }
    return containerEl;
  }

  function show(message, type = "info", durationMs = 3500) {
    const container = getContainer();
    
    // Clear existing toast if present
    container.innerHTML = "";
    if (activeTimeout) clearTimeout(activeTimeout);

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "ℹ️";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "⚠️";
    if (type === "warning") icon = "🔔";

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Trigger slide-in animation
    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    // Auto-dismiss
    activeTimeout = setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, durationMs);
  }

  return {
    show
  };
})();

/**
 * 3. ResQGeo — Geolocation Controller & Haversine Distance Calculation
 */
const ResQGeo = (function() {
  /**
   * Calculates Haversine distance between two lat/lng coordinates in kilometers.
   */
  function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
  }

  /**
   * Fetches user position via browser Geolocation API
   */
  function getCurrentLocation(options = {}) {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const errorMsg = "Geolocation is not supported by your browser.";
        ResQToast.show(errorMsg, "error");
        reject(new Error(errorMsg));
        return;
      }

      const geoOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
        ...options
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          ResQStore.setLocationCache(coords);
          resolve(coords);
        },
        (error) => {
          let humanMessage = "Unable to retrieve your location.";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              humanMessage = "Location permission denied. Please allow location access for emergency routing.";
              break;
            case error.POSITION_UNAVAILABLE:
              humanMessage = "Location information is currently unavailable.";
              break;
            case error.TIMEOUT:
              humanMessage = "Location request timed out. Falling back to last known saved location.";
              break;
          }
          console.warn("[ResQGeo]", humanMessage, error);
          
          // Check cached location as fallback
          const cached = ResQStore.getLocationCache();
          if (cached) {
            ResQToast.show("Using last known saved location.", "warning");
            resolve(cached);
          } else {
            ResQToast.show(humanMessage, "error");
            reject(new Error(humanMessage));
          }
        },
        geoOptions
      );
    });
  }

  /**
   * Recalculates distances in target data array relative to given coordinates
   */
  function updateDistances(dataArray, userLat, userLng) {
    return dataArray.map(item => {
      if (item.coordinates && item.coordinates.lat && item.coordinates.lng) {
        const dist = haversineDistance(userLat, userLng, item.coordinates.lat, item.coordinates.lng);
        return { ...item, distanceKm: dist };
      }
      return item;
    });
  }

  return {
    haversineDistance,
    getCurrentLocation,
    updateDistances
  };
})();

/**
 * 4. ResQNotify — Browser Push Notification Controller
 */
const ResQNotify = (function() {
  function requestPermission() {
    if (!("Notification" in window)) {
      console.log("[ResQNotify] Desktop notifications not supported.");
      return Promise.resolve("unsupported");
    }

    if (Notification.permission === "granted") {
      return Promise.resolve("granted");
    }

    return Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        ResQToast.show("Emergency notifications enabled", "success");
      }
      return permission;
    });
  }

  function sendNotification(title, options = {}) {
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, {
          icon: "/favicon.ico",
          badge: "/favicon.ico",
          vibrate: [200, 100, 200],
          ...options
        });
      } catch (e) {
        console.error("[ResQNotify] Error showing notification:", e);
      }
    }
  }

  return {
    requestPermission,
    sendNotification
  };
})();

/**
 * 4. Web Audio API Emergency Siren Synthesizer
 */
const ResQAudio = (function() {
  let audioCtx = null;
  let oscillator = null;
  let gainNode = null;

  function initAudioContext() {
    if (!audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        audioCtx = new AudioCtxClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playSiren(durationMs = 3500) {
    try {
      initAudioContext();
      if (!audioCtx) return;

      stopSiren(); // Stop any existing tone

      oscillator = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();

      oscillator.type = "sawtooth";

      // Two-tone emergency siren sweep (600 Hz to 950 Hz back and forth)
      const now = audioCtx.currentTime;
      oscillator.frequency.setValueAtTime(600, now);
      oscillator.frequency.linearRampToValueAtTime(950, now + 0.4);
      oscillator.frequency.linearRampToValueAtTime(600, now + 0.8);
      oscillator.frequency.linearRampToValueAtTime(950, now + 1.2);
      oscillator.frequency.linearRampToValueAtTime(600, now + 1.6);
      oscillator.frequency.linearRampToValueAtTime(950, now + 2.0);
      oscillator.frequency.linearRampToValueAtTime(600, now + 2.4);

      gainNode.gain.setValueAtTime(0.35, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + (durationMs / 1000));

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start(now);
      oscillator.stop(now + (durationMs / 1000));
    } catch (e) {
      console.warn("[ResQAudio] Audio synthesis warning:", e);
    }
  }

  function stopSiren() {
    if (oscillator) {
      try {
        oscillator.stop();
        oscillator.disconnect();
      } catch (e) {}
      oscillator = null;
    }
  }

  return {
    playSiren,
    stopSiren
  };
})();

/**
 * 5. SOS Press-and-Hold (1.5s) Controller
 */
const ResQSOS = (function() {
  let holdTimer = null;
  const HOLD_DURATION_MS = 1500;
  let holdStartTime = 0;

  function init(buttonSelector = ".sos-nav-btn") {
    const btn = document.querySelector(buttonSelector);

    if (btn) {
      function startHold(e) {
        e.preventDefault();
        holdStartTime = Date.now();
        btn.style.transform = "scale(0.92)";

        // Haptic vibration start if supported
        if (navigator.vibrate) {
          navigator.vibrate([50, 50, 50]);
        }

        holdTimer = setTimeout(() => {
          triggerSOSActivation(btn);
        }, HOLD_DURATION_MS);
      }

      function cancelHold() {
        if (holdTimer) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        btn.style.transform = "scale(1)";
      }

      // Touch events
      btn.addEventListener("touchstart", startHold, { passive: false });
      btn.addEventListener("touchend", cancelHold);
      btn.addEventListener("touchcancel", cancelHold);

      // Mouse events
      btn.addEventListener("mousedown", startHold);
      btn.addEventListener("mouseup", cancelHold);
      btn.addEventListener("mouseleave", cancelHold);
      
      // Direct click feedback if clicked without holding
      btn.addEventListener("click", (e) => {
        if (Date.now() - holdStartTime < HOLD_DURATION_MS) {
          ResQToast.show("Press and HOLD SOS for 1.5s to trigger emergency broadcast!", "warning");
        }
      });
    }

    // Initial inline DOM update check
    updateSOSDisplay();
  }

  function updateSOSDisplay() {
    const isSOSActive = ResQStore.getSOSState();
    const sosData = ResQStore.getSOSData();

    // Broadcast custom event so any active page UI can react
    window.dispatchEvent(new CustomEvent("resq:sos-change", { detail: { active: isSOSActive, data: sosData } }));

    // Inline status card update if present in current DOM (#sos-status-card)
    const cardEl = document.querySelector("#sos-status-card");
    if (cardEl) {
      if (isSOSActive) {
        cardEl.classList.add("sos-card-active");
        cardEl.innerHTML = `
          <div class="card-header">
            <span class="badge badge-critical">🚨 SOS DISTRESS ACTIVE</span>
            <span class="text-muted">${sosData && sosData.timestamp ? new Date(sosData.timestamp).toLocaleTimeString() : 'Active Now'}</span>
          </div>
          <div class="card-body">
            <p class="text-bold text-danger">Emergency signal broadcasting to nearby responders & emergency contacts.</p>
            ${sosData && sosData.location ? `<p class="text-muted mt-1">Location: ${sosData.location.lat.toFixed(4)}, ${sosData.location.lng.toFixed(4)}</p>` : ''}
          </div>
          <div class="card-footer">
            <button class="btn btn-outline btn-sm w-full" onclick="ResQSOS.deactivateSOS()">Cancel Emergency Broadcast</button>
          </div>
        `;
      } else {
        cardEl.classList.remove("sos-card-active");
        cardEl.innerHTML = `
          <div class="card-header">
            <span class="badge badge-safe">STANDBY / SAFE</span>
            <span class="card-title">SOS Status</span>
          </div>
          <div class="card-body">
            <p class="text-muted">Press and hold the red SOS button for 1.5 seconds in an emergency.</p>
          </div>
        `;
      }
    }
  }

  function triggerSOSActivation(btnElement) {
    btnElement.style.transform = "scale(1)";
    
    // Custom Haptic Vibration Pattern during activation
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200, 100, 500]);
    }

    // Synthesize loud Web Audio API siren alert
    ResQAudio.playSiren(3500);

    // Attempt geolocation fetch
    ResQGeo.getCurrentLocation().then(coords => {
      const sosData = {
        timestamp: new Date().toISOString(),
        location: coords,
        status: "Active Alert Broadcast"
      };

      ResQStore.setSOSState(true, sosData);
      ResQNotify.sendNotification("CRITICAL: SOS Distress Signal Activated!", {
        body: `Emergency broadcast initiated from (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`
      });

      ResQToast.show("🚨 EMERGENCY SOS ACTIVATED! Dispatching coordinates...", "error", 5000);
      updateSOSDisplay();
    }).catch(err => {
      // Fallback without live coordinates
      const sosData = {
        timestamp: new Date().toISOString(),
        location: null,
        status: "Active Alert Broadcast (Location Pending)"
      };
      ResQStore.setSOSState(true, sosData);
      ResQToast.show("🚨 EMERGENCY SOS ACTIVATED!", "error", 5000);
      updateSOSDisplay();
    });
  }

  function deactivateSOS() {
    ResQAudio.stopSiren();
    ResQStore.setSOSState(false);
    ResQToast.show("SOS Emergency Broadcast Cancelled", "info");
    updateSOSDisplay();
  }

  return {
    init,
    triggerSOSActivation,
    deactivateSOS,
    updateSOSDisplay
  };
})();

/**
 * 6. Bottom Navigation Active-State Controller
 */
const ResQNav = (function() {
  function init() {
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll(".bottom-nav .nav-item");

    navItems.forEach(item => {
      const href = item.getAttribute("href");
      if (!href) return;

      // Match current filename or root index
      if (currentPath.endsWith(href) || (href === "index.html" && (currentPath.endsWith("/") || currentPath.endsWith("index.html")))) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  return {
    init
  };
})();

/**
 * 8. Multi-Language (i18n) Controller
 * Supports English (en), Hindi (hi), Kannada (kn), Spanish (es)
 */
const ResQI18n = (function() {
  const DICTIONARY = {
    en: {
      nav_home: "Home",
      nav_services: "Services",
      nav_alerts: "Alerts",
      nav_community: "Community",
      quick_share_loc: "Share Location",
      quick_vehicles: "Need Vehicles",
      quick_safe_area: "Find Safe Area",
      quick_help: "Need Help",
      police_title: "Police Control",
      ambulance_title: "Ambulance",
      fire_title: "Fire Rescue",
      ndrf_title: "Disaster Control",
      women_title: "Women Helpline",
      senior_title: "Senior Helpline",
      hero_title: "Your Safety, Our Priority",
      hero_sub: "Real-time hazard monitoring & emergency response active."
    },
    hi: {
      nav_home: "गृह",
      nav_services: "सेवाएं",
      nav_alerts: "अलर्ट",
      nav_community: "समुदाय",
      quick_share_loc: "स्थान साझा करें",
      quick_vehicles: "वाहन चाहिए",
      quick_safe_area: "सुरक्षित क्षेत्र खोजें",
      quick_help: "मदद चाहिए",
      police_title: "पुलिस नियंत्रण",
      ambulance_title: "एम्बुलेंस",
      fire_title: "दमकल बचाव",
      ndrf_title: "आपदा नियंत्रण",
      women_title: "महिला हेल्पलाइन",
      senior_title: "वरिष्ठ हेल्पलाइन",
      hero_title: "आपकी सुरक्षा, हमारी प्राथमिकता",
      hero_sub: "वास्तविक समय खतरा निगरानी और आपातकालीन प्रतिक्रिया सक्रिय।"
    },
    kn: {
      nav_home: "ಮನೆ",
      nav_services: "ಸೇವೆಗಳು",
      nav_alerts: "ಎಚ್ಚರಿಕೆಗಳು",
      nav_community: "ಸಮುದಾಯ",
      quick_share_loc: "ಸ್ಥಳ ಹಂಚಿಕೊಳ್ಳಿ",
      quick_vehicles: "ವಾಹನ ಬೇಕು",
      quick_safe_area: "ಸುರಕ್ಷಿತ ಸ್ಥಳ ಹುಡುಕಿ",
      quick_help: "ಸಹಾಯ ಬೇಕು",
      police_title: "ಪೊಲೀಸ್ ನಿಯಂತ್ರಣ",
      ambulance_title: "ಆಂಬ್ಯುಲೆನ್ಸ್",
      fire_title: "ಅಗ್ನಿಶಾಮಕ ಪಡೆ",
      ndrf_title: "ವಿಪತ್ತು ನಿಯಂತ್ರಣ",
      women_title: "ಮಹಿಳಾ ಸಹಾಯವಾಣಿ",
      senior_title: "ಹಿರಿಯ ನಾಗರಿಕರ ಸಹಾಯವಾಣಿ",
      hero_title: "ನಿಮ್ಮ ಸುರಕ್ಷತೆ, ನಮ್ಮ ಆದ್ಯತೆ",
      hero_sub: "ನೈಜ-ಸಮಯದ ವಿಪತ್ತು ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಸಕ್ರಿಯವಾಗಿದೆ."
    },
    es: {
      nav_home: "Inicio",
      nav_services: "Servicios",
      nav_alerts: "Alertas",
      nav_community: "Comunidad",
      quick_share_loc: "Compartir Ubicación",
      quick_vehicles: "Vehículos de Emergencia",
      quick_safe_area: "Buscar Zona Segura",
      quick_help: "Necesito Ayuda",
      police_title: "Control Policial",
      ambulance_title: "Ambulancia",
      fire_title: "Bomberos",
      ndrf_title: "Control de Desastres",
      women_title: "Línea de la Mujer",
      senior_title: "Línea Senior",
      hero_title: "Tu Seguridad, Nuestra Prioridad",
      hero_sub: "Monitoreo de riesgos y respuesta de emergencia en tiempo real."
    }
  };

  function getLanguage() {
    return localStorage.getItem("resqpath_lang") || "en";
  }

  function setLanguage(lang) {
    if (!DICTIONARY[lang]) return;
    localStorage.setItem("resqpath_lang", lang);
    applyTranslations();
  }

  function applyTranslations() {
    const lang = getLanguage();
    const translations = DICTIONARY[lang] || DICTIONARY.en;

    // Translate all elements with data-i18n attribute
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (translations[key]) {
        el.textContent = translations[key];
      }
    });

    // Update Language Selector dropdown if present
    const langSelects = document.querySelectorAll(".lang-select-dropdown");
    langSelects.forEach(select => {
      select.value = lang;
    });
  }

  function injectHeaderLanguageToggle() {
    const headerActions = document.querySelector(".header-actions");
    if (!headerActions || document.querySelector(".lang-select-dropdown")) return;

    const select = document.createElement("select");
    select.className = "lang-select-dropdown";
    select.style.cssText = "background: var(--bg-surface-elevated); border: 1px solid var(--border-color); color: var(--text-main); font-size: 0.76rem; font-weight: 700; padding: 3px 6px; border-radius: var(--radius-sm); cursor: pointer; outline: none; margin-right: 4px;";

    select.innerHTML = `
      <option value="en">🇬🇧 EN</option>
      <option value="hi">🇮🇳 HI</option>
      <option value="kn">🇮🇳 KN</option>
      <option value="es">🇪🇸 ES</option>
    `;

    select.value = getLanguage();

    select.addEventListener("change", (e) => {
      setLanguage(e.target.value);
      if (typeof ResQToast !== "undefined") {
        ResQToast.show(`Language: ${e.target.value.toUpperCase()}`, "info");
      }
    });

    headerActions.insertBefore(select, headerActions.firstChild);
  }

  function init() {
    injectHeaderLanguageToggle();
    applyTranslations();
  }

  return {
    getLanguage,
    setLanguage,
    applyTranslations,
    init
  };
})();

/**
 * 9. Global Application Initializer
 */
document.addEventListener("DOMContentLoaded", () => {
  // Highlight current nav tab
  ResQNav.init();

  // Initialize SOS press-and-hold listener on nav floating SOS button
  ResQSOS.init(".sos-nav-btn");

  // Prompt for notification permission on initial interaction or launch
  ResQNotify.requestPermission();

  // Initialize PWA Offline Engine & Service Worker
  ResQPWA.init();

  // Initialize Multi-Language i18n System
  ResQI18n.init();
});
