// ---------- Utilidades ----------
const $ = (id) => document.getElementById(id);

// Crea nodos con textContent (evita inyectar HTML de la API)
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Solo permite enlaces http
function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

// ---------- Datos personales ----------
function renderProfile() {
  document.title = `${CONFIG.name} | Portafolio`;
  $("nav-logo").textContent = CONFIG.name;
  $("intro-name").textContent = CONFIG.name;
  $("intro-role").textContent = CONFIG.role;
  $("intro-tagline").textContent = CONFIG.tagline;
  $("about").textContent = CONFIG.about;
  $("footer-name").textContent = CONFIG.name;
  $("year").textContent = new Date().getFullYear();

  const skills = $("skills");
  CONFIG.skills.forEach((s) => skills.append(el("li", "skill", s)));

  const links = $("contact-links");
  const items = [
    ["GitHub", CONFIG.github],
    ["LinkedIn", CONFIG.linkedin],
  ];
  items.forEach(([label, href]) => {
    if (!href) return;
    const a = el("a", "btn btn--ghost", label);
    a.href = href;
    if (href.startsWith("http")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    links.append(a);
  });

  // Botón que copia el correo al portapapeles 
  if (CONFIG.email) {
    const copy = el("button", "btn", "Copiar correo");
    copy.type = "button";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(CONFIG.email);
        copy.textContent = "¡Copiado!";
      } catch {
        copy.textContent = CONFIG.email; // si el navegador bloquea copiar, se muestra el correo
      }
      setTimeout(() => (copy.textContent = "Copiar correo"), 2000);
    });
    links.prepend(copy);
  }
}

// ---------- Proyectos ----------
async function fetchProjects() {
  const res = await fetch(`${CONFIG.apiBase}/publicProjects/${CONFIG.itsonId}`);
  if (!res.ok) {
    throw new Error(res.status === 404 ? "No se encontró un estudiante con ese ID ITSON." : "No se pudieron cargar los proyectos.");
  }
  return res.json();
}

function projectCard(project, index) {
  const card = el("article", "card");
  card.setAttribute("data-aos", "fade-up");
  card.setAttribute("data-aos-delay", String((index % 3) * 100));

  const image = Array.isArray(project.images) ? safeUrl(project.images[0]) : null;
  if (image) {
    const img = el("img", "card__img");
    img.src = image;
    img.alt = `Captura de ${project.title}`;
    img.loading = "lazy";
    img.addEventListener("error", () => img.remove());
    card.append(img);
  }

  const body = el("div", "card__body");
  body.append(el("h3", "card__title", project.title));
  body.append(el("p", "card__desc", project.description));

  if (Array.isArray(project.technologies) && project.technologies.length) {
    const tags = el("ul", "tags");
    project.technologies.forEach((t) => tags.append(el("li", "tag", String(t))));
    body.append(tags);
  }

  const repo = safeUrl(project.repository);
  if (repo) {
    const link = el("a", "card__link", "Ver repositorio →");
    link.href = repo;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    body.append(link);
  }

  card.append(body);
  return card;
}

async function renderProjects() {
  const status = $("status");
  const container = $("projects");

  try {
    const projects = await fetchProjects();
    if (!projects.length) {
      status.textContent = "Aún no hay proyectos publicados.";
      return;
    }
    status.hidden = true;
    projects.forEach((p, i) => container.append(projectCard(p, i)));
    if (window.AOS) AOS.refreshHard();
  } catch (error) {
    status.textContent = error.message === "Failed to fetch" ? "No se pudo conectar con el servidor." : error.message;
    status.classList.add("status--error");
  }
}

// ---------- Inicio ----------
renderProfile();
if (!window.AOS) document.documentElement.classList.add("no-aos");
if (window.AOS) {
  AOS.init({
    duration: 700,
    once: true,
    disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  });
}
renderProjects();
