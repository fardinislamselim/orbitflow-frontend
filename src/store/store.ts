import { configureStore } from "@reduxjs/toolkit";
import notificationsReducer from "./slices/notifications.slice";
import tasksReducer from "./slices/tasks.slice";
import uiReducer from "./slices/ui.slice";

export function makeStore() {
  return configureStore({
    reducer: {
      ui: uiReducer,
      notifications: notificationsReducer,
      tasks: tasksReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
