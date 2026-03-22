// WebSocket service placeholder
let socket: WebSocket | null = null;
export const connectSocket = (url: string) => { socket = new WebSocket(url); };
export const disconnectSocket = () => { socket?.close(); socket = null; };
export const sendMessage = (msg: string) => { socket?.send(msg); };
