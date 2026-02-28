import Form from '../components/login-form';
import View from '../core/view';
import './authorization.css';
import { router } from '../utils/router';

const cssStyles = {
    FORM_WRAPPER: 'form-wrapper',
    AUTHORIZATION_MAIN: 'authorization-main',
    INFO_BUTTON: 'info-button',
};
export default class AuthorizationView extends View {
    #form: Form;

    constructor() {
        super();
        this.#form = new Form();
        const main = document.createElement('div');
        main.classList.add(cssStyles.AUTHORIZATION_MAIN);
        const wrapper = document.createElement('div');
        main.classList.add(cssStyles.AUTHORIZATION_MAIN);
        wrapper.classList.add(cssStyles.FORM_WRAPPER);
        const infoButton = document.createElement('button');
        infoButton.textContent = 'information about the application';
        infoButton.classList.add(cssStyles.INFO_BUTTON);
        infoButton.addEventListener('click', () => {
            router.navigate('#/about');
        });
        wrapper.append(this.#form.getElement(), infoButton);
        main.append(wrapper);
        this.getElement().append(main);
        document.body.append(this.getElement());
    }
}
