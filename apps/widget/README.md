# Uptut Chat Widget

Embed the same script on Webflow and Next.js.

## Webflow

In Site Settings → Custom Code → Footer Code, add:

```html
<script src="https://your-api-domain.com/uptut-chat.js" async></script>
<script>
  window.UptutChat && window.UptutChat.init({
    apiBase: 'https://your-api-domain.com',
    theme: 'light',
    position: 'bottom-right',
    autoOpenDelayMs: 10000, // auto-open after 10s
    onOpen: function() {},
    onQualifiedLead: function(lead) { console.log('Lead', lead); }
  });
</script>
```

## Next.js

Use the same script via `next/script`:

```tsx
import Script from 'next/script';

<Script
  src="https://your-api-domain.com/uptut-chat.js"
  strategy="afterInteractive"
  onLoad={() => {
    (window as any).UptutChat?.init({
      apiBase: 'https://your-api-domain.com',
      autoOpenDelayMs: 10000, // optional
    });
  }}
/>
```

Host `dist/uptut-chat.js` from your API app's `public/` or CDN.
