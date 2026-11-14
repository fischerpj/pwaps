// bsButton: Bootstrap-styled button, OJS-compatible
export class bsButton {
  constructor(options = {}) {
    this.options = {
      label: "Click",
      variant: "primary",   // Bootstrap variant: primary, secondary, danger, etc.
      size: undefined,      // "sm" | "lg"
      value: null,          // payload emitted on click
      disabled: false,
      ...options
    };

    // Root is the actual <button> element (OJS likes this)
    this.root = document.createElement("button");
    this.root.type = "button";
    this.root.className = `btn btn-${this.options.variant}`;

    if (this.options.size === "sm") this.root.classList.add("btn-sm");
    if (this.options.size === "lg") this.root.classList.add("btn-lg");

    this.root.textContent = this.options.label;
    this.root.disabled = this.options.disabled;

    // OJS requirement: dispatch "input" when clicked
    this.root.addEventListener("click", () => {
      this._emit();
    });

    // OJS requirement: expose .value
    Object.defineProperty(this.root, "value", {
      get: () => this.options.value
    });
  }

  /**
   * Emit an OJS "input" event with the configured value.
   */
  _emit() {
    // Update internal value (timestamp default if null)
    this.options.value = this.options.value ?? { clickedAt: Date.now() };

    // Trigger OJS reactivity
    this.root.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /**
   * Return the DOM node (OJS expects this)
   */
  node() {
    return this.root;
  }
}


export class bsButtonBis {
  #value;
  #reduce;

  /**
   * @param {string|Node} [content="Click me"]
   * @param {Object} [options={}]
   * @param {string} [options.variant="primary"] - Bootstrap variant: primary, secondary, success, danger, warning, info, outline-primary, etc.
   * @param {string} [options.size] - Optional size: "sm" or "lg"
   */
  constructor(content = "Click me", { value = 0, reduce, disabled = false, variant = "primary", size, className = "" } = {}) {
    const element = document.createElement("button");
    element.type = "button";
    element.disabled = Boolean(disabled);

    // Build standard Bootstrap class string (e.g. "btn btn-primary btn-sm")
    const btnSizeClass = size ? `btn-${size}` : "";
    element.className = `btn btn-${variant} ${btnSizeClass} ${className}`.trim();

    if (content instanceof Node) {
      element.appendChild(content);
    } else {
      element.textContent = String(content);
    }

    this.#value = value;
    this.#reduce = typeof reduce === "function" ? reduce : (v) => (typeof v === "number" ? v + 1 : 1);

    Object.defineProperty(element, "value", {
      get: () => this.#value,
      set: (nextValue) => this.#updateState(element, nextValue),
      enumerable: true,
      configurable: true
    });

    element.addEventListener("click", (event) => {
      const nextValue = this.#reduce(this.#value, event);
      this.#updateState(element, nextValue);
    });

    return element;
  }

  #updateState(element, nextValue) {
    this.#value = nextValue;
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }
}
