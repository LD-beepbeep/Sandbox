# Domain Scout

Domain Scout is a responsive, static domain-name search and price-guide page. Search a name to check `.com`, `.be`, `.eu`, `.net`, and `.org` registry records via RDAP, compare available price guides in euros, and open Belgian, European, and international registrars. The comparison includes 23 providers; search or filter by location, sort by first-year or renewal guide, save favourites in this browser, and filter to providers with a listed guide price.

Open `index.html` or serve the repository root with any static web server. The registry check needs a network connection and can be affected by browser or registry availability. A missing RDAP record is only an early signal, not a reservation or guarantee that a registrar will sell the domain. Use `/` or `Ctrl`/`Cmd` + `K` to focus the registrar filter.

## Pricing

This static site does not have registrar credentials or access to a shared live-quote API. It therefore shows indicative reference prices where available and links to each registrar for a current checkout quote; it does not claim that displayed rates are live offers. USD-based `.com` and OVHcloud guide prices are converted to EUR using Frankfurter's latest available reference rate. If the exchange-rate request fails, a clearly labelled estimated conversion is used. Combell's displayed `.be` and `.com` entry prices are promotional euro reference prices; renewal rates must be checked with Combell.

Promotions, VAT, registry fees, renewal terms, and the final total can vary. Always verify the current price, tax, and renewal at the provider before purchasing. Providers without a price for the selected extension are still listed with a direct route to their current pricing or search page.
