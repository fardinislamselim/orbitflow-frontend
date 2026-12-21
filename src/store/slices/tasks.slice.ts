import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type TasksViewMode = "board" | "list";

export interface TasksUiState {
  selectedTaskId: string | null;
  myWorkViewMode: TasksViewMode;
}

const initialState: TasksUiState = {
  selectedTaskId: null,
  myWorkViewMode: "board",
};

export const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setSelectedTaskId(state, action: PayloadAction<string | null>) {
      state.selectedTaskId = action.payload;
    },
    setMyWorkViewMode(state, action: PayloadAction<TasksViewMode>) {
      state.myWorkViewMode = action.payload;
    },
    resetTasksUi() {
      return initialState;
    },
  },
});

export const { setSelectedTaskId, setMyWorkViewMode, resetTasksUi } =
  tasksSlice.actions;

export const selectSelectedTaskId = (state: {
  tasks: TasksUiState;
}): string | null => state.tasks.selectedTaskId;

export const selectMyWorkViewMode = (state: {
  tasks: TasksUiState;
}): TasksViewMode => state.tasks.myWorkViewMode;

export default tasksSlice.reducer;
