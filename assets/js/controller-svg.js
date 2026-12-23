const DEFAULT_TEMPLATE_URL =
  "https://raw.githubusercontent.com/bwRavencl/ControllerBuddy/refs/heads/master/src/main/resources/controller.svg";

/** Space around the drawing, in SVG user units. */
const MARGIN = 10;

/** One download per URL, shared by all calls on the page. */
const templates = new Map();

let instanceCount = 0;

/**
 * Creates a controller SVG with the given labels.
 *
 * Only the controls that have a label are annotated, all others are hidden.
 * Keys are the id prefixes used in ControllerBuddy's controller.svg:
 *   a, b, x, y, back, guide, start, leftshoulder, rightshoulder,
 *   lefttrigger, righttrigger, leftstick, leftx, lefty,
 *   rightstick, rightx, righty, dpup, dpdown, dpleft, dpright
 *
 * @param {Map<string, string> | Record<string, string>} labels
 * @param {{ templateUrl?: string, title?: string }} [options]
 *   title: accessible name of the graphic
 * @returns {Promise<SVGSVGElement>} a new element, ready to be inserted
 */
export async function createControllerSvg(
  labels,
  { templateUrl = DEFAULT_TEMPLATE_URL, title } = {},
) {
  const template = await loadTemplate(templateUrl);
  const svg = document.importNode(template, true);

  applyLabels(svg, new Map(labels instanceof Map ? labels : Object.entries(labels)));
  makeIdsUnique(svg);
  fitViewBox(svg);

  svg.setAttribute("width", "100%");
  svg.removeAttribute("height"); // the height follows from the viewBox
  svg.classList.add("controller-svg");
  if (title) {
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", title);
  }

  return svg;
}

/**
 * Creates a controller SVG and puts it into an existing element.
 * If that fails, the element shows a short message instead.
 *
 * @param {string | Element} target element or CSS selector
 * @param {Map<string, string> | Record<string, string>} labels
 * @param {{ templateUrl?: string, title?: string }} [options]
 */
export async function renderControllerSvg(target, labels, options = {}) {
  const element = typeof target === "string" ? document.querySelector(target) : target;
  if (!element) throw new Error(`Element not found: ${target}`);

  try {
    element.replaceChildren(await createControllerSvg(labels, options));
  } catch (error) {
    console.error(error);
    element.textContent = `${options.title ?? "Controller"}: the graphic could not be loaded.`;
  }
}

function loadTemplate(url) {
  if (!templates.has(url)) {
    const template = fetchTemplate(url);
    templates.set(url, template);
    template.catch(() => templates.delete(url)); // allow a retry after a failure
  }
  return templates.get(url);
}

async function fetchTemplate(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load controller template: HTTP ${response.status} (${url})`);
  }

  const root = new DOMParser().parseFromString(
    await response.text(),
    "image/svg+xml",
  ).documentElement;
  if (root.localName !== "svg") {
    throw new Error(`Controller template is not a valid SVG (${url})`);
  }
  return root;
}

function applyLabels(svg, labels) {
  const unknown = new Set(labels.keys());

  for (const group of svg.querySelectorAll('g[id$="Group"]')) {
    const control = group.id.slice(0, -"Group".length);
    const text = group.querySelector(`[id="${control}Text"]`);
    if (!text) continue; // not an annotation

    unknown.delete(control);
    const label = labels.get(control);
    group.style.display = label ? "inline" : "none";
    if (label) {
      (text.querySelector("tspan") ?? text).textContent = label;
    }
  }

  if (unknown.size > 0) {
    throw new Error(`Unknown controls: ${[...unknown].join(", ")}`);
  }
}

/** Several SVGs can share a page, so every instance gets its own ids. */
function makeIdsUnique(svg) {
  const prefix = `controller${++instanceCount}-`;
  const ids = new Set();

  for (const element of svg.querySelectorAll("[id]")) {
    ids.add(element.id);
    element.id = prefix + element.id;
  }

  // Keep references such as fill="url(#gradient)" or href="#shape" intact.
  for (const element of svg.querySelectorAll("*")) {
    for (const attribute of element.attributes) {
      if (!attribute.value.includes("#")) continue;
      const value = attribute.value
        .replace(/url\((["']?)#([^"')]+)\1\)/g, (match, _quote, id) =>
          ids.has(id) ? `url(#${prefix}${id})` : match,
        )
        .replace(/^#(.+)$/, (match, id) =>
          attribute.localName === "href" && ids.has(id) ? `#${prefix}${id}` : match,
        );
      if (value !== attribute.value) attribute.value = value;
    }
  }
}

/** Fits the viewBox to the controller and its visible labels. */
function fitViewBox(svg) {
  // Text can only be measured while the SVG is part of the page.
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-9999px;top:0;visibility:hidden";
  host.append(svg);
  document.body.append(host);
  try {
    const { x, y, width, height } = svg.getBBox();
    svg.setAttribute(
      "viewBox",
      [x - MARGIN, y - MARGIN, width + 2 * MARGIN, height + 2 * MARGIN]
        .map((value) => value.toFixed(1))
        .join(" "),
    );
  } finally {
    host.remove();
  }
}
