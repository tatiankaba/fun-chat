import './header.css';
import { router } from '../utils/router';
import { ServerEventType } from '../types/types';
import { WSClient } from '../index';

const cssStyles = {
    HEADER: 'header',
    INFO_BUTTON: 'header-info-button',
    EXIT_BUTTON: 'exit-button',
    BUTTON: 'btn',
    USER_INFO: 'user-info',
    FUN_CHAT_TITLE: 'fun-chat-title',
};

export default class Header {
    #element: HTMLElement;
    #infoButton: HTMLButtonElement;
    #exitButton: HTMLButtonElement;
    #funChatTitle: HTMLDivElement;
    #userInfoWrapper: HTMLElement;

    constructor() {
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.HEADER);
        this.#infoButton = this.createInfoButton();
        this.#exitButton = this.createExitButton();
        this.#funChatTitle = this.createFunChatTitle();
        this.#userInfoWrapper = this.createCurrentUserInfo();
        this.#element.append(this.#userInfoWrapper, this.#funChatTitle, this.#infoButton, this.#exitButton);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private createInfoButton(): HTMLButtonElement {
        this.#infoButton = document.createElement('button');
        this.#infoButton.classList.add(cssStyles.INFO_BUTTON, cssStyles.BUTTON);
        this.#infoButton.textContent = 'ABOUT CHAT';
        this.#infoButton.addEventListener('click', () => {
            router.navigate('#/about');
        });
        return this.#infoButton;
    }
    private createExitButton(): HTMLButtonElement {
        this.#exitButton = document.createElement('button');
        this.#exitButton.classList.add(cssStyles.EXIT_BUTTON, cssStyles.BUTTON);
        this.#exitButton.textContent = 'EXIT CHAT';
        this.#exitButton.addEventListener('click', async () => {
            const data = sessionStorage.getItem('user');
            if (data) {
                const { id, login, password } = JSON.parse(data);
                const message = {
                    id,
                    type: ServerEventType.USER_LOGOUT,
                    payload: {
                        user: {
                            login,
                            password,
                        },
                    },
                };
                try {
                    await WSClient.sendWithResponse(ServerEventType.USER_LOGOUT, message)
                        .then(() => {
                            sessionStorage.removeItem('user');
                            router.navigate('#/login');
                        })
                        .catch((error) => {
                            console.log('failed log out' + error);
                        });
                } catch (error) {
                    if (error instanceof Error) {
                        console.log('unknown error happened while log out' + error.message);
                    }
                }
            }
        });
        return this.#exitButton;
    }

    private createFunChatTitle(): HTMLDivElement {
        this.#funChatTitle = document.createElement('div');
        this.#funChatTitle.classList.add(cssStyles.FUN_CHAT_TITLE);
        this.#funChatTitle.textContent = 'FUN CHAT';
        return this.#funChatTitle;
    }

    private createCurrentUserInfo(): HTMLElement {
        this.#userInfoWrapper = document.createElement('div');
        this.#userInfoWrapper.classList.add(cssStyles.USER_INFO);
        const label = document.createElement('div');
        label.textContent = 'user:';
        const userName = document.createElement('div');
        const data = sessionStorage.getItem('user');
        userName.textContent = data ? JSON.parse(data).login : 'unknown user';
        this.#userInfoWrapper.append(label, userName);
        return this.#userInfoWrapper;
    }
}
