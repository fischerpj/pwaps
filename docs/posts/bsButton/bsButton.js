// bsButton: Bootstrap-styled button, OJS-compatible
export class bsButton {
  constructor(options = {}) {
    const safeOptions = options && typeof options === "object" ? options : {};

    this.options = {
      label: "Click",
      variant: "primary",   // Bootstrap variant: primary, secondary, danger, etc.
      size: undefined,      // "sm" | "lg"
      value: null,          // payload emitted on click (null => fresh timestamp per click)
      disabled: false,
      className: "",        // optional extra classes
      ...safeOptions
    };

    this._lastEmittedValue = this.options.value;

    // Root is the actual <button> element (OJS likes this)
    this.root = document.createElement("button");
    this.root.type = "button";

    this._applyClasses();
    this.setLabel(this.options.label);
    this.setDisabled(this.options.disabled);

    // OJS requirement: dispatch "input" when clicked
    this.root.addEventListener("click", () => {
      this._emit();
    });

    // OJS requirement: expose .value (and allow setting without losing reactivity)
    Object.defineProperty(this.root, "value", {
      configurable: true,
      get: () => this._lastEmittedValue,
      set: (nextValue) => {
        this.options.value = nextValue;
        this._lastEmittedValue = nextValue;
      }
    });
  }

  _applyClasses() {
    const classes = ["btn"];

    const variant = String(this.options.variant || "primary").trim();
    if (variant) {
      classes.push(`btn-${variant}`);
    }

    if (this.options.size === "sm") classes.push("btn-sm");
    if (this.options.size === "lg") classes.push("btn-lg");

    if (this.options.className) {
      classes.push(...String(this.options.className).trim().split(/\s+/));
    }

    this.root.className = classes.filter(Boolean).join(" ");
  }

  /**
   * Emit an OJS "input" event with the configured value.
   */
  _emit() {
    this._lastEmittedValue =
      this.options.value === null || this.options.value === undefined
        ? { clickedAt: Date.now() }
        : this.options.value;

    this.root.dispatchEvent(new Event("input", { bubbles: true }));
  }

  setLabel(label) {
    this.options.label = String(label ?? "");
    this.root.textContent = this.options.label;
  }

  setDisabled(disabled) {
    this.options.disabled = Boolean(disabled);
    this.root.disabled = this.options.disabled;
  }

  setVariant(variant) {
    this.options.variant = variant;
    this._applyClasses();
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
