/**
 * Capa liviana de eventos de conversión para Meta Pixel / Google Tag / Analytics.
 * No inyecta scripts externos por defecto: cuando Mati confirme el Meta Pixel ID,
 * basta setear `window.__HENRIS_PIXEL_ID__` o inicializar `fbq` en index.html.
 */

export type HenrisTrackingEvent =
  | 'ViewContent'
  | 'FilterCategory'
  | 'CustomizeProduct'
  | 'AddToCart'
  | 'WallSimulatorUpload'
  | 'WallSimulatorCalibrate'
  | 'WallSimulatorExport'
  | 'CustomQuoteWhatsApp'
  | 'ContactWhatsApp';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

export function trackEvent(
  event: HenrisTrackingEvent,
  params: Record<string, string | number | boolean | undefined> = {}
): void {
  try {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: `henris_${event}`,
        ...params,
      });
    }

    if (typeof window.fbq === 'function') {
      const standardEvents = new Set([
        'ViewContent',
        'AddToCart',
        'CustomizeProduct',
        'Contact',
      ]);
      if (event === 'ContactWhatsApp' || event === 'CustomQuoteWhatsApp') {
        window.fbq('track', 'Contact', { channel: 'whatsapp', ...params });
      } else if (standardEvents.has(event)) {
        window.fbq('track', event, params);
      } else {
        window.fbq('trackCustom', event, params);
      }
    }
  } catch {
    // Nunca romper el flujo comercial si un adblocker bloquea tracking
  }
}
