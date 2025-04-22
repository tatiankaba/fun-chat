import type { UserType, MessageResponse } from '../types/types';
import './user.css';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USER_BLOCK: 'user-block',
};

export default class User {
    #login: string;
    #isLogined: boolean;
    #element: HTMLLIElement;
    #unwrittenMessageCounter: HTMLElement;
    #messages: MessageResponse[] | [];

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
    }

    public getMessages(): MessageResponse[] | [] {
        return this.#messages;
    }

    public getElement(): HTMLElement {
        return this.#element;
    }
}
