import { type UserType, ServerEventType, LocalEventTypes, type UsersResponse } from '../types/types';
import './user-list.css';
import WSClient from '../socket/websocket';
import User from './user';
import waitForSocketConnection from '../utils/wait-for-socket-connection';
import ee from '../utils/event-emitter';
import type { MessageType } from '../types/types';
import type { AuthorizationResponse } from '../types/types';
import usersMessages from '../store/user-messages';
import { countUnreadMessages } from '../api/messages-api';



const cssStyles = {
    MESSAGE_COUNTER: 'message-counter',
    USERS_WRAPPER: 'user-wrapper',
    SEARCH_INPUT: 'search-input',
    USERS_LIST: 'users-list',
};

export default class UserList {
    #element: HTMLElement;
    #searchInput: HTMLInputElement;
    #usersNodes: User[];
    #usersList: HTMLUListElement;

    constructor() {
        this.#usersNodes = [];
        this.#searchInput = this.createSearchInput();
        this.#element = document.createElement('div');
        this.#usersList = document.createElement('ul');
        this.#usersList.classList.add(cssStyles.USERS_LIST);
        this.#element.classList.add(cssStyles.USERS_WRAPPER);
        this.#element.append(this.#searchInput, this.#usersList);
        console.log('UserList constructor');
        waitForSocketConnection().then(() => {
            this.uploadUsersList();
        });
        ee.on(ServerEventType.USER_EXTERNAL_LOGIN, this.handleUser.bind(this));
        ee.on(ServerEventType.USER_EXTERNAL_LOGOUT, this.changeOnlineStatus.bind(this));
        this.#usersList.removeEventListener('click', this.openChatWithCHosenUser)
        this.#usersList.addEventListener('click', this.openChatWithCHosenUser)

    }

    public getElement(): HTMLElement {
        return this.#element;
    }


    public handleUser(newUser: MessageType<AuthorizationResponse>): void {

        if (!newUser.payload?.user.login) return;

        const existingUser = this.#usersNodes.find(
            (user) => user.getLogin() === newUser?.payload?.user.login
        );

        if (existingUser) {
            newUser.payload.user.isLogined ? existingUser.setOnline() : existingUser.setOffline();
            return;
        }
        const user = new User(newUser.payload.user);
        this.#usersNodes.unshift(user);
        this.renderUsers();
    }

    public changeOnlineStatus(newUser: MessageType<AuthorizationResponse>) {
        if (!newUser.payload?.user.login) return;
        const user = this.#usersNodes.find((user) => user.getLogin() === newUser.payload?.user.login);
        user?.setOffline();
    }

    private createSearchInput(): HTMLInputElement {
        this.#searchInput = document.createElement('input');
        this.#searchInput.type = 'search';
        this.#searchInput.classList.add(cssStyles.SEARCH_INPUT);
        this.#searchInput.placeholder = 'Search a user';
        this.#searchInput.addEventListener('input', () => {
            const value = this.#searchInput.value.trim().toLowerCase();
            const regex = new RegExp(`^${value}`, 'i');
            const users = this.#usersNodes.filter((user) => regex.test(user.getLogin().trim().toLowerCase()));
            this.renderUsers(users);
        });
        return this.#searchInput;
    }

    private async getUsersByType(
        type: ServerEventType.USER_ACTIVE | ServerEventType.USER_INACTIVE
    ): Promise<void> {
        if (!WSClient.isConnected()) return;

        const data = sessionStorage.getItem('user');
        if (!data) return;

        const id = JSON.parse(data).id;
        const message = { id, type, payload: null };

        try {
            const response = await WSClient.sendWithResponse(type, message);

            if (!response.payload) return;
            this.createUsersList(response.payload.users)
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.error(`Error getting users [${type}]:`, error);
            }
        }
    }
    private async uploadUsersList(): Promise<void> {
        await this.getUsersByType(ServerEventType.USER_ACTIVE);
        await this.getUsersByType(ServerEventType.USER_INACTIVE);
        await this.renderUsers();
    }

    private createUsersList(users: UserType[]): void {
        if (users.length === 0) {
            return;
        }
        const data = sessionStorage.getItem('user');
        let currentUserLogin: string;
        if (data) {
            currentUserLogin = JSON.parse(data).login;
        }
        const actualUsers = users.filter((user) => user.login !== currentUserLogin);
        actualUsers.forEach((user) => {
            const exists = this.#usersNodes.some(
                (u) => u.getLogin() === user.login
            );

            if (exists) return;
            const newUser = new User(user);
            this.#usersNodes.push(newUser);
        });
    }

    private async renderUsers(users = this.#usersNodes): Promise<void> {
        this.#usersList.replaceChildren();
        const data = sessionStorage.getItem('user');
        if (!data) return;
        const user = JSON.parse(data);
        const id = user.id;
        for (const interlocultor of users) {
            const msgs = await usersMessages.addMessagesToCollection(
                interlocultor.getLogin(),
                id
            );

            console.log("сообщения с пользователем ", interlocultor.getLogin(), msgs);

            this.#usersList.append(interlocultor.getElement());

            const count = await countUnreadMessages(id, interlocultor.getLogin());
            console.log(`Количество непрочитанных сообщений от ${interlocultor.getLogin()}:`, count, id);
            interlocultor.setUnwrittenMessagesCount(count);
        }

    }

    private openChatWithCHosenUser = (e: Event): void => {

        const target = e.target;
        if (!(target instanceof HTMLElement)) return;
        const item = target.closest<HTMLElement>('[data-login]');
        if (!item) return;
        if (item.dataset.login) {
            const data = sessionStorage.getItem('user');
            if (!data) return;
            const user = JSON.parse(data);

            ee.emit(LocalEventTypes.USER_CHOOSE_INTERLOCUTOR, {
                id: user.id,
                type: LocalEventTypes.USER_CHOOSE_INTERLOCUTOR,
                payload: { login: item.dataset.login }
            })
        }
    }
}
