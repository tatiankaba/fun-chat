import './messenger.css';
import ee from '../utils/event-emitter';
import { LocalEventTypes, Message, Payload } from '../types/types';
import usersMessages from './user-messages';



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
    #textMsg: string;
    #currentUserChatLogin: string;


    constructor() {
        this.#element = document.createElement('div');
        this.#currentUserChatLogin = '';
        this.#element.classList.add(cssStyles.MESSENGER);
        this.#messengerHeader = this.createMessengerHeader();
        this.#messengerChat = this.createChat();
        this.#textMsg = '';
        this.#textArea = this.createTextArea();
        this.#form = this.createForm();
        this.#submitBtn = this.sendMessageButton();
        this.#form.append(this.#textArea, this.#submitBtn);
        this.#element.append(this.#messengerHeader, this.#messengerChat, this.#form);
        ee.on(LocalEventTypes.USER_CHAT, (message) => this.uploadMsgs(message))
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private async uploadMsgs(message: Message<{ login: string }>) {
        console.log('upload msgs')

        if (!message.payload) return;
        const login = message.payload.login;
        const id = message.id;
        if (!login || !id) return;
        const msgs = await usersMessages.getMessageHistoryWithUser(login, id);
        this.#currentUserChatLogin = login;
        this.cleanChat();
    }

    public cleanChat() {
        console.log('cleaning...')
        while (this.#messengerChat.firstChild) {
            this.#messengerChat.removeChild(this.#messengerChat.firstChild)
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
            const text = this.#textArea.value.trim()
            if (text.length > 0) {
                this.enableSubmitBtn();
                this.#textMsg = text;
            } else {
                this.disableSubmitBtn();
                this.#textMsg = '';
            }
        });
        this.#textArea.name = 'message';

        return this.#textArea;
    }

    private sendMessageButton(): HTMLButtonElement {
        this.#submitBtn = document.createElement('button');
        this.#submitBtn.textContent = 'send';
        this.#submitBtn.type = 'submit';
        this.#submitBtn.classList.add(cssStyles.SEND_MESSAGE_BUTTON);
    
        this.#submitBtn.addEventListener('click', async () => {
            if(this.#textArea.value.trim().length === 0) {
                this.disableSubmitBtn();
            } else {
                this.enableSubmitBtn();
            }
            const data = sessionStorage.getItem('user');
            if (!data) return;
            const user = JSON.parse(data);
            if (!user.id) return;
            const msg = await usersMessages.sendMsg(user.id, this.#currentUserChatLogin, this.#textMsg);
            console.log(msg);

        })
        return this.#submitBtn;
    }

    private disableSubmitBtn(): void {
        this.#submitBtn.disabled = true;
    }

    private enableSubmitBtn(): void {
        this.#submitBtn.disabled = false;
    }
}
