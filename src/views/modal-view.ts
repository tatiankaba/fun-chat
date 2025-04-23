import './modal.css';

const CssStyles = {
    OVERLAY: 'overlay',
    BODY: 'body',
    HIDDEN: 'hidden',
    MODAL: 'modal',
};

export default class ModalView {
    #modal: HTMLElement;

    constructor() {
        this.#modal = document.createElement('div');
        this.#modal.classList.add(CssStyles.OVERLAY);
        const informationWindow = document.createElement('div');
        informationWindow.textContent = 'Connecting to the server...';
        informationWindow.classList.add(CssStyles.MODAL);
        document.body.classList.add(CssStyles.HIDDEN, CssStyles.BODY);
        this.#modal.append(informationWindow);
        document.body.append(this.#modal);
    }

    public getModalWindow(): HTMLElement {
        return this.#modal;
    }

    public closeModalWindow(): void {
        this.#modal.remove();
        document.body.classList.remove('hidden');
    }
}
