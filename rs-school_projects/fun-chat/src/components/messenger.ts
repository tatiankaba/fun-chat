import './messenger.css';
import ee from '../utils/event-emitter';
import { LocalEventTypes, MessageDeliverResponse, MessageReadResponse, MessageResponse, MessageType, ServerEventType } from '../types/types';
import usersMessages from '../store/user-messages';
import Message from './message';
import { markMessageAsRead } from '../api/messages-api';

const cssStyles = {
    MESSENGER: 'messenger',
    MESSENGER_HEADER: 'messenger-header',
    MESSENGER_CHAT: 'messenger-chat',
    MESSENGER_FORM: 'messenger-form',
    TEXT_AREA: 'text-area',
    SEND_MESSAGE_BUTTON: 'send-message-button',
    UNREAD_ALERT: 'unread-alert',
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
    #firstMessageWithInterlocutor: boolean = false;
    #setUnreadAlert: boolean = false;
    #unwrittenMessagesAlert: HTMLElement;
    #editMessageModeFlag: boolean = false;
    #editingMsgID: string = '';

    constructor() {
        this.#unwrittenMessagesAlert = document.createElement('div');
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
        ee.on(ServerEventType.MSG_READ, (response) => this.handleMessageStatus(response));
        ee.on(ServerEventType.MSG_DELIVER, (response) => this.handleMessageStatus(response));
        ee.on(LocalEventTypes.MESSAGE_DELETE_BY_USER, async (msg) => {
            if (!msg.payload?.id) return;
            await this.deleteMessage(msg.payload.id, true);
        });
        ee.on(ServerEventType.MSG_DELETE, async (response) => {
            if (!response.payload?.message) return;
            const messageId = response.payload.message.id;
            if (!messageId) return;
            await this.deleteMessage(messageId, false);

        });
        ee.on(LocalEventTypes.MESSAGE_EDIT_BY_USER, async (msg) => {
            this.#editMessageModeFlag = true;
            this.#textArea.focus();
            this.#submitBtn.textContent = 'edit';
            this.#textArea.value = msg.payload?.messageForEdit || '';
            this.#editingMsgID = msg.payload?.id || '';
        });
        ee.on(ServerEventType.MSG_EDIT, async (response) => {
            if (!response.payload?.message) return;
            const messageId = response.payload.message.id;
            const newText = response.payload.message.text;
            if (!messageId || !newText) return;
            const msg = usersMessages.getMsgById(messageId);
            if (!msg) return;
            await usersMessages.editMessage(messageId, newText);
        });
    }

    private async deleteMessage(messageId: string, byUser: boolean = true): Promise<void> {
        console.log('Message ID to delete:', messageId);
        await usersMessages.deleteMessage(messageId, byUser);
        if(usersMessages.getMessagesCount() === 0) {
            this.#messengerChat.textContent = 'No messages yet...';
            this.#firstMessageWithInterlocutor = true;
        }
    }

    private handleMessageStatus(response: MessageType<MessageReadResponse | MessageDeliverResponse>) {
        if (!response.payload?.message) return;
        const messageId = response.payload.message.id;
        const msg = usersMessages.getMsgById(messageId);
        if (msg && this.#currentInterlocutorLogin && msg.sender.toLowerCase() !== this.#currentInterlocutorLogin.toLowerCase()) {
            if ('isReaded' in response.payload.message.status) {
                msg.statusMessageLabel.textContent = 'read';
            }
            if ('isDelivered' in response.payload.message.status) {
                msg.statusMessageLabel.textContent = 'delivered';
            }
        }
    }

    private async handleReceivedMessage(response: MessageType<MessageResponse>) {
        if (!response.payload?.message) return;
        const msg = new Message(response.payload.message);
        if (this.#currentInterlocutorLogin === msg.from) {
            if (this.#firstMessageWithInterlocutor) {
                this.cleanChat();
                this.#firstMessageWithInterlocutor = false;
            }
            await markMessageAsRead(msg.getMessageId(), JSON.parse(sessionStorage.getItem('user') || '{}')?.id);
            this.#messengerChat.appendChild(msg.getElement());
            if (!this.#setUnreadAlert) this.#messengerChat.scrollTop = this.#messengerChat.scrollHeight;
        }
        usersMessages.addReceivedMsgToCollection(msg);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private async setChatWinInterlocutor(message: MessageType<{ login: string }>) {
        this.removeUnreadAlert();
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
        this.#setUnreadAlert = false;
        this.#firstMessageWithInterlocutor = false;
        this.#unwrittenMessagesAlert.remove();
        const msgs = await usersMessages.addMessagesToCollection(login, id);
        if (msgs.length === 0) {
            this.#messengerChat.textContent = 'No messages yet...';
            this.#firstMessageWithInterlocutor = true;
            return;
        }
        msgs.forEach((msg) => {
            if (!msg.status.isReaded && !this.#setUnreadAlert && msg.from === login) {
                this.#setUnreadAlert = true;
                this.#unwrittenMessagesAlert.textContent = 'Unwritten messages';
                this.#unwrittenMessagesAlert.classList.add(cssStyles.UNREAD_ALERT);
                this.#messengerChat.appendChild(this.#unwrittenMessagesAlert);
            }
            this.#messengerChat.appendChild(msg.getElement());
        });
        if (this.#setUnreadAlert) {
            this.#unwrittenMessagesAlert.scrollIntoView({ behavior: 'smooth' });

        } else {
            this.#messengerChat.scrollTop = this.#messengerChat.scrollHeight;
        }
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
        this.#messengerChat.addEventListener('wheel', () => {
            this.handleUserScroll();
        });

        this.#messengerChat.addEventListener('touchmove', () => {
            this.handleUserScroll();
        });
        this.#messengerChat.addEventListener('click', this.handleUserScroll.bind(this));
        return this.#messengerChat;
    }

    private async handleUserScroll() {
        const data = sessionStorage.getItem('user');
        if (!data) return;
        const userId = JSON.parse(data).id;
        if (!userId || !this.#currentInterlocutorLogin) return;
        await usersMessages.setAllMessagesFromInterlocutorAsRead(userId, this.#currentInterlocutorLogin);
        this.removeUnreadAlert();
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
        if (this.#editMessageModeFlag) {
            const messageForEdit = await usersMessages.editMessage(this.#editingMsgID, this.#textArea.value);
            if (messageForEdit) {
                this.#editMessageModeFlag = false;
                this.#submitBtn.textContent = 'send';
                this.#textArea.value = '';
                this.disableSubmitBtn();
                this.#editingMsgID = '';
                return;
            }
            else {
                console.error('Failed to edit message');
                return;
            }
        }
        const msg = await usersMessages.addMsgToMsgCollection(user.id, this.#currentInterlocutorLogin, this.#textMsg);
        this.#textArea.value = '';
        this.disableSubmitBtn();
        if (!msg) return;
        if (this.#firstMessageWithInterlocutor) {
            this.#messengerChat.textContent = '';
            this.#firstMessageWithInterlocutor = false;
        }
        this.#messengerChat.appendChild(msg);
        this.#messengerChat.scrollTop = this.#messengerChat.scrollHeight;
        usersMessages.setAllMessagesFromInterlocutorAsRead(user.id, this.#currentInterlocutorLogin);
        this.removeUnreadAlert();
    };

    private removeUnreadAlert() {
        this.#setUnreadAlert = false;
        this.#unwrittenMessagesAlert.classList.remove(cssStyles.UNREAD_ALERT);
        this.#unwrittenMessagesAlert.textContent = '';
    }

    private disableSubmitBtn(): void {
        this.#submitBtn.disabled = true;
    }

    private enableSubmitBtn(): void {
        this.#submitBtn.disabled = false;
    }
}
