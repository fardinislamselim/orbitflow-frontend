import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface NotificationsUiState {
  unreadCount: number;
  popoverOpen: boolean;
}

const initialState: NotificationsUiState = {
  unreadCount: 0,
  popoverOpen: false,
};

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setUnreadCount(state, action: PayloadAction<number>) {
      state.unreadCount = Math.max(0, action.payload);
    },
    incrementUnreadCount(state, action: PayloadAction<number | undefined>) {
      state.unreadCount += action.payload ?? 1;
    },
    decrementUnreadCount(state, action: PayloadAction<number | undefined>) {
      state.unreadCount = Math.max(0, state.unreadCount - (action.payload ?? 1));
    },
    setNotificationPopoverOpen(state, action: PayloadAction<boolean>) {
      state.popoverOpen = action.payload;
    },
    resetNotificationsUi() {
      return initialState;
    },
  },
});

export const {
  setUnreadCount,
  incrementUnreadCount,
  decrementUnreadCount,
  setNotificationPopoverOpen,
  resetNotificationsUi,
} = notificationsSlice.actions;

export const selectUnreadNotificationsCount = (state: {
  notifications: NotificationsUiState;
}): number => state.notifications.unreadCount;

export const selectNotificationPopoverOpen = (state: {
  notifications: NotificationsUiState;
}): boolean => state.notifications.popoverOpen;

export default notificationsSlice.reducer;
