import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Loader2, MapPin, Navigation } from 'lucide-react';
import { useEffect, useState } from 'react';
import { schoolConfig } from '../config/schoolConfig';

interface ResolvedLocation {
  lat: number;
  lng: number;
  formattedAddress: string;
  googleMapsUri?: string;
}

function CampusMapInner() {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolved, setResolved] = useState<ResolvedLocation | null>(null);
  const [lookupDone, setLookupDone] = useState(false);
  const [infoOpen, setInfoOpen] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function resolveCampusAddress() {
      // 1. Primary: Places API (New) Text Search using official JS SDK
      if (placesLib) {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery: 'JPP5+GF5, 52 Kote Street, Omanjor, Sowutuom, Accra, Ghana',
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            language: 'en',
            region: 'gh',
            maxResultCount: 1,
          });

          const first = places?.[0];
          if (!cancelled && first?.location) {
            setResolved({
              lat: first.location.lat(),
              lng: first.location.lng(),
              formattedAddress:
                first.formattedAddress || schoolConfig.contact.location,
              googleMapsUri: first.googleMapsURI || undefined,
            });
            setLookupDone(true);
            return;
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          if (
            msg.includes('RESOURCE_EXHAUSTED') ||
            msg.includes('OVER_QUERY_LIMIT') ||
            msg.includes('429')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      }

      // 2. Fallback: Server-side Geocoding REST proxy (avoids client CORS trap)
      try {
        const res = await fetch(
          `/api/geocode?address=${encodeURIComponent(
            'JPP5+GF5, 52 Kote Street, Omanjor, Sowutuom, Accra, Ghana'
          )}`
        );
        if (res.status === 429) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (res.ok) {
          const data = (await res.json()) as {
            lat?: number;
            lng?: number;
            formattedAddress?: string;
            status?: string;
          };
          if (data.status === 'OVER_QUERY_LIMIT') {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          if (!cancelled && typeof data.lat === 'number' && typeof data.lng === 'number') {
            setResolved({
              lat: data.lat,
              lng: data.lng,
              formattedAddress: data.formattedAddress || schoolConfig.contact.location,
            });
            setLookupDone(true);
            return;
          }
        }
      } catch {
        // Handled cleanly by fallback UI below
      }

      if (!cancelled) {
        setLookupDone(true);
      }
    }

    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    if (apiStatus === APILoadingStatus.LOADED && placesLib) {
      void resolveCampusAddress();
    } else if (
      apiStatus === APILoadingStatus.FAILED ||
      apiStatus === APILoadingStatus.AUTH_FAILURE
    ) {
      setLookupDone(true);
    } else if (apiStatus === APILoadingStatus.LOADED && !placesLib) {
      fallbackTimer = setTimeout(() => {
        void resolveCampusAddress();
      }, 2000);
    } else {
      fallbackTimer = setTimeout(() => {
        if (!cancelled) {
          void resolveCampusAddress();
        }
      }, 5000);
    }

    return () => {
      cancelled = true;
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
      }
    };
  }, [apiStatus, placesLib]);

  const mapsDestinationUrl =
    resolved?.googleMapsUri || schoolConfig.contact.googleMapsUrl;

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="flex h-[260px] sm:h-[340px] w-full flex-col items-center justify-center bg-[#08265C] p-6 text-center text-white">
        <MapPin className="h-8 w-8 text-[#FFC928] mb-3" aria-hidden="true" />
        <p className="font-display text-lg font-semibold">
          {schoolConfig.identity.name}
        </p>
        <p className="mt-1 text-sm text-[#FFC928]">{schoolConfig.contact.location}</p>
        <a
          href={schoolConfig.contact.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#FFC928] px-4 py-2 text-xs font-semibold text-[#08265C] hover:bg-[#F2B705]"
        >
          Open in Google Maps
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (!lookupDone || !resolved || apiStatus !== APILoadingStatus.LOADED) {
    if (lookupDone && (!resolved || apiStatus !== APILoadingStatus.LOADED)) {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
      if (apiKey) {
        const embedSrc = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
          apiKey
        )}&q=${encodeURIComponent(
          'JPP5+GF5, 52 Kote Street, Omanjor, Sowutuom, Accra, Ghana'
        )}&zoom=16&language=en&region=GH&solution_id=gmp_mcp_codeassist_v1_aistudio`;

        return (
          <iframe
            title={`${schoolConfig.identity.name} on Google Maps`}
            src={embedSrc}
            width="100%"
            height="340"
            style={{ border: 0 }}
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
            allowFullScreen
            className="h-[260px] sm:h-[340px] w-full"
          />
        );
      }

      return (
        <div className="flex h-[260px] sm:h-[340px] w-full flex-col items-center justify-center bg-[#08265C] p-6 text-center text-white">
          <MapPin className="h-8 w-8 text-[#FFC928] mb-3" aria-hidden="true" />
          <p className="font-display text-lg font-semibold">
            {schoolConfig.identity.name}
          </p>
          <p className="mt-1 text-sm text-[#FFC928]">{schoolConfig.contact.location}</p>
          <a
            href={schoolConfig.contact.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#FFC928] px-4 py-2 text-xs font-semibold text-[#08265C] hover:bg-[#F2B705]"
          >
            Open in Google Maps
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      );
    }

    return (
      <div className="flex h-[260px] sm:h-[340px] w-full flex-col items-center justify-center bg-[#F2F6FC] text-slate-600 gap-2.5">
        <Loader2 className="h-6 w-6 animate-spin text-[#08265C]" aria-hidden="true" />
        <p className="text-xs font-medium">
          Loading Google Map for {schoolConfig.contact.plusCode}...
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[260px] sm:h-[340px] w-full">
      <GoogleMap
        defaultCenter={{ lat: resolved.lat, lng: resolved.lng }}
        defaultZoom={16}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <AdvancedMarker
          ref={markerRef}
          position={{ lat: resolved.lat, lng: resolved.lng }}
          title={schoolConfig.identity.name}
          onClick={() => setInfoOpen((prev) => !prev)}
        >
          <Pin background="#08265C" borderColor="#FFC928" glyphColor="#FFC928" />
        </AdvancedMarker>

        {infoOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={260}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 text-left">
              <p className="text-sm font-bold text-[#08265C]">
                {schoolConfig.identity.name}
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-snug">
                {schoolConfig.contact.location}
              </p>
              <a
                href={mapsDestinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#138A52] hover:underline"
              >
                Open in Google Maps
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}

export function SchoolLocationMap() {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      {apiKey ? (
        <APIProvider
          apiKey={apiKey}
          language="en"
          region="GH"
          libraries={['places', 'marker']}
        >
          <CampusMapInner />
        </APIProvider>
      ) : (
        <div className="flex h-[260px] sm:h-[340px] w-full flex-col items-center justify-center bg-[#08265C] p-6 text-center text-white">
          <MapPin className="h-8 w-8 text-[#FFC928] mb-3" aria-hidden="true" />
          <p className="font-display text-lg font-semibold">
            {schoolConfig.identity.name}
          </p>
          <p className="mt-1 text-sm text-[#FFC928]">{schoolConfig.contact.location}</p>
          <p className="mt-2 text-xs text-white/75 max-w-xs">
            Configure <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> to display the interactive embedded map.
          </p>
        </div>
      )}

      {/* Tappable Footer Bar Sending User Directly to Google Maps */}
      <a
        href={schoolConfig.contact.googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-3 sm:gap-4 border-t border-slate-200 bg-[#F2F6FC]/70 px-4 py-3 sm:px-5 sm:py-3.5 hover:bg-[#F2F6FC] transition-colors group"
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#08265C] line-clamp-2 sm:truncate">
            {schoolConfig.contact.location}
          </p>
          <p className="text-[11px] text-slate-500">
            Tap to open directions in Google Maps
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#08265C] px-3 py-2 min-h-[40px] text-xs font-semibold text-white group-hover:bg-[#05193E] shrink-0 whitespace-nowrap">
          <Navigation className="h-3.5 w-3.5 text-[#FFC928]" aria-hidden="true" />
          Open Map
        </span>
      </a>
    </div>
  );
}
