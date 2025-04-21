import View from '../core/view';
import Header from '../components/header';

export default class ChatView extends View {
    #header: Header;
    constructor() {
        super();
        this.#header = new Header();
        this.getElement().append(this.#header.getElement());
        document.body.append(this.getElement());
    }
}
