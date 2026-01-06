import View from '../core/view';
import Header from '../components/header';
import Footer from '../components/footer';
import './chat.css';
import Main from '../components/main';

const cssStyles = {
    CHAT: 'chat',
    CHAT_WRAPPER: 'chat-wrapper',
};

export default class ChatView extends View {
    #header: Header;
    #footer: Footer;
    #main: Main;

    constructor() {
        super();
        this.#main = new Main();
        this.getElement().classList.add(cssStyles.CHAT);
        const chatWrapper = document.createElement('div');
        chatWrapper.classList.add(cssStyles.CHAT_WRAPPER);
        this.#header = new Header();
        this.#footer = new Footer();
        chatWrapper.append(this.#header.getElement(), this.#main.getElement(), this.#footer.getElement());
        this.getElement().append(chatWrapper);
        document.body.append(this.getElement());
    }
}
