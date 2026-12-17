import Task from '../models/Task.js';

const STARTER_TASKS = [
  {
    title: 'Design MongoDB Task schema and validation rules',
    description: 'Define title, status, priority, and dueDate validations with Mongoose.',
    status: 'done',
    priority: 'high',
  },
  {
    title: 'Build Express REST API endpoints for task CRUD',
    description: 'Implement GET, POST, PATCH, and DELETE /api/tasks with search and filters.',
    status: 'in-progress',
    priority: 'high',
  },
  {
    title: 'Verify frontend error states and empty states',
    description: 'Ensure form validation errors and API failures render cleanly in React.',
    status: 'todo',
    priority: 'medium',
  },
  {
    title: 'Document Code0 usage and screenshots in README',
    description: 'Add 3-5 verified Code0 tasks and final setup instructions before pushing.',
    status: 'todo',
    priority: 'low',
  },
];

/**
 * Seed initial sample tasks on first run when the collection is empty.
 */
export async function ensureSeedData() {
  const count = await Task.countDocuments();
  if (count === 0) {
    await Task.insertMany(STARTER_TASKS);
  }
}
