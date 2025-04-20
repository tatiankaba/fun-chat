import Socket from '../socket/websocket';
import './form.css';
import { ErrorMessage, ErrorPayload, ServerEventType } from '../types/types';
import saveToSessionStorage from '../utils/save-to-session-store';
import { router } from '../utils/router';

const cssStyles = {
    BUTTON: 'btn',
    SUBMIT_BUTTON: 'submit-btn',
    FORM: 'form',
    FORM_FIELD: 'form-field',
    FORM_GROUP: 'form-group',
    FORM_WRAPPER: 'form-wrapper',
    FORM_LABEL: 'form-label',
    ERROR_FIELD: 'error-field',
};

export default class Form {
    #form: HTMLFormElement;
    #submitButton: HTMLButtonElement;
    #loginInput: HTMLInputElement;
    #passwordInput: HTMLInputElement;
    #errorField: HTMLElement;
    #login: string;
    #password: string;

    constructor() {
        this.#login = '';
        this.#password = '';
        this.#errorField = document.createElement('div');
        this.#errorField.classList.add(cssStyles.ERROR_FIELD);
        this.#form = document.createElement('form');
        this.#form.classList.add(cssStyles.FORM);
        this.#submitButton = document.createElement('button');
        this.#submitButton.type = 'submit';
        this.#submitButton.name = 'submit-button';
        this.#submitButton.classList.add(cssStyles.BUTTON, cssStyles.SUBMIT_BUTTON);
        this.#submitButton.textContent = 'go to chat';
        const formGroupLogin = document.createElement('div');
        const formGroupPassword = document.createElement('div');
        this.#loginInput = document.createElement('input');
        this.#loginInput.classList.add(cssStyles.FORM_FIELD);
        this.#loginInput.type = 'text';
        this.#loginInput.name = 'login';
        const loginLabel = document.createElement('label');
        loginLabel.textContent = 'login';
        this.#passwordInput = document.createElement('input');
        this.#passwordInput.classList.add(cssStyles.FORM_FIELD);
        this.#passwordInput.type = 'password';
        this.#passwordInput.name = 'password';
        this.#passwordInput.required = true;
        this.#loginInput.required = true;
        const passwordLabel = document.createElement('label');
        passwordLabel.textContent = 'password';
        loginLabel.classList.add(cssStyles.FORM_LABEL);
        passwordLabel.classList.add(cssStyles.FORM_LABEL);
        formGroupLogin.classList.add(cssStyles.FORM_GROUP);
        formGroupPassword.classList.add(cssStyles.FORM_GROUP);
        formGroupLogin.append(loginLabel, this.#loginInput);
        formGroupPassword.append(passwordLabel, this.#passwordInput);
        this.#form.append(formGroupLogin, formGroupPassword, this.#errorField, this.#submitButton);
        this.#form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!this.isLoginInputCorrect() || !this.isPasswordInputCorrect()) {
                return;
            }
            try {
                const socket = new Socket();
                await socket.connect();
                socket.createUser(this.#login, this.#password);
                await socket
                    .waitForMessage()
                    .then((data) => {
                        if (data.type === ServerEventType.USER_LOGIN && 'user' in data.payload && data.id !== null) {
                            const user = {
                                id: data.id,
                                login: data.payload.user.login,
                            };

                            saveToSessionStorage(user);
                            router.navigate('#/chat');
                            console.log('Успешный вход');
                        }
                    })
                    .catch((error) => {
                        this.#errorField.textContent = error.payload.error;
                    });
            } catch (error) {
                this.#errorField.textContent = 'Connection failed';
                console.log('призошла ошибка' + error);
            }
        });
        this.#loginInput.addEventListener('input', this.isLoginInputCorrect.bind(this));
        this.#passwordInput.addEventListener('input', this.isPasswordInputCorrect.bind(this));

        this.#form.addEventListener('focusout', this.cleanErrorField.bind(this));
    }

    public getElement(): HTMLFormElement {
        return this.#form;
    }

    private isLoginInputCorrect(): boolean {
        if (this.#loginInput.value.length === 0) {
            this.#errorField.textContent = 'Login must be more than 1 symbol';
            return false;
        }
        if (this.#loginInput.value.length > 12) {
            this.#errorField.textContent = 'Login must be less than 12 symbols';
            return false;
        }
        this.#errorField.textContent = '';
        this.#login = this.#loginInput.value;
        return true;
    }

    private cleanErrorField(): void {
        this.#errorField.textContent = '';
    }

    private isPasswordInputCorrect(): boolean {
        if (this.#passwordInput.value.length < 5) {
            this.#errorField.textContent = 'Password must be more than 4 symbols';
            return false;
        }
        if (!/[A-Z]/.test(this.#passwordInput.value)) {
            this.#errorField.textContent = 'Password must include 1 capital letter';
            return false;
        }
        if (!/\d/.test(this.#passwordInput.value)) {
            this.#errorField.textContent = 'Password must include 1 digit';
            return false;
        }
        this.#errorField.textContent = '';
        this.#password = this.#passwordInput.value;
        return true;
    }
}
