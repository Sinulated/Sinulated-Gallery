# License Integration (Lemon Squeezy)

## Files

- `license-gate.js` — closed module (keep private; used in official builds)
- `license-gate.stub.js` — open stub (always unlicensed; use in public source)

## Server (Express)

```js
import * as license from './license/license-gate.js';

const licenseKey = process.env.LICENSE_KEY || settings?.LICENSE_KEY || '';
license.setLicenseKey(licenseKey);
license.startLicenseWatcher();

app.get('/api/license/status', (req, res) => {
  res.json(license.getLicenseStatus());
});
```

When admin saves a new key:
```js
license.setLicenseKey(newKey);
await license.validateLicense(true);
```

## ACP (System Settings)

Add a License Key field that writes `LICENSE_KEY` into settings (treat as sensitive / masked).

## Artwork details sidebar

```jsx
const [licensed, setLicensed] = useState(true);
useEffect(() => {
  fetch('/api/license/status')
    .then(r => r.json())
    .then(s => setLicensed(!!s.licensed))
    .catch(() => setLicensed(false));
}, []);

{!licensed && (
  <div className="mt-6 p-4 rounded-xl border border-primary/30 bg-primary/10 text-center">
    <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Free Gallery</p>
    <p className="text-[11px] text-on-surface-variant leading-relaxed">
      Create your own AI art gallery like this for free.
    </p>
    <a href="https://your-store.lemonsqueezy.com" target="_blank" rel="noreferrer"
       className="inline-block mt-2 text-[10px] font-black uppercase tracking-widest text-primary hover:underline">
      Get Sinulated Gallery →
    </a>
  </div>
)}
```

## Lemon Squeezy setup

1. Create product and enable License keys.
2. Buy/test a key.
3. Paste into ACP or set `LICENSE_KEY` env var.
4. Badge hides on successful validation (7-day grace on network failure).
