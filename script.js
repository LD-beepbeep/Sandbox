const providers = [
  {
    name: "Spaceship",
    mark: "S",
    className: "spaceship",
    firstYear: 9.68,
    renewal: 10.88,
    checked: "Nov 2026",
    privacy: true,
    searchUrl: (domain) => `https://www.spaceship.com/domain-search/?query=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/spaceship.com",
    reviewLabel: "Read Spaceship reviews",
  },
  {
    name: "Cloudflare",
    mark: "C",
    className: "cloudflare",
    firstYear: 11.17,
    renewal: 11.17,
    checked: "Nov 2026",
    privacy: true,
    searchUrl: () => "https://www.cloudflare.com/products/registrar/",
    reviewUrl: "https://www.trustpilot.com/review/cloudflare.com",
    reviewLabel: "Read Cloudflare reviews",
  },
  {
    name: "Dynadot",
    mark: "D",
    className: "dynadot",
    firstYear: 11.62,
    renewal: 11.62,
    checked: "Nov 2026",
    privacy: true,
    searchUrl: (domain) => `https://www.dynadot.com/domain/search?domain=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/dynadot.com",
    reviewLabel: "Read Dynadot reviews",
  },
  {
    name: "Porkbun",
    mark: "P",
    className: "porkbun",
    firstYear: 11.81,
    renewal: 11.81,
    checked: "Nov 2026",
    privacy: true,
    searchUrl: (domain) => `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/porkbun.com",
    reviewLabel: "Read Porkbun reviews",
  },
  {
    name: "Namecheap",
    mark: "N",
    className: "namecheap",
    firstYear: 15.98,
    renewal: 19.98,
    checked: "Nov 2026",
    privacy: false,
    searchUrl: (domain) => `https://www.namecheap.com/domains/registration/results/?domain=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/namecheap.com",
    reviewLabel: "Read Namecheap reviews",
  },
  {
    name: "NameSilo",
    mark: "N",
    className: "namesilo",
    firstYear: 19.99,
    renewal: 19.99,
    checked: "Nov 2026",
    priceNote: "Standard rate; discount program available",
    privacy: true,
    searchUrl: (domain) => `https://www.namesilo.com/domain/search-domains?query=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/namesilo.com",
    reviewLabel: "Read NameSilo reviews",
  },
  {
    name: "Hover",
    mark: "H",
    className: "hover",
    firstYear: 19.99,
    renewal: 19.99,
    checked: "Nov 2026",
    privacy: true,
    searchUrl: (domain) => `https://www.hover.com/domains/results?domain=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/hover.com",
    reviewLabel: "Read Hover reviews",
  },
];

const form = document.querySelector("#domain-form");
const input = document.querySelector("#domain-input");
const providerList = document.querySelector("#provider-list");
const resultMessage = document.querySelector("#result-message");
const searchedDomain = document.querySelector("#searched-domain");
const reviewGrid = document.querySelector("#review-grid");

const money = (amount) => `$${amount.toFixed(2)}`;

function renderProviders(domain = "") {
  const hasDomain = Boolean(domain);
  providerList.innerHTML = providers
    .map((provider, index) => {
      const status = hasDomain
        ? `<span class="availability pending" data-status="${index}"><i></i>Checking registry…</span>`
        : `<span class="availability neutral"><i></i>Search to check availability</span>`;
      const domainLabel = domain || "yourname.com";
      return `
        <article class="provider-card ${index === 0 ? "best-value" : ""}">
          <div class="provider-identity">
            <span class="provider-mark ${provider.className}" aria-hidden="true">${provider.mark}</span>
            <div class="provider-name"><h3>${provider.name}</h3>${status}</div>
          </div>
          <div class="price-cell"><span class="price-label">FIRST YEAR</span><b>${money(provider.firstYear)}<small>/yr</small></b><span class="price-check">${provider.priceNote || `Checked ${provider.checked}`}</span></div>
          <div class="price-cell renewal-cell"><span class="price-label">RENEWAL</span><b>${money(provider.renewal)}<small>/yr</small></b><span class="price-check">${provider.privacy ? "WHOIS privacy included" : "Check privacy terms"}</span></div>
          <a class="provider-link" href="${provider.searchUrl(domainLabel)}" target="_blank" rel="noopener noreferrer" aria-label="Search ${domainLabel} at ${provider.name}">
            <span>Visit ${provider.name}</span><span aria-hidden="true">↗</span>
          </a>
        </article>`;
    })
    .join("");
}

function renderReviews() {
  reviewGrid.innerHTML = providers
    .map(
      (provider) => `
        <article class="review-card">
          <div class="review-source"><span class="review-mark" aria-hidden="true">★</span><span>TRUSTPILOT</span><span class="external-mark" aria-hidden="true">↗</span></div>
          <h3>${provider.name}</h3>
          <p>Explore independent customer feedback on setup, support, renewals, and the overall domain-buying experience.</p>
          <a href="${provider.reviewUrl}" target="_blank" rel="noopener noreferrer" aria-label="${provider.reviewLabel}">Read customer reviews <span aria-hidden="true">→</span></a>
        </article>`,
    )
    .join("");
}

function normalizeDomain(value) {
  const domain = value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const valid = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain);
  return valid ? domain : null;
}

async function checkAvailability(domain) {
  try {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json, application/json" },
      signal: AbortSignal.timeout(9000),
    });
    if (response.status === 404) {
      return { kind: "available", text: "No registry record found · verify with registrar" };
    }
    if (response.ok) {
      return { kind: "taken", text: "Registered or reserved · try alternatives" };
    }
    return { kind: "unknown", text: "Registry response unavailable · check a registrar" };
  } catch {
    return { kind: "unknown", text: "Couldn’t reach registry · check a registrar" };
  }
}

async function searchDomain(value) {
  const domain = normalizeDomain(value);
  if (!domain) {
    resultMessage.textContent = "Enter a full domain name, like kindred.com.";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }

  input.removeAttribute("aria-invalid");
  searchedDomain.textContent = domain;
  resultMessage.textContent = `Checking public registry data for ${domain}. Availability is an early signal, not a reservation.`;
  renderProviders(domain);

  const status = await checkAvailability(domain);
  const badges = providerList.querySelectorAll(".availability");
  badges.forEach((badge) => {
    badge.className = `availability ${status.kind}`;
    badge.innerHTML = `<i></i>${status.text}`;
  });
  resultMessage.textContent = `${domain} — ${status.kind === "available" ? "no registry record found" : status.kind === "taken" ? "a registry record was found" : "availability could not be confirmed"}. Check with a registrar before purchasing.`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchDomain(input.value);
});

renderProviders();
renderReviews();
