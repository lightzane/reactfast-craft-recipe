import { Task } from '@/models/task';
import { taskBoard } from '@/models/task-board';
import { apiConfig } from '@/services/api-config';
import { http } from '@/services/http';

export const taskService = {
  async getAll(): Promise<Task[]> {
    if (apiConfig.isConnected()) {
      return http.get<Task[]>('/tasks');
    }
    return taskBoard.tasks;
  },

  async completeTask(taskId: string): Promise<void> {
    if (apiConfig.isConnected()) {
      await http.post<void>(`/tasks/${taskId}/complete`, {});
      return;
    }
    taskBoard.completeTask(taskId);
    taskBoard.checkAndRefresh();
  },
};
