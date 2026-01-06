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
        this.#messengerChat = this.createChat();
        this.#textArea = this.createTextArea();
        this.#form = this.createForm();
        this.#submitBtn = this.sendMessageButton();
        this.#form.append(this.#textArea, this.#submitBtn);
        this.#element.append(this.#messengerHeader, this.#messengerChat, this.#form);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    public cleanChat() {
        while(this.#messengerChat.firstChild) {
            document.removeChild(this.#messengerChat.firstChild)
        }
    }

    private createMessengerHeader(): HTMLElement {
        this.#messengerHeader = document.createElement('div');
        this.#messengerHeader.classList.add(cssStyles.MESSENGER_HEADER);
        return this.#messengerHeader;
    }

    private createChat(): HTMLElement {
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
        this.#textArea.addEventListener('input', () => {
            if (this.#textArea.value.trim().length > 0) {
                this.enableSubmitBtn();
            } else {
                this.disableSubmitBtn();
            }
        });
        this.#textArea.name = 'message';

        return this.#textArea;
    }

    private sendMessageButton(): HTMLButtonElement {
        //здесь добавить отправку сообщения в чат + отправить запрос на сервер, что новое сообщение кому? от кого? что внутри? 
        this.#submitBtn = document.createElement('button');
        this.#submitBtn.textContent = 'send';
        this.#submitBtn.type = 'submit';
        if (this.#textArea.value.trim().length === 0) {
            this.disableSubmitBtn();
        }
        this.#submitBtn.classList.add(cssStyles.SEND_MESSAGE_BUTTON);
        return this.#submitBtn;
    }

    private disableSubmitBtn(): void {
        this.#submitBtn.disabled = true;
    }

    private enableSubmitBtn(): void {
        this.#submitBtn.disabled = false;
    }
}
