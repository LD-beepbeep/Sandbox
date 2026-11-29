const providers = [
  {
    name: "Spaceship",
    mark: "S",
    className: "spaceship",
    firstYear: 9.08,
    renewal: 10.18,
    checked: "Sep 2026",
    privacy: true,
    searchUrl: (domain) => `https://www.spaceship.com/domain-search/?query=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/spaceship.com",
    reviewLabel: "Read Spaceship reviews",
  },
  {
    name: "Dynadot",
    mark: "D",
    className: "dynadot",
    firstYear: 10.88,
    renewal: 10.88,
    checked: "Oct 2026",
    privacy: true,
    searchUrl: (domain) => `https://www.dynadot.com/domain/search?domain=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/dynadot.com",
    reviewLabel: "Read Dynadot reviews",
  },
  {
    name: "Porkbun",
    mark: "P",
    className: "porkbun",
    firstYear: 11.08,
    renewal: 11.08,
    checked: "Sep 2026",
    privacy: true,
    searchUrl: (domain) => `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}`,
    reviewUrl: "https://www.trustpilot.com/review/porkbun.com",
    reviewLabel: "Read Porkbun reviews",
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
          <div class="price-cell"><span class="price-label">FIRST YEAR</span><b>${money(provider.firstYear)}<small>/yr</small></b><span class="price-check">Checked ${provider.checked}</span></div>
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
