/// <reference types="astro/client" />

// Custom attributes read by the interaction scripts (public/js/interactions.js).
declare namespace astroHTML.JSX {
  interface HTMLAttributes {
    animate?: string;
    stagger?: string;
    element?: string;
  }
}

interface ImportMetaEnv {
  readonly STRAPI_URL?: string;
  readonly STRAPI_API_TOKEN?: string;
  readonly PUBLIC_FORM_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
