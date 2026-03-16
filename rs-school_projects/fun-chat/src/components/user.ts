import { type UserType, } from '../types/types';
import './user.css';
import type { MessageType } from '../types/types';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USER_FIELD: 'user-field',
    USER_ONLINE: 'online',
};

export default class User {
    #login: string;
    #element: HTMLElement;
    #unwrittenMessagesCountCircle: HTMLElement;

    constructor(user: UserType) {
        this.#login = user.login;
        this.#unwrittenMessagesCountCircle = this.createUnwrittenMessagesCountCircle();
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

    public changeActiveStatus(data: MessageType<UserType>): void {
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
        if (status === true) {
            this.setOnline();
        } else {
            this.setOffline();
        }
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
        userFiled.dataset.login = this.getLogin();
        userFiled.append(loginNameWrapper, this.#unwrittenMessagesCountCircle);
        userFiled.classList.add(cssStyles.USER_FIELD);
        return userFiled;
    }

    private createUnwrittenMessagesCountCircle(): HTMLElement {
        const unrittenMessagesCountCircle = document.createElement('div');
        unrittenMessagesCountCircle.classList.add(cssStyles.MESSAGE_COUNTER);
        return unrittenMessagesCountCircle;
    }

    public setUnwrittenMessagesCount(count: number): void {
        if(count > 0) {
            this.#unwrittenMessagesCountCircle.classList.add(cssStyles.MESSAGE_COUNTER);
        } else {
            this.#unwrittenMessagesCountCircle.classList.remove(cssStyles.MESSAGE_COUNTER);
        }
        this.#unwrittenMessagesCountCircle.textContent = count > 0 ? String(count) : '';
    }
}