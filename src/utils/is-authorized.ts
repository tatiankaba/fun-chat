export default function isAuthorized(): boolean {
    if (sessionStorage.getItem('user')) {
        return true;
    }
    return false;
}
