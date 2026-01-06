import View from '../core/view';
import { router } from '../utils/router';
import './error-page.css';

const cssStyles = {
    ERROR_WRAPPER: 'error-wrapper',
    ERROR_BLOCK: 'error-block',
    NAVIGATION_BUTTON: 'navigation-button',
};

export default class ErrorPage extends View {
    constructor() {
        super();
        const errorBlock = document.createElement('div');
        this.getElement().classList.add(cssStyles.ERROR_WRAPPER);
        errorBlock.classList.add(cssStyles.ERROR_BLOCK);
        const message = document.createElement('div');
        message.textContent = "404. This page doesn't exist";
        const navigationButton = document.createElement('button');
        navigationButton.textContent = 'go to the main page';
        navigationButton.addEventListener('click', () => {
            router.navigate('#/login');
        });
        navigationButton.classList.add(cssStyles.NAVIGATION_BUTTON);
        errorBlock.append(message, navigationButton);
        this.getElement().append(errorBlock);
        document.body.append(this.getElement());
    }
}
