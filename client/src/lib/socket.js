import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5001";

export const createSocket = (token) =>
  io(SOCKET_URL, {
    autoConnect: true,
    auth: {
      token
    }
  });
