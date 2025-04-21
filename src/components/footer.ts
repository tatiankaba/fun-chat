import './footer.css';

const cssStyles = {
    FOOTER: 'footer',
    MY_GITHUB: 'my-github',
    YEAR: 'year',
    SCHOOL_TITLE: 'school-title',
};

export default class Footer {
    #element: HTMLElement;
    #schoolTitle: HTMLElement;
    #myGitHub: HTMLAnchorElement;
    #year: HTMLElement;

    constructor() {
        this.#element = document.createElement('div');
        this.#element.classList.add(cssStyles.FOOTER);
        this.#schoolTitle = this.createSchoolTitle();
        this.#myGitHub = this.createMyGithubLink();
        this.#year = this.createYearTitle();
        this.#element.append(this.#schoolTitle, this.#myGitHub, this.#year);
    }

    public getElement(): HTMLElement {
        return this.#element;
    }

    private createSchoolTitle(): HTMLElement {
        this.#schoolTitle = document.createElement('div');
        this.#schoolTitle.classList.add(cssStyles.SCHOOL_TITLE);
        this.#schoolTitle.textContent = 'RSSchool';
        return this.#schoolTitle;
    }

    private createMyGithubLink(): HTMLAnchorElement {
        this.#myGitHub = document.createElement('a');
        this.#myGitHub.href = 'https://github.com/tatiankaba';
        this.#myGitHub.textContent = 'My github account';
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
