export default class View {
    #element: HTMLElement;
    constructor() {
        this.#element = document.createElement('main');
        document.body.append(this.#element);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    public cleanView(): void {
        while (this.#element.firstChild) {
            this.#element.firstChild.remove();
        }
    }
}
