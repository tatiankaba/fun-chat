import './footer.css';
import rssLogo from '../assets/rss-logo.svg';

const cssStyles = {
    FOOTER: 'footer',
    MY_GITHUB: 'my-github',
    YEAR: 'year',
    SCHOOL_TITLE: 'school-title',
};

export default class Footer {
    #element: HTMLElement;
    #schoolLogo: HTMLImageElement;
    #myGitHub: HTMLAnchorElement;
    #year: HTMLElement;

    constructor() {
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.FOOTER);
        this.#schoolLogo = this.createSchoolLogo();
        this.#myGitHub = this.createMyGithubLink();
        this.#year = this.createYearTitle();
        this.#element.append(this.#schoolLogo, this.#myGitHub, this.#year);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private createSchoolLogo(): HTMLImageElement {
        this.#schoolLogo = document.createElement('img');
        this.#schoolLogo.src = rssLogo;
        this.#schoolLogo.classList.add(cssStyles.SCHOOL_TITLE);
        this.#schoolLogo.textContent = 'RSSchool';
        return this.#schoolLogo;
    }

    private createMyGithubLink(): HTMLAnchorElement {
        this.#myGitHub = document.createElement('a');
        this.#myGitHub.href = 'https://github.com/tatiankaba';
        this.#myGitHub.textContent = 'Tatiana Bodrova: my github';
        this.#myGitHub.classList.add(cssStyles.MY_GITHUB);
        return this.#myGitHub;
    }

    private createYearTitle(): HTMLElement {
        this.#year = document.createElement('div');
        this.#year.classList.add(cssStyles.YEAR);
        this.#year.textContent = '2025';
        return this.#year;
    }
}
