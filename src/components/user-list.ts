import type { ErrorPayload } from '../types/types';
import { type UserType, ServerEventType, type UsersResponse } from '../types/types';
import './user-list.css';
import WSClient from '../socket/websocket';
import User from './user';

const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USERS_WRAPPER: 'user-wrapper',
    SEARCH_INPUT: 'search-input',
    USERS_LIST: 'users-list',
};

export default class UserList {
    #element: HTMLElement;
    #searchInput: HTMLInputElement;
    #users: UserType[];
    #usersList: HTMLUListElement;

    constructor() {
        this.#users = [];
        this.#searchInput = this.createSearchInput();
        this.#element = document.createElement('div');
        this.#usersList = document.createElement('ul');
        this.#usersList.classList.add(cssStyles.USERS_LIST);
        this.#element.classList.add(cssStyles.USERS_WRAPPER);
        this.#element.append(this.#searchInput, this.#usersList);
        this.waitForSocketConnection().then(() => {
            this.uploadUsersList();
        });
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private async waitForSocketConnection(): Promise<void> {
        while (!WSClient.isConnected()) {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
    }

    private createSearchInput(): HTMLInputElement {
        this.#searchInput = document.createElement('input');
        this.#searchInput.type = 'search';
        this.#searchInput.classList.add(cssStyles.SEARCH_INPUT);
        this.#searchInput.placeholder = 'Search a user';
        this.#searchInput.addEventListener('input', () => {
            const value = this.#searchInput.value.trim().toLowerCase();
            const regex = new RegExp(`^${value}`, 'i');
            const users = this.#users.filter((user) => regex.test(user.login.trim().toLowerCase()));
            this.createUsersList(users);
        });
        return this.#searchInput;
    }

    private async getUsersByType(type: ServerEventType): Promise<void> {
        if (!WSClient.isConnected()) return;

        const data = sessionStorage.getItem('user');
        if (!data) return;

        const id = JSON.parse(data).id;
        const message = { id, type, payload: null };

        try {
            const response = await WSClient.sendWithResponse<UsersResponse>(type, message);
            console.log(response);
            this.#users.push(...response.users);
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error(`Error getting users [${type}]:`, error);
            }
        }
    }
    private async uploadUsersList(): Promise<void> {
        await this.getUsersByType(ServerEventType.USER_ACTIVE);
        await this.getUsersByType(ServerEventType.USER_INACTIVE);
        this.createUsersList(this.#users);
    }

    private createUsersList(users: UserType[]): void {
        if (users.length === 0) {
            return;
        }
        this.cleanUsersList();
        const data = sessionStorage.getItem('user');
        let currentUserLogin: string;
        if (data) {
            currentUserLogin = JSON.parse(data).login;
        }
        const actualUsers = users.filter((user) => user.login !== currentUserLogin);
        actualUsers.forEach((user) => {
            this.#usersList.append(new User(user, []).getElement());
        });
    }

    private cleanUsersList(): void {
        while (this.#usersList.firstChild) {
            this.#usersList.firstChild.remove();
        }
    }
}
