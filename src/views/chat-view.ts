import View from '../core/view';

export default class ChatView extends View {
    constructor() {
        super();
        this.getElement().textContent = 'chat page';
        document.body.append(this.getElement());
    }
}
