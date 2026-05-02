<?php
$conn = new mysqli("localhost", "root", "", "tareas");

if ($conn->connect_error) die("Error de conexión");

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET': // Leer tareas
        $result = $conn->query("SELECT * FROM tasks");
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
        break;

    case 'POST': // Crear tarea
        $data = json_decode(file_get_contents('php://input'), true);
        $title = $data['title'];
        $desc = $data['description'];
        $conn->query("INSERT INTO tasks (title, description) VALUES ('$title', '$desc')");
        break;

    case 'DELETE': // Eliminar tarea
        $id = $_GET['id'];
        $conn->query("DELETE FROM tasks WHERE id=$id");
        break;
    
    case 'PUT': // Editar tarea 
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Limpiar datos para evitar errores de SQL
        $id = intval($data['id']);
        $title = $conn->real_escape_string($data['title']);
        $desc = $conn->real_escape_string($data['description']);
        $completed = intval($data['completed']); // Forzamos a que sea entero (0 o 1)

        $sql = "UPDATE tasks SET title='$title', description='$desc', completed=$completed WHERE id=$id";
        
        if($conn->query($sql)) {
            echo json_encode(["success" => true]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
}   
?>