"use client";

import { useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import { useEffect, useRef } from "react";
import { queryKeys } from "@/lib/query/query-keys";
import { getOrbitSocket } from "@/lib/socket";
import {
  incrementUnreadCount,
  selectActiveOrgId,
  useAppDispatch,
  useAppSelector,
} from "@/store";

export function OrbitSocketProvider() {
  const { message } = App.useApp();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const activeOrgId = useAppSelector(selectActiveOrgId);
  const previousOrgIdRef = useRef<string | null>(null);

  useEffect(() => {
    const socket = getOrbitSocket();

    const handleNotification = (payload?: { title?: string }) => {
      dispatch(incrementUnreadCount(1));
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
      if (payload?.title) {
        message.info(payload.title);
      }
    };

    const handleTaskEvent = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    };

    const handleDeliverableEvent = () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.deliverables.all,
      });
    };

    const handleCommentEvent = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    };

    socket.on("notification:new", handleNotification);
    socket.on("task:created", handleTaskEvent);
    socket.on("task:updated", handleTaskEvent);
    socket.on("task:moved", handleTaskEvent);
    socket.on("task:deleted", handleTaskEvent);
    socket.on("deliverable:updated", handleDeliverableEvent);
    socket.on("deliverable:reviewed", handleDeliverableEvent);
    socket.on("comment:created", handleCommentEvent);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("notification:new", handleNotification);
      socket.off("task:created", handleTaskEvent);
      socket.off("task:updated", handleTaskEvent);
      socket.off("task:moved", handleTaskEvent);
      socket.off("task:deleted", handleTaskEvent);
      socket.off("deliverable:updated", handleDeliverableEvent);
      socket.off("deliverable:reviewed", handleDeliverableEvent);
      socket.off("comment:created", handleCommentEvent);
      socket.disconnect();
    };
  }, [dispatch, message, queryClient]);

  useEffect(() => {
    const socket = getOrbitSocket();
    const prevOrgId = previousOrgIdRef.current;

    if (prevOrgId && prevOrgId !== activeOrgId) {
      socket.emit("org:leave", prevOrgId);
    }

    if (activeOrgId) {
      const joinCurrentOrg = () => {
        socket.emit("org:join", activeOrgId);
      };

      socket.on("connect", joinCurrentOrg);
      if (socket.connected) {
        joinCurrentOrg();
      }
      previousOrgIdRef.current = activeOrgId;

      return () => {
        socket.off("connect", joinCurrentOrg);
        socket.emit("org:leave", activeOrgId);
      };
    }

    previousOrgIdRef.current = null;
    return undefined;
  }, [activeOrgId]);

  return null;
}
