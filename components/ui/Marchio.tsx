import type { SVGProps } from 'react';

// Marchio Nolocation (img/logo-mark.svg del cliente), disegnato inline per poterne scegliere il colore.
export const PERCORSO_MARCHIO =
  'M0,73.32c0,31.11,19.38,57.7,46.73,68.34,5.22,2.04,10.73,3.49,16.45,4.28,3.31.46,6.7.7,10.14.7,40.49,0,73.32-32.83,73.32-73.32,0-30.75-18.94-57.09-45.79-67.97l-.13-.05-2.02-.78c-4.1-1.52-8.38-2.68-12.79-3.43h-.02s-1.43-.24-1.43-.24C80.83.29,77.11,0,73.32,0,32.83,0,0,32.83,0,73.32ZM67.62,129.35l28.79-107.4c19.57,8.84,33.23,28.54,33.23,51.37,0,31.05-25.27,56.32-56.32,56.32-1.92,0-3.83-.1-5.7-.29ZM17,73.32c0-31.06,25.26-56.32,56.32-56.32,2.27,0,4.51.14,6.71.4l-28.87,107.7c-20.07-8.63-34.16-28.59-34.16-51.78Z';

export function Marchio(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 146.64 146.64" aria-hidden="true" focusable="false" {...props}>
      <path d={PERCORSO_MARCHIO} />
    </svg>
  );
}
