import { type UserType, type MessageResponse, ServerEventType } from '../types/types';
import './user.css';
import ee from '../utils/event-emitter';
import type { Message } from '../types/types';
import { LocalEventTypes } from '../types/types';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USER_FIELD: 'user-field',
    USER_ONLINE: 'online',
};

export default class User {
    #login: string;
    #element: HTMLElement;

    constructor(user: UserType) {
        this.#login = user.login;
        this.#element = this.createUserFiled();
        this.switchOnlineOffline(user.isLogined);
    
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
        this.#element.classList.add(cssStyles.USER_ONLINE);
    }

    public setOffline(): void {
        this.#element.classList.remove(cssStyles.USER_ONLINE);
    }

    private createUserFiled(): HTMLElement {
        const loginNameWrapper = document.createElement('div');
        loginNameWrapper.textContent = this.getLogin();
        const userFiled = document.createElement('li');
        userFiled.dataset.login =  this.getLogin();
        const unwrittenMessageCounter = this.createUnwrittenMessagesCountCircle();
        userFiled.append(loginNameWrapper, unwrittenMessageCounter);
        userFiled.classList.add(cssStyles.USER_FIELD);
        return userFiled;
    }

    private createUnwrittenMessagesCountCircle(): HTMLElement {
        const unwrittenMessagesCountCircle = document.createElement('div');
        unwrittenMessagesCountCircle.classList.add(cssStyles.MESSAGE_COUNTER);
        return unwrittenMessagesCountCircle;
    }
}
