const extensions = [".com", ".be", ".eu", ".net", ".org"];
const providers = [
  {
    name: "Spaceship",
    mark: "S",
    origin: "International",
    className: "",
    usd: { ".com": [9.68, 10.88] },
    url: (domain) => `https://www.spaceship.com/domain-search/?query=${encodeURIComponent(domain)}`,
  },
  {
    name: "Cloudflare",
    mark: "C",
    origin: "United States",
    className: "",
    usd: { ".com": [11.17, 11.17] },
    url: () => "https://www.cloudflare.com/products/registrar/",
  },
  {
    name: "Dynadot",
    mark: "D",
    origin: "International",
    className: "",
    usd: { ".com": [11.62, 11.62] },
    url: (domain) => `https://www.dynadot.com/domain/search?domain=${encodeURIComponent(domain)}`,
  },
  {
    name: "Porkbun",
    mark: "P",
    origin: "International",
    className: "",
    usd: { ".com": [11.81, 11.81] },
    url: (domain) => `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
  },
  {
    name: "Namecheap",
    mark: "N",
    origin: "International",
    className: "",
    usd: { ".com": [15.98, 19.98] },
    url: (domain) => `https://www.namecheap.com/domains/registration/results/?domain=${encodeURIComponent(domain)}`,
  },
  {
    name: "NameSilo",
    mark: "N",
    origin: "International",
    className: "",
    usd: { ".com": [19.99, 19.99] },
    url: (domain) => `https://www.namesilo.com/domain/search-domains?query=${encodeURIComponent(domain)}`,
  },
  {
    name: "Hover",
    mark: "H",
    origin: "Canada",
    className: "",
    usd: { ".com": [19.99, 19.99] },
    url: (domain) => `https://www.hover.com/domains/results?domain=${encodeURIComponent(domain)}`,
  },
  {
    name: "Combell",
    mark: "C",
    origin: "Belgium",
    className: "belgium",
    eur: {
      ".be": [9.99, null],
      ".com": [9.99, null],
    },
    url: () => "https://www.combell.com/en/domain-names/prices",
  },
  {
    name: "OVHcloud",
    mark: "O",
    origin: "France",
    className: "europe",
    usd: {
      ".com": [9.99, 16.49],
      ".be": [8.49, 8.59],
    },
    url: (domain) => `https://www.ovhcloud.com/en/domains/`,
  },
  {
    name: "Gandi",
    mark: "G",
    origin: "France",
    className: "europe",
    url: (domain) => `https://www.gandi.net/en/domain`,
  },
  {
    name: "EuroDNS",
    mark: "E",
    origin: "Luxembourg",
    className: "europe",
    url: (domain) => `https://www.eurodns.com/domain-name-search`,
  },
  {
    name: "TransIP",
    mark: "T",
    origin: "Netherlands",
    className: "europe",
    url: (domain) => `https://www.transip.eu/domain-name/`,
  },
  {
    name: "Infomaniak",
    mark: "I",
    origin: "Switzerland",
    className: "europe",
    url: (domain) => `https://www.infomaniak.com/en/domains`,
  },
  {
    name: "Easyhost",
    mark: "E",
    origin: "Belgium",
    className: "belgium",
    url: () => "https://www.easyhost.be/en/domain-names",
  },
  {
    name: "Registrar.eu",
    mark: "R",
    origin: "Netherlands",
    className: "europe",
    url: () => "https://www.registrar.eu/",
  },
  {
    name: "INWX",
    mark: "I",
    origin: "Germany",
    className: "europe",
    url: () => "https://www.inwx.com/en/domain",
  },
  {
    name: "IONOS",
    mark: "I",
    origin: "Germany",
    className: "europe",
    url: () => "https://www.ionos.com/domains",
  },
  {
    name: "STRATO",
    mark: "S",
    origin: "Germany",
    className: "europe",
    url: () => "https://www.strato.com/domains/",
  },
  {
    name: "Hostinger",
    mark: "H",
    origin: "Lithuania",
    className: "europe",
    url: () => "https://www.hostinger.com/domain-checker",
  },
  {
    name: "Scaleway",
    mark: "S",
    origin: "France",
    className: "europe",
    url: () => "https://www.scaleway.com/en/domains/",
  },
  {
    name: "Name.com",
    mark: "N",
    origin: "United States",
    className: "",
    url: (domain) => `https://www.name.com/domain/search/${encodeURIComponent(domain)}`,
  },
  {
    name: "GoDaddy",
    mark: "G",
    origin: "United States",
    className: "",
    url: () => "https://www.godaddy.com/domains/domain-name-search",
  },
  {
    name: "Vimexx",
    mark: "V",
    origin: "Netherlands",
    className: "europe",
    url: () => "https://www.vimexx.nl/domeinnaam",
  },
];

const regionalProviders = [
  { name: "Combell", location: "Belgium", url: "https://www.combell.com/en/domain-names/prices" },
  { name: "Easyhost", location: "Belgium", url: "https://www.easyhost.be/en/domain-names" },
  { name: "OVHcloud", location: "France", url: "https://www.ovhcloud.com/en/domains/tld/" },
  { name: "Gandi", location: "France", url: "https://www.gandi.net/en/domain" },
  { name: "Scaleway", location: "France", url: "https://www.scaleway.com/en/domains/" },
  { name: "EuroDNS", location: "Luxembourg", url: "https://www.eurodns.com/domain-name-search" },
  { name: "TransIP", location: "Netherlands", url: "https://www.transip.eu/domain-name/" },
  { name: "Registrar.eu", location: "Netherlands", url: "https://www.registrar.eu/" },
  { name: "Vimexx", location: "Netherlands", url: "https://www.vimexx.nl/domeinnaam" },
  { name: "Infomaniak", location: "Switzerland", url: "https://www.infomaniak.com/en/domains" },
  { name: "INWX", location: "Germany", url: "https://www.inwx.com/en/domain" },
  { name: "IONOS", location: "Germany", url: "https://www.ionos.com/domains" },
  { name: "STRATO", location: "Germany", url: "https://www.strato.com/domains/" },
  { name: "Hetzner", location: "Germany", url: "https://www.hetzner.com/domainregistration/" },
  { name: "Hostinger", location: "Lithuania", url: "https://www.hostinger.com/domain-checker" },
];

const form = document.querySelector("#domain-form");
const input = document.querySelector("#domain-input");
const providerList = document.querySelector("#provider-list");
const extensionList = document.querySelector("#extension-list");
const resultMessage = document.querySelector("#result-message");
const priceCaption = document.querySelector("#price-caption");
const refreshButton = document.querySelector("#refresh-prices");
const regionalLinks = document.querySelector("#regional-links");
const providerSearch = document.querySelector("#provider-search");
const providerSort = document.querySelector("#provider-sort");
const providerRegion = document.querySelector("#provider-region");
const pricedOnly = document.querySelector("#priced-only");
const favoritesOnly = document.querySelector("#favorites-only");
const providerCount = document.querySelector("#provider-count");
const favoriteCount = document.querySelector("#favorite-count");
const clearFilters = document.querySelector("#clear-filters");

let selectedExtension = ".com";
let currentDomain = "";
let exchangeRate = 0.92;
let rateStatus = "estimated";
let rateDate = "";
let searchVersion = 0;
let availabilityResults = {};
const favoriteKey = "domain-scout-favorites";
let favorites = loadFavorites();

const money = (amount) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }).format(amount);

function normalizeDomain(value) {
  let domain = value.trim().toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/, 1)[0];
  if (!domain.includes(".")) domain += selectedExtension;
  const valid = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain);
  return valid ? domain : null;
}

function getBaseName(domain) {
  const firstDot = domain.indexOf(".");
  return firstDot < 0 ? domain : domain.slice(0, firstDot);
}

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((name) => typeof name === "string") : []);
  } catch {
    return new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(favoriteKey, JSON.stringify([...favorites]));
  } catch {
    favoriteCount.textContent = `${favorites.size} saved for this visit`;
  }
}

function quoteFor(provider, extension) {
  if (provider.eur?.[extension]) {
    const [first, renewal] = provider.eur[extension];
    return { first, renewal, currency: "EUR" };
  }
  if (provider.usd?.[extension]) {
    const [first, renewal] = provider.usd[extension];
    return { first: first * exchangeRate, renewal: renewal * exchangeRate };
  }
  return null;
}

function selectedProviders() {
  const query = providerSearch.value.trim().toLowerCase();
  const region = providerRegion.value;
  const showFavorites = favoritesOnly.checked;
  const filtered = providers.filter((provider) => {
    const matchesText = !query || `${provider.name} ${provider.origin}`.toLowerCase().includes(query);
    const matchesRegion = region === "all" || provider.origin === region;
    const matchesPrice = !pricedOnly.checked || quoteFor(provider, selectedExtension);
    const matchesFavorite = !showFavorites || favorites.has(provider.name);
    return matchesText && matchesRegion && matchesPrice && matchesFavorite;
  });
  const sortBy = providerSort.value;
  return filtered.sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    const quoteA = quoteFor(a, selectedExtension);
    const quoteB = quoteFor(b, selectedExtension);
    const valueA = sortBy === "renewal" ? quoteA?.renewal : quoteA?.first;
    const valueB = sortBy === "renewal" ? quoteB?.renewal : quoteB?.first;
    return (valueA ?? Number.POSITIVE_INFINITY) - (valueB ?? Number.POSITIVE_INFINITY) || a.name.localeCompare(b.name);
  });
}

function cheapestQuote(extension) {
  return providers
    .map((provider) => ({ provider, quote: quoteFor(provider, extension) }))
    .filter(({ quote }) => quote)
    .sort((a, b) => a.quote.first - b.quote.first)[0] || null;
}

function renderExtensions(domain = "", states = {}) {
  const base = domain ? getBaseName(domain) : "";
  extensionList.innerHTML = extensions
    .map((extension) => {
      const alternative = base ? `${base}${extension}` : "";
      const state = states[alternative];
      const statusText = !domain
        ? "Search to check"
        : state?.kind === "pending"
          ? "Checking availability…"
          : state?.text || "Availability unknown";
      const statusClass = state?.kind || "";
      const cheapest = cheapestQuote(extension);
      const quote = cheapest?.quote;
      const startsAt = quote ? `From ${money(quote.first)} /yr` : "Check provider for price";
      return `
        <article class="extension-card ${extension === selectedExtension ? "selected" : ""}">
          <button type="button" data-extension="${extension}" aria-label="Search ${alternative || extension} domain options">
            <span class="extension-name">${alternative || extension}</span><span class="extension-arrow" aria-hidden="true">→</span>
          </button>
          <span class="extension-status ${statusClass}">${statusText}</span>
          <span class="extension-price">${startsAt}</span>
        </article>`;
    })
    .join("");
}

function renderProviders() {
  const rateDescription = rateStatus === "live"
    ? `USD converted at ${exchangeRate.toFixed(4)}${rateDate ? ` on ${rateDate}` : ""}`
    : rateStatus === "fallback"
      ? "estimated USD conversion · live rate unavailable"
      : "estimated USD conversion";
  priceCaption.textContent = `${selectedExtension} guide prices · ${rateDescription} · per year`;
  const domainForProvider = currentDomain || `yourname${selectedExtension}`;
  const visibleProviders = selectedProviders();
  providerCount.textContent = `${visibleProviders.length} of ${providers.length} registrars`;
  favoriteCount.textContent = favoritesOnly.checked ? "Saved registrars" : `${favorites.size} saved`;

  providerList.innerHTML = visibleProviders.length
    ? visibleProviders
    .map((provider) => {
      const quote = quoteFor(provider, selectedExtension);
      const firstYear = quote
        ? `<b>${money(quote.first)}<small>/yr</small></b><span class="price-check">${provider.eur?.[selectedExtension] ? "Promotional euro listing" : "Approx. · USD converted"}</span>`
        : `<b>Live quote</b><span class="price-check">Price not listed here</span>`;
      const renewal = quote?.renewal != null
        ? `<b>${money(quote.renewal)}<small>/yr</small></b><span class="price-check">Standard renewal guide</span>`
        : `<b>Check price</b><span class="price-check">${quote ? "Confirm renewal at checkout" : "See current rate"}</span>`;
      return `
        <article class="provider-card">
          <div class="provider-identity">
            <span class="provider-mark ${provider.className}" aria-hidden="true">${provider.mark}</span>
            <div class="provider-name"><h3>${provider.name}</h3><span class="provider-origin">${provider.origin}</span></div>
          </div>
          <button class="favorite-button ${favorites.has(provider.name) ? "is-favorite" : ""}" type="button" data-favorite="${provider.name}" aria-pressed="${favorites.has(provider.name)}" aria-label="${favorites.has(provider.name) ? "Remove" : "Save"} ${provider.name} ${favorites.has(provider.name) ? "from" : "to"} saved registrars">${favorites.has(provider.name) ? "★" : "☆"}</button>
          <div class="price-cell"><span class="price-label">First year</span>${firstYear}</div>
          <div class="price-cell renewal-cell"><span class="price-label">Renewal</span>${renewal}</div>
          <a class="provider-link" href="${provider.url(domainForProvider)}" target="_blank" rel="noopener noreferrer" aria-label="Check ${selectedExtension} price at ${provider.name}">
            <span>${quote ? "Check live price" : "View prices"}</span><span aria-hidden="true">↗</span>
          </a>
        </article>`;
    })
    .join("")
    : `<p class="price-empty">No registrars match these filters. Try another name, region or price setting.</p>`;
}

function renderRegionalLinks() {
  regionalLinks.innerHTML = regionalProviders
    .map(
      (provider) => `<a class="regional-link" href="${provider.url}" target="_blank" rel="noopener noreferrer">${provider.name}<span aria-label="${provider.location}">↗</span></a>`,
    )
    .join("");
}

function renderRegions() {
  const regions = [...new Set(providers.map((provider) => provider.origin))].sort((a, b) => a.localeCompare(b));
  providerRegion.innerHTML = `<option value="all">All locations</option>${regions
    .map((region) => `<option value="${region}">${region}</option>`)
    .join("")}`;
}

async function checkAvailability(domain) {
  try {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json, application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (response.status === 404) return { kind: "available", text: "No registry record found" };
    if (response.ok) return { kind: "taken", text: "Already registered" };
    return { kind: "unknown", text: "Couldn’t confirm" };
  } catch {
    return { kind: "unknown", text: "Registry check unavailable" };
  }
}

async function searchDomain(value) {
  const domain = normalizeDomain(value);
  if (!domain) {
    resultMessage.textContent = "Enter a domain name like example.be or just example.";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }

  input.removeAttribute("aria-invalid");
  currentDomain = domain;
  selectedExtension = `.${domain.split(".").pop()}`;
  input.value = domain;
  const version = ++searchVersion;
  const base = getBaseName(domain);
  const candidates = extensions.map((extension) => `${base}${extension}`);
  const states = Object.fromEntries(candidates.map((candidate) => [candidate, { kind: "pending" }]));
  availabilityResults = states;
  resultMessage.textContent = `Checking ${candidates.length} alternatives for ${base}…`;
  renderExtensions(domain, states);
  renderProviders();

  const results = await Promise.all(candidates.map((candidate) => checkAvailability(candidate)));
  if (version !== searchVersion) return;
  const completeStates = Object.fromEntries(candidates.map((candidate, index) => [candidate, results[index]]));
  availabilityResults = completeStates;
  renderExtensions(domain, completeStates);
  const availableCount = results.filter((result) => result.kind === "available").length;
  resultMessage.textContent = `${availableCount} of ${candidates.length} alternatives have no registry record. Confirm availability with a registrar before purchasing.`;
}

async function refreshExchangeRate() {
  refreshButton.disabled = true;
  refreshButton.setAttribute("aria-busy", "true");
  try {
    const response = await fetch("https://api.frankfurter.app/latest?from=USD&to=EUR", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) throw new Error(`Exchange-rate service returned ${response.status}`);
    const data = await response.json();
    const rate = data?.rates?.EUR;
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("Exchange-rate response did not contain a valid EUR rate");
    exchangeRate = rate;
    rateStatus = "live";
    rateDate = typeof data.date === "string" ? data.date : "";
  } catch {
    rateStatus = "fallback";
    rateDate = "";
  } finally {
    refreshButton.disabled = false;
    refreshButton.removeAttribute("aria-busy");
    renderProviders();
    renderExtensions(currentDomain, availabilityResults);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchDomain(input.value);
});

extensionList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-extension]");
  if (!button) return;
  selectedExtension = button.dataset.extension;
  if (currentDomain) {
    const base = getBaseName(currentDomain);
    input.value = `${base}${selectedExtension}`;
    searchDomain(input.value);
  } else {
    input.value = "";
    renderExtensions();
    renderProviders();
  }
});

providerList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-favorite]");
  if (!button) return;
  const name = button.dataset.favorite;
  if (favorites.has(name)) favorites.delete(name);
  else favorites.add(name);
  saveFavorites();
  renderProviders();
});

for (const control of [providerSearch, providerSort, providerRegion, pricedOnly, favoritesOnly]) {
  control.addEventListener(control === providerSearch ? "input" : "change", renderProviders);
}

clearFilters.addEventListener("click", () => {
  providerSearch.value = "";
  providerSort.value = "first";
  providerRegion.value = "all";
  pricedOnly.checked = false;
  favoritesOnly.checked = false;
  renderProviders();
});

document.addEventListener("keydown", (event) => {
  if ((event.key === "/" || (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey))) &&
    !event.altKey && !event.shiftKey &&
    !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    providerSearch.focus();
    providerSearch.select();
  }
});

refreshButton.addEventListener("click", refreshExchangeRate);

renderExtensions();
renderProviders();
renderRegionalLinks();
renderRegions();
refreshExchangeRate();
