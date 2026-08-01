import Script from 'next/script';

const TAWK_EMBED_SRC =
  'https://embed.tawk.to/6a645eaa846c4d1d49b05fb0/1juc13itm';

export default function TawkToWidget() {
  return (
    <Script
      id="tawk-to"
      src={TAWK_EMBED_SRC}
      strategy="lazyOnload"
      charSet="UTF-8"
      crossOrigin="anonymous"
    />
  );
}
