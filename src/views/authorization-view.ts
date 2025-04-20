import Form from '../components/form';
import View from '../core/view';
import Socket from '../socket/websocket';
import './authorization.css';

const cssStyles = {
    FORM_WRAPPER: 'form-wrapper',
    AUTHORIZATION_MAIN: 'authorization-main',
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
        wrapper.append(this.#form.getElement());
        main.append(wrapper);
        this.getElement().append(main);
        document.body.append(this.getElement());
    }
}
