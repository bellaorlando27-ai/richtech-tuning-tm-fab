const html = document.documentElement;
const buttons = [...document.querySelectorAll("[data-set-lang]")];
const form = document.querySelector("#service-form");
const year = document.querySelector("#year");
const contactDialog = document.querySelector("#contact-dialog");
document.querySelectorAll('.cta-row a, .mobile-contact-bar a').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const isCall = link.getAttribute("href").startsWith("tel:");
    contactDialog.dataset.mode = isCall ? "call" : "service";
    document.querySelector("#dialog-title").textContent = isCall ? "Call Richtech" : "Request Service";
    contactDialog.showModal();
  });
});
contactDialog.querySelector(".dialog-close").addEventListener("click", () => contactDialog.close());
contactDialog.addEventListener("click", (event) => {
  const bounds = contactDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) contactDialog.close();
});

const setLanguage = (lang) => {
  html.dataset.lang = lang;
  html.lang = lang;
  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.setLang === lang));
  });
  localStorage.setItem("richtech-language", lang);
};

buttons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.setLang));
});

const savedLanguage = localStorage.getItem("richtech-language");
if (savedLanguage === "es" || savedLanguage === "en") {
  setLanguage(savedLanguage);
}

year.textContent = new Date().getFullYear();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = "Service request - Richtech Tuning & Harness Repair";
  const body = [
    "Name: " + (data.get("name") || ""),
    "Preferred contact method: " + (data.get("contact") || ""),
    "Vehicle year/make/model: " + (data.get("vehicle") || ""),
    "ECU or EFI system: " + (data.get("ecu") || "Unknown"),
    "",
    "Requested work:",
    data.get("description") || ""
  ].join("\n");

  const href = "mailto:Mr4rotor@icloud.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  window.location.href = href;
});
