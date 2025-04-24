import './messenger.css';

const cssStyles = {
    MESSENGER: 'messenger',
    MESSENGER_HEADER: 'messenger-header',
    MESSENGER_CHAT: 'messenger-chat',
    MESSENGER_FORM: 'messenger-form',
    TEXT_AREA: 'text-area',
    SEND_MESSAGE_BUTTON: 'send-message-button',
};

export default class Messenger {
    #element: HTMLElement;
    #messengerHeader: HTMLElement;
    #messengerChat: HTMLElement;
    #form: HTMLFormElement;
    #textArea: HTMLTextAreaElement;
    #submitBtn: HTMLButtonElement;

    constructor() {
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.MESSENGER);
        this.#messengerHeader = this.createMessengerHeader();
        this.#messengerChat = this.createMessengerChat();
        this.#form = this.createForm();
        this.#submitBtn = this.sendMessageButton();
        this.#textArea = this.createTextArea();
        this.#form.append(this.#textArea, this.#submitBtn);
        this.#element.append(this.#messengerHeader, this.#messengerChat, this.#form);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private createMessengerHeader(): HTMLElement {
        this.#messengerHeader = document.createElement('div');
        this.#messengerHeader.classList.add(cssStyles.MESSENGER_HEADER);
        return this.#messengerHeader;
    }

    private createMessengerChat(): HTMLElement {
        this.#messengerChat = document.createElement('div');
        this.#messengerChat.classList.add(cssStyles.MESSENGER_CHAT);
        this.#messengerChat.textContent = 'Choose a user...';
        return this.#messengerChat;
    }

    private createForm(): HTMLFormElement {
        this.#form = document.createElement('form');
        this.#form.classList.add(cssStyles.MESSENGER_FORM);
        this.#form.addEventListener('submit', (event) => {
            event?.preventDefault();
        });
        return this.#form;
    }

    private createTextArea(): HTMLTextAreaElement {
        this.#textArea = document.createElement('textarea');
        this.#textArea.placeholder = 'type a message';
        this.#textArea.classList.add(cssStyles.TEXT_AREA);
        this.#textArea.setAttribute('maxlength', '300');
        this.#textArea.name = 'message';

        return this.#textArea;
    }

    private sendMessageButton(): HTMLButtonElement {
        this.#submitBtn = document.createElement('button');
        this.#submitBtn.textContent = 'send';
        this.#submitBtn.classList.add(cssStyles.SEND_MESSAGE_BUTTON);
        return this.#submitBtn;
    }
}
