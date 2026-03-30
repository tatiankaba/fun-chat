import { LocalEventTypes, Msg } from "../types/types";
import ee from "../utils/event-emitter";
import "./message.css";

const cssStyles = {
    MESSAGE: 'message',
    MESSAGE_FROM_USER: 'message-from-user',
    MESSAGE_TO_USER: 'message-to-user',
    SENDER_LOGIN: 'sender-login',
    MESSAGE_TIME: 'message-time',
    MESSAGE_STATE: 'message-state',
    MESSAGE_STATUS: 'message-status',
    MESSAGE_MENU: 'message-menu',
    ACTION: 'action',
};


export default class Message {
    id: string;
    from: string;
    to: string;
    text: string;
    datetime: number;
    status: {
        isDelivered: boolean,
        isReaded: boolean,
        isEdited: boolean
    };
    #element: HTMLElement;
    #senderLoginBlock: HTMLElement;
    #MessageStateBlock: HTMLElement;
    #messageBlock: HTMLElement;
    #editedLabel: HTMLElement;
    #deliveredLabel: HTMLElement;
    #deteleAction: HTMLElement;
    #editAction: HTMLElement;
    #actionsBlock: HTMLElement;

    constructor(msg: Msg) {
        this.#element = document.createElement('div');
        this.id = msg.id;
        this.from = msg.from;
        this.to = msg.to;
        this.text = msg.text;
        this.datetime = msg.datetime;
        this.status = msg.status;
        this.#messageBlock = this.createMessage();
        this.#editedLabel = this.createEditorLabel();
        this.#deliveredLabel = this.createDeliveredLabel();
        this.#senderLoginBlock = this.createSenderUserLoginElement();
        this.#MessageStateBlock = this.createMessageStateElement();
        this.#deteleAction = this.createDeleteAction();
        this.#editAction = this.createEditAction();
        this.#actionsBlock = this.createActionBlock();
        this.#element.append(this.#senderLoginBlock, this.#messageBlock, this.#MessageStateBlock);
        this.#element.addEventListener('contextmenu', (e) => {
this.openContextMenu(e);});
        ee.on(LocalEventTypes.CLICK_IN_MESSENGER, () => {
            if (this.#actionsBlock.parentElement) {
                this.#actionsBlock.parentElement.removeChild(this.#actionsBlock);
            }
        });
        ee.on(LocalEventTypes.OPEN_CONTEXT_MENU, (data) => {
            if (data.payload?.element !== this.#element) {
                this.#actionsBlock.style.display = 'none';
            }
        });
    }

    private openContextMenu(e: MouseEvent): void {
                    e.preventDefault();
            if (this.from.toLowerCase() !== this.getCurrentUserLogin()?.toLowerCase()) return;
            this.#actionsBlock.style.display = 'none';
            this.#actionsBlock.style.top = `${e.clientY}px`;
            this.#actionsBlock.style.left = `${e.clientX}px`;
            this.#actionsBlock.style.display = 'block';
            ee.emit(LocalEventTypes.OPEN_CONTEXT_MENU, {
                id: null,
                type: LocalEventTypes.OPEN_CONTEXT_MENU,
                payload: {element: this.#element},
            });
            document.body.appendChild(this.#actionsBlock);
        }

    private createEditAction(): HTMLElement {
        const editAction = document.createElement('div');
        editAction.textContent = 'Edit';
        editAction.classList.add(cssStyles.ACTION);
        editAction.addEventListener('click', () => {
                    ee.emit(LocalEventTypes.MESSAGE_EDIT_BY_USER, {
             id: null,
                type: LocalEventTypes.USER_CHOOSE_INTERLOCUTOR,
                payload: { id: this.id,
                    messageForEdit: this.text
                 },
        });
        })
        return editAction;
    }
    private createDeleteAction(): HTMLElement {
        const deleteAction = document.createElement('div');
        deleteAction.textContent = 'Delete';
        deleteAction.classList.add(cssStyles.ACTION);
        deleteAction.addEventListener('click', () => {
            ee.emit(LocalEventTypes.MESSAGE_DELETE_BY_USER, {
                id: null,
                type: LocalEventTypes.USER_CHOOSE_INTERLOCUTOR,
                payload: { id: this.id },
            });
            this.#actionsBlock.remove();
        }
        );
        return deleteAction;
    }

    private createActionBlock(): HTMLElement {
        const actionsBlock = document.createElement('div');
        actionsBlock.classList.add(cssStyles.MESSAGE_MENU);
        actionsBlock.append(this.#editAction, this.#deteleAction);
        return actionsBlock;
    }

    private getCurrentUserLogin(): string | null {
        const currentUserLogin = JSON.parse(sessionStorage.getItem('user') || '{}')?.login;
        return currentUserLogin || null;
    }

    private createDeliveredLabel(): HTMLElement {
        const deliveredLabel = document.createElement('div');
        if (!this.status.isDelivered && this.to.toLowerCase() === this.getCurrentUserLogin()?.toLowerCase()) {
            deliveredLabel.textContent = '';
        }
        if (this.status?.isDelivered && this.to.toLowerCase() !== this.getCurrentUserLogin()?.toLowerCase()) {
            deliveredLabel.textContent = this.status.isReaded ? 'read' : 'delivered';
            deliveredLabel.classList.add(cssStyles.MESSAGE_STATUS);
        }
        return deliveredLabel;
    }

    private createEditorLabel(): HTMLElement {
        const editedLabel = document.createElement('div');
        if (this.status.isEdited) {
            editedLabel.textContent = 'edited';
            editedLabel.classList.add(cssStyles.MESSAGE_STATUS);
        }
        return editedLabel;
    }

    private createMessageStateElement(): HTMLElement {
        const stateBlock = document.createElement('div');
        stateBlock.classList.add(cssStyles.MESSAGE_STATE);
        const date = new Date(this.datetime).toLocaleString();
        const timeBlock = document.createElement('div');
        timeBlock.textContent = date;
        timeBlock.classList.add(cssStyles.MESSAGE_TIME);
        stateBlock.append(this.#editedLabel, this.#deliveredLabel, timeBlock);
        return stateBlock;
    }


    private createSenderUserLoginElement(): HTMLElement {
        const senderBlock = document.createElement('div');
        senderBlock.textContent = this.from;
        senderBlock.classList.add(cssStyles.SENDER_LOGIN);
        return senderBlock;
    }


    public getReadedStatus(): boolean {
        return this.status.isReaded;
    }

    public getMessageBlock(): HTMLElement {
        return this.#messageBlock;
    }

    public getEditedLabel(): HTMLElement {
        return this.#editedLabel;
    }

    public getDeliveredLabel(): HTMLElement {
        return this.#deliveredLabel;
    }


    public createMessage(): HTMLElement {
        const messageText = document.createElement('div');
        messageText.textContent = this.text;
        messageText.classList.add(cssStyles.MESSAGE);
        return messageText;
    }

    public getElement(): HTMLElement {
        this.#element.classList.add(cssStyles.MESSAGE);
        this.#element.classList.add(this.setClassForMessageElement(this.getCurrentUserLogin() ?? ''));
        return this.#element;
    }

    public getMessageId(): string {
        return this.id;
    }

    public setClassForMessageElement(currentUserLogin: string) {
        if (this.from.toLowerCase() === currentUserLogin.toLowerCase()) {
            return cssStyles.MESSAGE_FROM_USER;
        } else {
            return cssStyles.MESSAGE_TO_USER;
        }
    };

}