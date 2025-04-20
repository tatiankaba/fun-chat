import View from '../core/view';
import './information.css';

const CssClasses = {
    INFORMATION_WRAPPER: 'information-wrapper',
    INFORMATION_BLOCK: 'information-block',
    BACK_BUTTON: 'back-button',
    AUTHOR_INFO_WRAPPER: 'author-info-wrapper',
};

export default class InformationView extends View {
    constructor() {
        super();
        this.getElement().classList.add(CssClasses.INFORMATION_WRAPPER);
        const informationBlock = document.createElement('div');
        informationBlock.classList.add(CssClasses.INFORMATION_BLOCK);
        informationBlock.textContent = 'This application is designed for seamless messaging';
        const backButton = document.createElement('button');
        backButton.textContent = 'go back';
        backButton.classList.add(CssClasses.BACK_BUTTON);
        const authorInfoWrapper = document.createElement('div');
        const authorHitHubLink = document.createElement('a');
        authorHitHubLink.href = 'https://github.com/tatiankaba';
        authorHitHubLink.append('Link to my github');
        this.getElement().append(informationBlock, authorHitHubLink, backButton);
        backButton.addEventListener('click', () => {
            history.back();
        });
        document.body.append(this.getElement());
    }
}
