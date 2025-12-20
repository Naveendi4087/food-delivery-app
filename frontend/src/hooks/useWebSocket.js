import { useEffect, useRef, useCallback } from 'react';
import { ENDPOINTS } from '../api/endpoints';

export const useWebSocket = (token, onMessage) => {
  const ws = useRef(null);

  const connect = useCallback(() => {
    if (!token) return;

    ws.current = new WebSocket(ENDPOINTS.WS(token));

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (err) {
        console.error("Failed to parse WS message:", err);
      }
    };

    ws.current.onclose = () => {
      console.log("WebSocket disconnected. Reconnecting in 3s...");
      setTimeout(() => connect(), 3000); 
    };

    ws.current.onerror = (err) => {
      console.error("WebSocket error:", err);
      ws.current.close();
    };
  }, [token, onMessage]);

  useEffect(() => {
    connect();
    return () => {
      if (ws.current) ws.current.close();
    };
  }, [connect]);
};