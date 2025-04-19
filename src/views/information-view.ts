import View from '../core/view';
import './information.css';

const CssClasses = {
    INFORMATION_WRAPPER: 'information-wrapper',
    INFORMATION_BLOCK: 'information-block',
    BACK_BUTTON: 'back-button',
};

export default class InformationView extends View {
    constructor() {
        super();
        this.getElement().classList.add(CssClasses.INFORMATION_WRAPPER);
        const informationBlock = document.createElement('div');
        informationBlock.classList.add(CssClasses.INFORMATION_BLOCK);
        informationBlock.textContent = 'This application is designed for seamless messaging';
        const backButton = document.createElement('button');
        backButton.classList.add(CssClasses.BACK_BUTTON);
        backButton.addEventListener('click', () => {
            console.log('back button was clicked');
        });

        this.getElement().append(informationBlock, backButton);
    }
}
