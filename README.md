# Domain Scout

Domain Scout is a responsive, static domain-name comparison page. It checks a name against public RDAP registry data, compares an indicative `.com` first-year and renewal price snapshot from Spaceship, Dynadot, and Porkbun, and links directly to each registrar and its Trustpilot reviews.

Open `index.html` or serve the repository root with any static web server. Search for a full domain such as `kindred.com`. The registry lookup requires a network connection and may be blocked by browser or registry CORS policies; if it fails, the registrar links remain available.

## Pricing and coverage

Prices are an indicative USD snapshot last checked in September–October 2026, not live quotes. Promotions, taxes, registry fees, and renewal terms can change. Confirm the full price with the registrar before purchasing. This static demo compares three registrars for `.com`; it is not connected to a 1,000-provider pricing feed. A genuine large-scale, live comparison would need a maintained provider/TLD dataset and an API or backend for normalized prices and availability.

Availability results are registry signals, not reservations or a guarantee that a registrar will sell the name. The review links open independent customer-review pages; review text and star scores are not copied or fabricated here.
