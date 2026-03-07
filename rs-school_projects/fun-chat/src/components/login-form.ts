import './login-form.css';
import saveToSessionStorage from '../utils/save-to-session-store';
import { router } from '../utils/router';
import generateUUID from '../utils/generate-id';
import { loginUser } from '../api/login-api';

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

export default class LoginForm {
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

        // create error field
        this.#errorField = document.createElement('div');
        this.#errorField.classList.add(cssStyles.ERROR_FIELD);

        //create form
        this.#form = document.createElement('form');
        this.#form.classList.add(cssStyles.FORM);

        //create submit button
        this.#submitButton = document.createElement('button');
        this.#submitButton.type = 'submit';
        this.#submitButton.name = 'submit-button';
        this.#submitButton.classList.add(cssStyles.BUTTON, cssStyles.SUBMIT_BUTTON);
        this.#submitButton.textContent = 'go to chat';
        const formGroupLogin = document.createElement('div');
        const formGroupPassword = document.createElement('div');

        //create login input
        this.#loginInput = document.createElement('input');
        this.#loginInput.classList.add(cssStyles.FORM_FIELD);
        this.#loginInput.type = 'text';
        this.#loginInput.name = 'login';
        const loginLabel = document.createElement('label');
        loginLabel.textContent = 'login';
        loginLabel.classList.add(cssStyles.FORM_LABEL);
        this.#loginInput.required = true;

        //create password input
        this.#passwordInput = document.createElement('input');
        this.#passwordInput.classList.add(cssStyles.FORM_FIELD);
        this.#passwordInput.type = 'password';
        this.#passwordInput.name = 'password';
        this.#passwordInput.required = true;
        const passwordLabel = document.createElement('label');
        passwordLabel.textContent = 'password';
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
                const formData = new FormData(this.#form);
                const login = formData.get('login');
                const password = formData.get('password');
                if (typeof login === 'string' && typeof password === 'string') {
                    const id: string = generateUUID();
                    const user = { id, login, password };
                    
                    const response = await loginUser(id, login, password);
                    console.log('Login response:', response);
                    if (response && 'user' in response ) {
                        saveToSessionStorage(user);
                        router.navigate('#/chat');
                    } 
                }
            } catch (error: string | unknown) {
                console.log(error);
                if (typeof error === 'string') {
                this.#errorField.textContent = error || 'Unknown error';

            }

        }});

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
