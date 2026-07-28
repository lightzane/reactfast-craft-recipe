import { inventory } from '@/models/inventory';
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

  /** Turns in a task: consumes its required quantity from the inventory and marks it completed. Throws on failure. */
  async turnIn(taskId: string): Promise<void> {
    if (apiConfig.isConnected()) {
      await http.post<void>(`/tasks/${taskId}/turn-in`, {});
      return;
    }
    taskBoard.turnInTask(taskId, inventory);
  },
};
