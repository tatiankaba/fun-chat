import { type UserType, type MessageResponse, ServerEventType } from '../types/types';
import './user.css';
import ee from '../utils/event-emitter';
import type { Message } from '../types/types';
import { LocalEventTypes } from '../types/types';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USER_BLOCK: 'user-block',
    USER_ACTIVE: 'active',
};

export default class User {
    #login: string;
    #element: HTMLElement;
    #messages: MessageResponse[];

    constructor(user: UserType, messages: MessageResponse[] | []) {
        this.#messages = messages;
        this.#login = user.login;
        this.#element = this.createUserFiled();
        this.switchOnlineOffline(user.isLogined);
    
    }

    public getMessages(): MessageResponse[] {
        return this.#messages;
    }

    public getLogin(): string {
        return this.#login;
    }

    public isCurrentUser(login: string): boolean {
        return this.#login === login;
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    public changeActiveStatus(data: Message<UserType>): void {
    if (!data.payload) return;

    const eventLogin = data.payload.login;
    if (!this.isCurrentUser(eventLogin)) return;

        if (data.payload.isLogined) {
        this.setOnline();
        } else {
        this.setOffline();
        }
    
    }

    private switchOnlineOffline(status: boolean): void {
       status === true ? this.setOnline() : this.setOffline();
    }

    public setOnline(): void {
        this.#element.classList.add(cssStyles.USER_ACTIVE);
    }

    public setOffline(): void {
        this.#element.classList.remove(cssStyles.USER_ACTIVE);
    }

    private createUserFiled(): HTMLElement {
        const loginNameWrapper = document.createElement('div');
        loginNameWrapper.textContent = this.getLogin();
        const userFiled = document.createElement('li');
        userFiled.dataset.login =  this.getLogin();
        const unwrittenMessageCounter = this.createUnwrittenMessagesCountCircle();
        userFiled.append(loginNameWrapper, unwrittenMessageCounter);
        userFiled.classList.add(cssStyles.USER_BLOCK);
        userFiled.addEventListener('click', () => {
            ee.emit(LocalEventTypes.USER_CHAT, {
                id: null,
                type: LocalEventTypes.USER_CHAT,
                payload: { login: this.#login }
                })
        });
        return userFiled;
    }

    private createUnwrittenMessagesCountCircle(): HTMLElement {
        const unwrittenMessagesCountCircle = document.createElement('div');
        unwrittenMessagesCountCircle.classList.add(cssStyles.MESSAGE_COUNTER);
        return unwrittenMessagesCountCircle;
    }
}
