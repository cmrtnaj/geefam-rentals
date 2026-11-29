// Google Places address autocomplete for the booking form. Only loads when a Maps key is set
// (VITE_GOOGLE_MAPS_KEY); otherwise the address box stays a plain text box.

interface PlacesAutocompleteOptions {
  componentRestrictions: { country: string };
  fields: string[];
}

declare global {
  interface Window {
    /** Called by the Maps script once it has loaded. */
    __gfPlaces?: () => void;
    google?: {
      maps: {
        places: {
          Autocomplete: new (input: HTMLInputElement, options: PlacesAutocompleteOptions) => object;
        };
      };
    };
  }
}

export function initPlacesAutocomplete(input: HTMLInputElement, key: string): void {
  if (!key || window.__gfPlaces) return;
  window.__gfPlaces = () => {
    if (window.google)
      new window.google.maps.places.Autocomplete(input, {
        componentRestrictions: { country: 'ph' },
        fields: ['formatted_address'],
      });
  };
  const s = document.createElement('script');
  s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places&callback=__gfPlaces`;
  s.async = true;
  document.head.appendChild(s);
}
