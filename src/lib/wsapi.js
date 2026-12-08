import { authClient } from "@/lib/auth";

function getBattleSocketUrl(token) {
  const configuredBase =
    import.meta.env.VITE_WS_BASE_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV
      ? "http://127.0.0.1:8000"
      : "https://codesphere-backend-7g1g.onrender.com");

  const url = new URL(configuredBase, window.location.href);
  url.protocol = url.protocol === "https:" || url.protocol === "wss:" ? "wss:" : "ws:";
  url.pathname = "/ws/battle/";
  url.search = "";
  url.searchParams.set("token", token);
  return url.toString();
}

export async function createBattleSocket() {
  if (!authClient) {
    throw new Error("Sign in is not configured. Set VITE_NEON_AUTH_URL and try again.");
  }

  const result = await authClient.getSession();
  if (result.error) throw result.error;

  const token = result.data?.session?.token;
  if (!token) {
    throw new Error("Your sign-in session has expired. Sign in again to join a battle.");
  }

  return new WebSocket(getBattleSocketUrl(token));
}

export function sendBattleAction(socket, action, payload = {}) {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    throw new Error("The battle connection is not ready. Wait a moment and try again.");
  }

  socket.send(JSON.stringify({ action, ...payload }));
}
