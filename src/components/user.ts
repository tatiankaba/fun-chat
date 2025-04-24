import { type UserType, type MessageResponse, ServerEventType } from '../types/types';
import './user.css';
import ee from '../utils/event-emitter';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USER_BLOCK: 'user-block',
    USER_ACTIVE: 'active',
};

export default class User {
    #login: string;
    #isLogined: boolean;
    #element: HTMLLIElement;
    #unwrittenMessageCounter: HTMLElement;
    #messages: MessageResponse[];

    constructor(user: UserType, messages: MessageResponse[] | []) {
        this.#messages = messages;
        this.#login = user.login;
        this.#isLogined = user.isLogined;
        const loginNameWrapper = document.createElement('div');
        loginNameWrapper.textContent = this.#login;
        this.#element = document.createElement('li');
        this.#element.classList.add(cssStyles.USER_BLOCK);
        this.#unwrittenMessageCounter = document.createElement('div');
        this.#unwrittenMessageCounter.classList.add(cssStyles.MESSAGE_COUNTER);
        this.#element.append(loginNameWrapper, this.#unwrittenMessageCounter);
        this.#element.addEventListener('click', () => {
            console.log('user clicked');
        });
        this.changeActiveStatus();
        ee.on(ServerEventType.USER_EXTERNAL_LOGOUT, this.setOffline.bind(this));
        ee.on(ServerEventType.USER_EXTERNAL_LOGIN, this.setOnline.bind(this));
    }

    public getMessages(): MessageResponse[] {
        return this.#messages;
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    public changeActiveStatus(): void {
        if (this.#isLogined) {
            this.setOnline();
        } else {
            this.setOffline();
        }
    }

    private setOnline(): void {
        this.#element.classList.add(cssStyles.USER_ACTIVE);
    }

    private setOffline(): void {
        this.#isLogined = false;
        this.#element.classList.remove(cssStyles.USER_ACTIVE);
    }
}
