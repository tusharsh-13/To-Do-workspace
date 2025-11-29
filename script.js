const CONFIG = {
  STORAGE_KEY_TASKS: 'workspace_tasks',
  STORAGE_KEY_THEME: 'workspace_theme',
  TOAST_DURATION: 3000,
  SCROLL_OFFSET: 80,
};

function initMouseGradient() {
  const mouseGradient = document.querySelector('.mouse-gradient');
  if (!mouseGradient) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let targetX = mouseX;
  let targetY = mouseY;

  document.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  function updateGradientPosition() {
    mouseX += (targetX - mouseX) * 0.1;
    mouseY += (targetY - mouseY) * 0.1;

    mouseGradient.style.transform = `translate(calc(-50% + ${mouseX}px), calc(-50% + ${mouseY}px))`;
    requestAnimationFrame(updateGradientPosition);
  }

  updateGradientPosition();
  if (window.innerWidth < 768) {
    mouseGradient.style.display = 'none';
  }
}

function smoothScroll(targetId) {
  const element = document.querySelector(targetId);
  if (!element) return;

  const offset = CONFIG.SCROLL_OFFSET;
  const elementTop = element.getBoundingClientRect().top + window.scrollY - offset;
  
  window.scrollTo({
    top: elementTop,
    behavior: 'smooth'
  });
}


function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast show`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, CONFIG.TOAST_DURATION);
}

function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

function initThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;

  const savedTheme = localStorage.getItem(CONFIG.STORAGE_KEY_THEME) || 'dark';
  applyTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  });
}

function applyTheme(theme) {
  const body = document.body;
  const themeToggle = document.getElementById('themeToggle');
  const icon = themeToggle?.querySelector('.theme-icon');

  if (theme === 'light') {
    body.classList.add('light-theme');
    document.documentElement.setAttribute('data-theme', 'light');
    if (icon) icon.textContent = '☀️';
  } else {
    body.classList.remove('light-theme');
    document.documentElement.setAttribute('data-theme', 'dark');
    if (icon) icon.textContent = '🌙';
  }

  localStorage.setItem(CONFIG.STORAGE_KEY_THEME, theme);
}

function initMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('nav');

  if (!mobileMenuBtn || !nav) return;

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = nav.classList.contains('open');
    
    if (isOpen) {
      nav.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    } else {
      nav.classList.add('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
    }
  });


  const navLinks = nav.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      nav.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });
}


function initSmoothScroll() {
 
  const gotoTodo = document.getElementById('gotoTodo');
  const gotoContact = document.getElementById('gotoContact');
  const heroArrow = document.getElementById('heroArrow');

  if (gotoTodo) gotoTodo.addEventListener('click', () => smoothScroll('#todo'));
  if (gotoContact) gotoContact.addEventListener('click', () => smoothScroll('#contact'));
  if (heroArrow) {
    heroArrow.addEventListener('click', () => smoothScroll('#todo'));
    heroArrow.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        smoothScroll('#todo');
      }
    });
  }


  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        smoothScroll(href);
      }
    });
  });
}

function initScrollSpy() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section');

  function updateActiveLink() {
    const scrollPos = window.scrollY + CONFIG.SCROLL_OFFSET + 100;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;

      navLinks.forEach(link => {
        link.classList.remove('active');
      });

      sections.forEach((sec, index) => {
        if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
          const correspondingLink = navLinks[index];
          if (correspondingLink) {
            correspondingLink.classList.add('active');
          }
        }
      });
    });
  }

  window.addEventListener('scroll', debounce(updateActiveLink, 100));
  updateActiveLink(); 
}

function initRevealOnScroll() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const elementsToObserve = document.querySelectorAll('.section, .card');
  elementsToObserve.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
  });
}

function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const msgError = document.getElementById('msgError');

    nameError.textContent = '';
    emailError.textContent = '';
    msgError.textContent = '';

    let isValid = true;

    if (!name.value.trim() || name.value.trim().length < 2) {
      nameError.textContent = 'Please enter a valid name (at least 2 characters)';
      name.focus();
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
      emailError.textContent = 'Please enter a valid email address';
      if (isValid) email.focus();
      isValid = false;
    }

    if (!message.value.trim() || message.value.trim().length < 6) {
      msgError.textContent = 'Message must be at least 6 characters';
      if (isValid) message.focus();
      isValid = false;
    }

    if (!isValid) return;

    showToast(`✓ Message sent successfully! Thank you, ${name.value.trim()}.`);
    contactForm.reset();
  });
}
function initTodoList() {
  const taskInput = document.getElementById('taskInput');
  const addTaskBtn = document.getElementById('addTaskBtn');
  const taskList = document.getElementById('taskList');
  const clearAll = document.getElementById('clearAll');
  const clearCompleted = document.getElementById('clearCompleted');
  const todoCount = document.getElementById('todoCount');

  if (!taskInput || !addTaskBtn) return;

  let tasks = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY_TASKS)) || [];

  function saveTasks() {
    localStorage.setItem(CONFIG.STORAGE_KEY_TASKS, JSON.stringify(tasks));
    renderTasks();
  }

  function renderTasks() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'No tasks yet. Add one to get started!';
      taskList.appendChild(li);
      todoCount.textContent = '0 tasks';
      return;
    }

    tasks.forEach((task, index) => {
      const li = document.createElement('li');

      const left = document.createElement('div');
      left.className = 't-left';

      const checkbox = document.createElement('div');
      checkbox.className = `checkbox ${task.done ? 'done' : ''}`;
      checkbox.setAttribute('role', 'button');
      checkbox.setAttribute('tabindex', '0');
      checkbox.setAttribute('aria-pressed', task.done ? 'true' : 'false');
      checkbox.addEventListener('click', () => toggleTask(index));
      checkbox.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleTask(index);
        }
      });

      const textDiv = document.createElement('div');
      textDiv.textContent = task.text;
      textDiv.style.flex = '1';
      if (task.done) {
        textDiv.style.textDecoration = 'line-through';
        textDiv.style.opacity = '0.6';
      }

      left.appendChild(checkbox);
      left.appendChild(textDiv);

      const actions = document.createElement('div');
      actions.className = 'task-actions';
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = '✖';
      deleteBtn.className = 'btn btn--ghost btn--small';
      deleteBtn.setAttribute('aria-label', 'Delete task');
      deleteBtn.addEventListener('click', () => deleteTask(index));

      actions.appendChild(deleteBtn);

      li.appendChild(left);
      li.appendChild(actions);
      taskList.appendChild(li);
    });

    const count = tasks.length;
    todoCount.textContent = count === 1 ? '1 task' : `${count} tasks`;
  }

  function toggleTask(index) {
    tasks[index].done = !tasks[index].done;
    saveTasks();
  }

  function deleteTask(index) {
    tasks.splice(index, 1);
    saveTasks();
  }
  function addTask(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return;

    tasks.unshift({ text: trimmed, done: false });
    saveTasks();
    taskInput.value = '';
    taskInput.focus();
  }

  addTaskBtn.addEventListener('click', () => addTask(taskInput.value));
  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addTask(taskInput.value);
    }
  });

  if (clearAll) {
    clearAll.addEventListener('click', () => {
      if (tasks.length === 0) return;
      if (confirm('Are you sure you want to clear all tasks?')) {
        tasks = [];
        saveTasks();
      }
    });
  }

  if (clearCompleted) {
    clearCompleted.addEventListener('click', () => {
      tasks = tasks.filter(t => !t.done);
      saveTasks();
    });
  }
  renderTasks();
}

document.addEventListener('DOMContentLoaded', () => {
  initMouseGradient();
  initThemeToggle();
  initMobileMenu();
  initSmoothScroll();
  initScrollSpy();
  initRevealOnScroll();
  initContactForm();
  initTodoList();
  console.log('✓ WorkSpace app initialized');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && !document.querySelector('main:focus-within')) {
  }
});
