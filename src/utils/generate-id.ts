export default function generateUUID(): string {
    const template = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx';
    let uuid = '';

    for (const char of template) {
        if (char === 'x') {
            const random = Math.floor(Math.random() * 16);
            uuid += random.toString(16);
        } else if (char === 'y') {
            const random = Math.floor(Math.random() * 16);
            const yValue = (random & 0x3) | 0x8;
            uuid += yValue.toString(16);
        } else {
            uuid += char;
        }
    }

    return uuid;
}
