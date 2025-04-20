import type { SessionData } from '../types/types';

export default function saveToSessionStorage(data: SessionData): void {
    sessionStorage.setItem('user', JSON.stringify(data));
}
