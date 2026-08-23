function renderTasks(tasks) {
  const list = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');

  list.innerHTML = '';

  if (!tasks || tasks.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  for (const task of tasks) {
    const li = document.createElement('li');
    li.className = 'task';

    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;
    li.appendChild(title);

    if (task.description) {
      const description = document.createElement('div');
      description.className = 'task-description';
      description.textContent = task.description;
      li.appendChild(description);
    }

    const status = document.createElement('span');
    status.className = 'status-badge';
    status.textContent = task.status;
    li.appendChild(status);

    list.appendChild(li);
  }
}

async function loadTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();
  renderTasks(tasks);
}

document.addEventListener('DOMContentLoaded', () => {
  loadTasks();

  const form = document.getElementById('task-form');
  const formError = document.getElementById('form-error');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.hidden = true;
    formError.textContent = '';

    const title = document.getElementById('title').value;
    const description = document.getElementById('description').value;

    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    });

    if (res.status === 201) {
      form.reset();
      await loadTasks();
    } else {
      const body = await res.json().catch(() => ({}));
      formError.textContent = body.error || 'Something went wrong';
      formError.hidden = false;
    }
  });
});
