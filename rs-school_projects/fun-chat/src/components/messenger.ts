import './messenger.css';
import ee from '../utils/event-emitter';
import { LocalEventTypes, MessageResponse, MessageType,  ServerEventType } from '../types/types';
import usersMessages from '../store/user-messages';
import Message from './message';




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
    #textMsg: string = '';
    #currentInterlocutorLogin: string | null = null;
    #firstMessage: boolean = false;


    constructor() {
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.MESSENGER);
        this.#messengerHeader = this.createMessengerHeader();
        this.#messengerChat = this.createChat();
        this.#textArea = this.createTextArea();
        this.#form = this.createForm();
        this.#submitBtn = this.createSendMessageButton();
        this.#form.append(this.#textArea, this.#submitBtn);
        this.#element.append(this.#messengerHeader, this.#messengerChat, this.#form);
        ee.on(LocalEventTypes.USER_CHOOSE_INTERLOCUTOR, (message) => this.setChatWinInterlocutor(message));
        ee.on(ServerEventType.MSG_SEND, (response) => this.handleReceivedMessage(response));
    }

    private handleReceivedMessage(response: MessageType<MessageResponse>) {
        if (!response.payload?.message) return;
        const msg = new Message(response.payload.message);
        if (this.#currentInterlocutorLogin === msg.from) {
            this.#messengerChat.appendChild(msg.getElement());
        }
        usersMessages.addReceivedMsgToCollection(msg);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private async setChatWinInterlocutor(message: MessageType<{ login: string }>) {
        if (!message.payload) return;
        const login = message.payload.login;
        const id = message.id;
        if (!login || !id) return;
        this.#currentInterlocutorLogin = login;
        this.#textArea.disabled = false;
        this.#textArea.value = '';
        this.#messengerHeader.textContent = `Chat with ${login}`;
        this.cleanChat();
        await this.renderMessageList(login, id);
       
    }

    public async renderMessageList(login: string, id: string) {
         const msgs = await usersMessages.addMessagesToCollection(login, id);
        if (msgs.length === 0) {
            this.#messengerChat.textContent = 'No messages yet...';
            this.#firstMessage = true;
            return;
        }
        msgs.forEach((msg) => {
            this.#messengerChat.appendChild(msg.getElement());
        });
    }

    public cleanChat() {
        this.#messengerChat.replaceChildren();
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
        this.#textArea.disabled = true;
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
        this.#textArea.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                this.#submitBtn.click();
            }
        });
        this.#textArea.name = 'message';

        return this.#textArea;
    }

    private createSendMessageButton(): HTMLButtonElement {
        this.#submitBtn = document.createElement('button');
        this.#submitBtn.textContent = 'send';
        this.#submitBtn.type = 'submit';
        this.#submitBtn.classList.add(cssStyles.SEND_MESSAGE_BUTTON);
        if (this.#currentInterlocutorLogin === null) {
            this.disableSubmitBtn();
        }
        this.#submitBtn.addEventListener('click', async () => {
            await this.sendMessage();
        });
        return this.#submitBtn;
    }

    private async sendMessage() {
            if (this.#textArea.value.trim().length === 0) {
                this.disableSubmitBtn();
            } else {
                this.enableSubmitBtn();
            }
            const data = sessionStorage.getItem('user');
            if (!data) return;
            const user = JSON.parse(data);
            if (!user.id) return;
            if (this.#currentInterlocutorLogin === null) return;
            const msg = await usersMessages.addMsgToMsgCollection(user.id, this.#currentInterlocutorLogin, this.#textMsg);
            this.#textArea.value = '';
            this.disableSubmitBtn();
            if (!msg) return;
            if (this.#firstMessage) {
                this.#messengerChat.textContent = '';
                this.#firstMessage = false;
            }
             this.#messengerChat.appendChild(msg);
    };

    private disableSubmitBtn(): void {
        this.#submitBtn.disabled = true;
    }

    private enableSubmitBtn(): void {
        this.#submitBtn.disabled = false;
    }
}
