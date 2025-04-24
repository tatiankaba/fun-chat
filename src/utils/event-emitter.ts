import type { EventsMap, Callback } from '../types/types';

class EventTarget<T extends EventsMap> {
    private events: {
        [K in keyof T]?: Map<Callback<T>, { once: boolean }>;
    } = {};

    public on<K extends keyof T>(event: K, callback: Callback<T>): void {
        if (!this.events[event]) {
            this.events[event] = new Map();
        }
        this.events[event]!.set(callback, { once: false });
    }

    public once<K extends keyof T>(event: K, callback: Callback<T>): void {
        if (!this.events[event]) {
            this.events[event] = new Map();
        }
        this.events[event]!.set(callback, { once: true });
    }

    public emit<K extends keyof T>(event: K, ...arguments_: Parameters<Callback<T>>): void {
        const eventMap = this.events[event];
        if (eventMap?.size === 0) {
            return;
        }
        if (eventMap) {
            for (const [callback, meta] of eventMap.entries()) {
                callback(...arguments_);
                if (meta.once) {
                    eventMap.delete(callback);
                }
            }
        }
    }

    public off<K extends keyof T>(event?: K, callback?: Callback<T>): void {
        if (event === undefined && callback === undefined) {
            this.events = {};
            return;
        }

        if (event !== undefined && callback === undefined) {
            delete this.events[event];
            return;
        }

        if (event !== undefined && callback !== undefined) {
            const eventMap = this.events[event];
            if (eventMap) {
                eventMap.delete(callback);
                if (eventMap.size === 0) {
                    delete this.events[event];
                }
            }
        }
    }
}

const ee = new EventTarget();
export default ee;
