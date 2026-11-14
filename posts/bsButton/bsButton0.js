/**
 * bsButton
 * Creates an HTML button element compliant with the Observable JS (OJS) viewof contract.
 *
 * @example
 * // In an OJS notebook cell:
 * viewof myBtn = new bsButton("Click Me", { value: 0 });
 */
export class bsButton {
  #value;
  #reduce;

  /**
   * @param {string|Node} [content="Click me"] - Button label or DOM child element.
   * @param {Object} [options={}] - Configuration options.
   * @param {*} [options.value=0] - Initial state value returned by .value.
   * @param {Function} [options.reduce] - State reducer: (currentValue, event) => nextValue.
   * @param {boolean} [options.disabled=false] - Initial disabled state.
   * @param {string} [options.className] - Optional CSS class name.
   */
  constructor(content = "Click me", { value = 0, reduce, disabled = false, className } = {}) {
    // 1. Create the native HTML button DOM element
    const element = document.createElement("button");
    element.type = "button";
    element.disabled = Boolean(disabled);
    if (className) element.className = String(className);

    // Set visual label/content
    if (content instanceof Node) {
      element.appendChild(content);
    } else {
      element.textContent = String(content);
    }

    // Encapsulate internal state & reducer logic
    this.#value = value;
    this.#reduce = typeof reduce === "function" ? reduce : (v) => (typeof v === "number" ? v + 1 : 1);

    // 2. Fulfill OJS contract: Define .value getter & setter on the DOM node itself
    Object.defineProperty(element, "value", {
      get: () => this.#value,
      set: (nextValue) => this.#updateState(element, nextValue),
      enumerable: true,
      configurable: true
    });

    // 3. Fulfill OJS contract: Listen for clicks and trigger state transformation
    element.addEventListener("click", (event) => {
      const nextValue = this.#reduce(this.#value, event);
      this.#updateState(element, nextValue);
    });

    // Returning the DOM element directly makes `new bsButton()` work seamlessly with `viewof`
    return element;
  }

  /**
   * Internal helper to update state and dispatch the required OJS input event.
   * @private
   */
  #updateState(element, nextValue) {
    this.#value = nextValue;
    // Fulfill OJS contract: Dispatch bubbling 'input' event to notify runtime cell DAG
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

// Cell 1: Create the reactive button instance
//viewof myBtn = new bsButton("Increment Counter", { value: 0 })

// Cell 2: Reactive consumer cell (automatically updates on click)
//html`Button has been clicked <b>${myBtn}</b> times.`

