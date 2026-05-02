const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');

let editMode = false;
let currentEditId = null;

function prepareEdit(id, title, description, completed) {
    document.getElementById('title').value = title;
    document.getElementById('description').value = description;
    editMode = true;
    currentEditId = id;
    document.querySelector('button[type="submit"]').innerText = "Actualizar Tarea";
}

// Función para cargar tareas
async function loadTasks() {
    const res = await fetch('api.php');
    const tasks = await res.json();
    
    taskList.innerHTML = tasks.map(t => {
        // ESCAPAR SALTOS DE LÍNEA: 
        // Reemplazamos los saltos de línea reales por un espacio o una versión segura
        const safeDesc = t.description.replace(/\r?\n|\r/g, " "); 
        const safeTitle = t.title.replace(/\r?\n|\r/g, " ");

        return `
        <div class="task-item ${t.completed == 1 ? 'completed' : ''}">
            <div class="task-content">
                <h3>${t.title}</h3>
                <p>${t.description}</p>
            </div>
            <div class="task-actions">
                <input type="checkbox" ${t.completed == 1 ? 'checked' : ''} 
                       onclick="toggleComplete(${t.id}, '${safeTitle}', '${safeDesc}', ${t.completed})">
                
                <button onclick="prepareEdit(${t.id}, '${safeTitle}', '${safeDesc}', ${t.completed})">✏️</button>
                
                <button onclick="deleteTask(${t.id})">🗑️</button>
            </div>
        </div>
        `;
    }).join('');
}

// Función para guardar
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const taskData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        completed: 0 // Por defecto
    };

    if (editMode) {
        taskData.id = currentEditId;
        await fetch('api.php', {
            method: 'PUT',
            body: JSON.stringify(taskData)
        });
        editMode = false;
        currentEditId = null;
        document.querySelector('button[type="submit"]').innerText = "Agregar Tarea";
    } else {
        await fetch('api.php', {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }

    taskForm.reset();
    loadTasks();
});

async function deleteTask(id) {
    await fetch(`api.php?id=${id}`, { method: 'DELETE' });
    loadTasks();
}

async function toggleComplete(id, title, description, currentStatus) {
    // Invertimos el estado: si es 1 (true) pasa a 0, si es 0 (false) pasa a 1
    const newStatus = currentStatus == 1 ? 0 : 1;

    const updateData = {
        id: id,
        title: title,
        description: description,
        completed: newStatus
    };

    try {
        const res = await fetch('api.php', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updateData)
        });

        if (res.ok) {
            loadTasks(); // Recargamos la lista para ver el cambio visual
        }
    } catch (error) {
        console.error("Error al actualizar el estado:", error);
    }
}

loadTasks();