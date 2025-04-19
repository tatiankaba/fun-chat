import './form.css';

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

    constructor() {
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
        const loginLabel = document.createElement('label');
        loginLabel.textContent = 'login';
        this.#passwordInput = document.createElement('input');
        this.#passwordInput.classList.add(cssStyles.FORM_FIELD);
        this.#passwordInput.type = 'password';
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
        this.#form.addEventListener('submit', (event) => {
            event.preventDefault();
        });
    }

    public getElement(): HTMLFormElement {
        return this.#form;
    }
}
