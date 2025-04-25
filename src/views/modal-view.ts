import './modal.css';

const CssStyles = {
    OVERLAY: 'overlay',
    BODY: 'body',
    HIDDEN: 'hidden',
    MODAL: 'modal',
};

class ModalView {
    #modal: HTMLElement;

    constructor() {
        this.#modal = document.createElement('div');
        this.#modal.classList.add(CssStyles.OVERLAY);
        const informationWindow = document.createElement('div');
        informationWindow.textContent = 'Connecting to the server...';
        informationWindow.classList.add(CssStyles.MODAL);
        document.body.classList.add(CssStyles.HIDDEN, CssStyles.BODY);
        this.#modal.append(informationWindow);
    }

    public getModalWindowNode(): HTMLElement {
        return this.#modal;
    }

    public addModalWindowNode(): void {
        document.body.append(this.#modal);
    }

    public removeModalWindowFromDom(): void {
        this.#modal.remove();
        document.body.classList.remove('hidden');
    }
}

const ModalWindow = new ModalView();
export default ModalWindow;
