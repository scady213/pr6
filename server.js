const express = require('express');
const path = require('path');
const Joi = require('joi');

const app = express();
const PORT = 3000;

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Схема валідації Joi для об'єкта задачі
const taskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.base': 'Назва задачі повинна бути текстовим рядком.',
      'string.empty': 'Назва задачі не може бути порожньою.',
      'string.min': 'Назва задачі має містити щонайменше 3 символи.',
      'string.max': 'Назва задачі не може перевищувати 100 символів.',
      'any.required': 'Поле title є обов’язковим.'
    })
});

let tasks = [
  { id: 1, title: 'Налаштувати валідацію Joi на сервері', completed: true },
  { id: 2, title: 'Підключити сповіщення Notyf у шаблоні Pug', completed: false }
];
let nextId = 3;

// GET /api/tasks
app.get('/api/tasks', (req, res) => {
  res.status(200).json(tasks);
});

// POST /api/tasks із Joi-валідацією
app.post('/api/tasks', (req, res) => {
  const { error, value } = taskSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    });
  }

  const newTask = {
    id: nextId++,
    title: value.title,
    completed: false
  };
  tasks.push(newTask);

  res.status(201).json({
    message: 'Задачу успішно створено!',
    task: newTask
  });
});

// PUT /api/tasks/:id
app.put('/api/tasks/:id', (req, res) => {
  const taskId = Number(req.params.id);
  const task = tasks.find(t => t.id === taskId);
  if (!task) {
    return res.status(404).json({ message: `Задачу з ID ${taskId} не знайдено.` });
  }
  task.completed = !task.completed;
  res.status(200).json({
    message: `Статус задачі #${task.id} оновлено!`,
    task
  });
});

// DELETE /api/tasks/:id
app.delete('/api/tasks/:id', (req, res) => {
  const taskId = Number(req.params.id);
  const index = tasks.findIndex(t => t.id === taskId);
  if (index === -1) {
    return res.status(404).json({ message: `Задачу з ID ${taskId} не знайдено.` });
  }
  tasks.splice(index, 1);
  res.status(200).json({
    message: `Задачу #${taskId} видалено.`
  });
});

// UI маршрути
app.get('/', (req, res) => res.redirect('/tasks'));

app.get('/tasks', (req, res) => {
  res.render('tasks', {
    pageTitle: 'To-Do List з Joi валідацією та Notyf',
    tasks
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}/tasks`);
});