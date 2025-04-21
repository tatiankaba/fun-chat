import View from '../core/view';
import Header from '../components/header';
import Footer from '../components/footer';

export default class ChatView extends View {
    #header: Header;
    #footer: Footer;
    constructor() {
        super();
        this.#header = new Header();
        this.#footer = new Footer();
        this.getElement().append(this.#header.getElement(), this.#footer.getElement());
        document.body.append(this.getElement());
    }
}
