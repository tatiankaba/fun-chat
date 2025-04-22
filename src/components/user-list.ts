import type { AuthorizationResponse } from '../types/types';
import './user-list.css';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USERS_WRAPPER: 'user-wrapper',
    SEARCH_INPUT: 'search-input',
};

export default class UserList {
    #element: HTMLElement;
    #searchInput: HTMLInputElement;
    #users: AuthorizationResponse[] | [];
    #usersList: HTMLUListElement;

    constructor() {
        this.#users = [];
        this.#searchInput = this.createSearchInput();
        this.#element = document.createElement('div');
        this.#usersList = document.createElement('ul');
        this.#element.classList.add(cssStyles.USERS_WRAPPER);
        this.#element.append(this.#searchInput, this.#usersList);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private createSearchInput(): HTMLInputElement {
        this.#searchInput = document.createElement('input');
        this.#searchInput.type = 'search';
        this.#searchInput.classList.add(cssStyles.SEARCH_INPUT);
        this.#searchInput.placeholder = 'Search a user';
        this.#searchInput.addEventListener('input', () => {
            const users = this.#users.filter((user) => user.user.login.includes(this.#searchInput.value));
            //create list with this array
        });
        return this.#searchInput;
    }

    // private getAuthorizedUsers() {

    // }
}
