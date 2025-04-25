import type { AuthorizationResponse, ErrorPayload } from '../types/types';
import { type UserType, ServerEventType, type UsersResponse } from '../types/types';
import './user-list.css';
import WSClient from '../socket/websocket';
import User from './user';
import waitForSocketConnection from '../utils/wait-for-socket-connection';
import ee from '../utils/event-emitter';
import type { Message } from '../types/types';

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
    #usersNodes: User[];
    #usersList: HTMLUListElement;

    constructor() {
        this.#users = [];
        this.#usersNodes = [];
        this.#searchInput = this.createSearchInput();
        this.#element = document.createElement('div');
        this.#usersList = document.createElement('ul');
        this.#usersList.classList.add(cssStyles.USERS_LIST);
        this.#element.classList.add(cssStyles.USERS_WRAPPER);
        this.#element.append(this.#searchInput, this.#usersList);
        waitForSocketConnection().then(() => {
            this.uploadUsersList();
        });
        ee.on(ServerEventType.USER_EXTERNAL_LOGIN, this.addNewUserToTheList.bind(this));
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    public addNewUserToTheList(newUser: Message<AuthorizationResponse>): void {
        const existingUser = this.#usersNodes.find((user) => user.getLogin() === newUser.payload?.user.login);
        if (existingUser) {
            return;
        }
        if (newUser.payload && 'user' in newUser.payload) {
            const {
                payload: { user },
            } = newUser;
            const userAdd = new User(user, []);
            this.#usersNodes.push(userAdd);
            this.#usersList.append(userAdd.getElement());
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
            console.log(this.#usersNodes);
            const users = this.#usersNodes.filter((user) => regex.test(user.getLogin().trim().toLowerCase()));
            this.cleanUsersList();
            users.forEach((user) => {
                this.#usersList.append(user.getElement());
            });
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
            if (!response.payload) return;
            this.#users.push(...response.payload.users);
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
            const newUser = new User(user, []);
            this.#usersNodes.push(newUser);
            this.#usersList.append(newUser.getElement());
        });
    }

    private cleanUsersList(): void {
        while (this.#usersList.firstChild) {
            this.#usersList.firstChild.remove();
        }
    }
}
