import type { EventsMap, Callback } from '../types/types';

class EventTarget<T extends Record<string, any>> {
  private events: {
    [K in keyof T]?: Set<(data: T[K]) => void>;
  } = {};

  on<K extends keyof T>(event: K, callback: (data: T[K]) => void) {
    this.events[event] ??= new Set();
    this.events[event]!.add(callback);
  }

  off<K extends keyof T>(event: K, callback: (data: T[K]) => void) {
    this.events[event]?.delete(callback);
  }

  emit<K extends keyof T>(event: K, data: T[K]) {
    this.events[event]?.forEach(cb => cb(data));
  }
}
const ee = new EventTarget<EventsMap>();
export default ee;