import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getContactData } from '../lib/contactApi';
import { AGENCY_CONTACT } from '../data/treksData';
import { setDynamicWhatsAppNumber, openWhatsAppBooking as launchWhatsAppBooking } from '../lib/whatsapp';

const ContactContext = createContext(null);

export const DEFAULT_CONTACT_SETTINGS = {
  id: 'global',
  phone: '+91 87912 18377',
  display_phone: '+91 87912 18377',
  whatsapp: '918958489128',
  email: 'bookings@trektoshikhar.com',
  hours: '7:00 AM – 10:00 PM IST (Mon – Sun)',
  emergency_line: '24/7 Active Trail Dispatch & Rescue Helpline',
  response_time: 'Within 15 minutes'
};

// Helper: Normalize WhatsApp Number to E.164 (without leading '+')
export const cleanWhatsAppNumber = (raw) => {
  if (!raw) return '918958489128';
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits || '918958489128';
};

// Helper: Format WhatsApp Number for clean display (e.g. "+91 89584 89128")
export const formatWhatsAppDisplay = (raw) => {
  const clean = cleanWhatsAppNumber(raw);
  if (clean.length === 12 && clean.startsWith('91')) {
    const tenDigits = clean.slice(2);
    return `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;
  }
  return `+${clean}`;
};

// Helper: Clean phone number for tel: link (preserves leading '+' if present)
export const cleanCallNumber = (raw) => {
  if (!raw) return '+918791218377';
  const hasPlus = String(raw).trim().startsWith('+');
  const digits = String(raw).replace(/\D/g, '');
  return hasPlus ? `+${digits}` : (digits.length === 10 ? `+91${digits}` : `+${digits}`);
};

export function ContactProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    // Check localStorage cache for instant SSR/client render
    try {
      const cached = localStorage.getItem('tts_contact_settings_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && (parsed.whatsapp || parsed.phone)) {
          return { ...DEFAULT_CONTACT_SETTINGS, ...parsed };
        }
      }
    } catch {}
    return DEFAULT_CONTACT_SETTINGS;
  });

  const [offices, setOffices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Sync with global helper
  useEffect(() => {
    if (settings?.whatsapp) {
      const cleanWa = cleanWhatsAppNumber(settings.whatsapp);
      setDynamicWhatsAppNumber(cleanWa);
      if (AGENCY_CONTACT) {
        AGENCY_CONTACT.whatsappNumber = cleanWa;
        AGENCY_CONTACT.displayPhone = settings.display_phone || settings.phone || '+91 87912 18377';
      }
    }
  }, [settings]);

  // Fetch live settings from Backend API
  const refreshContactSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getContactData({ admin: false });
      if (res && res.success && res.settings) {
        const newSettings = { ...DEFAULT_CONTACT_SETTINGS, ...res.settings };
        // Ensure whatsapp is normalized
        newSettings.whatsapp = cleanWhatsAppNumber(newSettings.whatsapp);
        setSettings(newSettings);
        if (Array.isArray(res.offices)) {
          setOffices(res.offices);
        }
        try {
          localStorage.setItem('tts_contact_settings_cache', JSON.stringify(newSettings));
        } catch {}
      }
    } catch (err) {
      console.warn('ContactContext fetch failed, keeping fallback:', err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContactSettings();
  }, [refreshContactSettings]);

  // Computed values
  const phone = settings.phone || DEFAULT_CONTACT_SETTINGS.phone;
  const displayPhone = settings.display_phone || settings.phone || DEFAULT_CONTACT_SETTINGS.display_phone;
  const callUrl = `tel:${cleanCallNumber(phone)}`;
  
  const rawWhatsApp = settings.whatsapp || DEFAULT_CONTACT_SETTINGS.whatsapp;
  const whatsapp = cleanWhatsAppNumber(rawWhatsApp);
  const whatsappDisplay = formatWhatsAppDisplay(rawWhatsApp);

  const getWhatsAppUrl = useCallback((customMessage) => {
    const msg = customMessage || 'Namaste TrekToShikhar Team! 🏔️ I am reaching out from your website and would like to inquire about upcoming Himalayan treks, batch dates, and bookings.';
    return `https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`;
  }, [whatsapp]);

  const openWhatsAppBooking = useCallback(({ trek = null, pkg = null, customNote = '' } = {}) => {
    return launchWhatsAppBooking({
      trek,
      pkg,
      customNote,
      whatsappNumber: whatsapp
    });
  }, [whatsapp]);

  const value = {
    settings,
    setSettings,
    phone,
    displayPhone,
    callUrl,
    whatsapp,
    whatsappDisplay,
    email: settings.email || DEFAULT_CONTACT_SETTINGS.email,
    hours: settings.hours || DEFAULT_CONTACT_SETTINGS.hours,
    emergencyLine: settings.emergency_line || DEFAULT_CONTACT_SETTINGS.emergency_line,
    responseTime: settings.response_time || DEFAULT_CONTACT_SETTINGS.response_time,
    offices,
    isLoading,
    getWhatsAppUrl,
    openWhatsAppBooking,
    refreshContactSettings
  };

  return (
    <ContactContext.Provider value={value}>
      {children}
    </ContactContext.Provider>
  );
}

export function useContact() {
  const context = useContext(ContactContext);
  if (!context) {
    // Graceful fallback if rendered outside provider
    const phone = DEFAULT_CONTACT_SETTINGS.phone;
    const displayPhone = DEFAULT_CONTACT_SETTINGS.display_phone;
    const whatsapp = DEFAULT_CONTACT_SETTINGS.whatsapp;
    return {
      settings: DEFAULT_CONTACT_SETTINGS,
      phone,
      displayPhone,
      callUrl: `tel:${cleanCallNumber(phone)}`,
      whatsapp,
      whatsappDisplay: formatWhatsAppDisplay(whatsapp),
      email: DEFAULT_CONTACT_SETTINGS.email,
      hours: DEFAULT_CONTACT_SETTINGS.hours,
      emergencyLine: DEFAULT_CONTACT_SETTINGS.emergency_line,
      responseTime: DEFAULT_CONTACT_SETTINGS.response_time,
      offices: [],
      isLoading: false,
      getWhatsAppUrl: (msg) => `https://wa.me/${whatsapp}?text=${encodeURIComponent(msg || 'Hello!')}`,
      openWhatsAppBooking: (args) => launchWhatsAppBooking({ ...args, whatsappNumber: whatsapp }),
      refreshContactSettings: () => {}
    };
  }
  return context;
}
