// Copy clients/_template/ to clients/<slug>/.
// Match the HTML data-tenant and theme.css selector to that slug.
// Serve over HTTP so fetch() can load config.json.

const tenant = document.documentElement.dataset.tenant;

if (tenant !== "_template" && !/^[a-z0-9-]+$/.test(tenant)) {
  throw new Error("Invalid tenant slug");
}

const clientPath = `../clients/${tenant}/`;

const theme = document.createElement("link");
theme.rel = "stylesheet";
theme.href = `${clientPath}theme.css`;
document.head.append(theme);

async function loadTenant() {
  const response = await fetch(`${clientPath}config.json`);

  if (!response.ok) {
    throw new Error(`Configuration unavailable for ${tenant}`);
  }

  const config = await response.json();
  const { business, services, testimonials } = config;
  const { street, city, state, postalCode } = business.address;

  document.title = business.name;

  document.querySelectorAll("[data-bind]").forEach(element => {
    const value = element.dataset.bind
      .split(".")
      .reduce((object, key) => object?.[key], config);

    element.textContent = value ?? "";
  });

  const logo = document.getElementById("logo");
  logo.src = clientPath + business.logo;
  logo.alt = business.name;

  document.getElementById("phone").href = `tel:${business.phone}`;
  document.getElementById("email").href = `mailto:${business.email}`;
  document.getElementById("year").textContent = new Date().getFullYear();

  document.getElementById("address").textContent =
    `${street}, ${city}, ${state} ${postalCode}`;

  const serviceList = document.getElementById("service-list");
  const serviceTemplate = document.getElementById("service-template");

  services.forEach(service => {
    const card = serviceTemplate.content.cloneNode(true);

    card.querySelector("h3").textContent = service.title;
    card.querySelector("p").textContent = service.description;

    serviceList.append(card);
  });

  const reviewList = document.getElementById("testimonial-list");
  const reviewTemplate = document.getElementById("testimonial-template");

  testimonials.forEach(review => {
    const card = reviewTemplate.content.cloneNode(true);

    card.querySelector("blockquote").textContent = review.quote;
    card.querySelector("figcaption").textContent = review.name;

    reviewList.append(card);
  });
}

loadTenant().catch(console.error);
