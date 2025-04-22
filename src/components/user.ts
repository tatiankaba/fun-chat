import type { AuthorizationResponse } from '../types/types';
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

    constructor(user: AuthorizationResponse) {
        this.#login = user.user.login;
        this.#isLogined = user.user.isLogined;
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

    public getElement(): HTMLElement {
        return this.#element;
    }
}
