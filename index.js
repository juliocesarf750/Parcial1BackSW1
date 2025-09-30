import express from 'express';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import proyectosrouter from './routes/proyectos.routes.js';
import nodosrouter from './routes/nodos.routes.js';
import enlacesrouter from './routes/enlaces.routes.js';
import usuariosrouter from './routes/usuarios.routes.js';
import authrouter from './routes/auth.routes.js';
import generarproyecto from './routes/generarProyecto.routes.js';
import compartirproyectosrouter from './routes/compartirProyectos.routes.js'
import cors from 'cors';
import { pool } from './db.js';
import dotenv from 'dotenv';

// Cargar las variables de entorno desde el archivo .env
dotenv.config();


const app = express();
// Configuración específica de CORS
app.use(cors("http://localhost:5173"));
app.use(express.json());
app.use(proyectosrouter);
app.use(nodosrouter);
app.use(enlacesrouter);
app.use(usuariosrouter);
app.use(authrouter);
app.use(generarproyecto);
app.use(compartirproyectosrouter);

const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
        origin: ["http://localhost:5173"],
        //origin: ["https://diagramadordeclase.netlify.app"],
   
  }
});

const connectedUsersInBoard = {};  // Estructura: { boardId: [userId1, userId2, ...] }

io.on('connection', (socket) => {

// Cuando un usuario se une a un board
socket.on('joinBoard', ({ boardId, userId }) => {
  socket.join(boardId);
  console.log(`Usuario ${userId} (${socket.id}) se ha unido al board ${boardId}`);
  
    // Almacena el userId y boardId en el socket
    socket.userId = userId;
    socket.boardId = boardId;

  // Inicializa la lista de usuarios conectados al board si no existe
  if (!connectedUsersInBoard[boardId]) {
    connectedUsersInBoard[boardId] = [];
  }

  // Añade el usuario a la lista si no está ya conectado
  if (!connectedUsersInBoard[boardId].includes(userId)) {
    connectedUsersInBoard[boardId].push(userId);
  }

  // Emitir la lista de usuarios conectados al board
  io.to(boardId).emit('clientsInBoard', connectedUsersInBoard[boardId]);
});

// Cuando un usuario sale del board
socket.on('leaveBoard', ({ boardId, userId }) => {
  console.log(`Cliente ${socket.id} se está desconectando del board ${boardId}`);
  
  // Verifica si hay usuarios conectados en el board y elimina al usuario que se va
  if (connectedUsersInBoard[boardId]) {
    connectedUsersInBoard[boardId] = connectedUsersInBoard[boardId].filter(id => id !== userId);
    
    // Emitir la lista actualizada de usuarios conectados al board
    io.to(boardId).emit('clientsInBoard', connectedUsersInBoard[boardId]);
    socket.leave(boardId); // Sale del board
  }

  // Confirmamos que el cliente se ha desconectado del board
  socket.emit('leftBoard');
});

  
  
    // Recibir el evento del nodo movido
    socket.on('nodeMoved', async(data) => {
      console.log('Nodo movido:', data);
      
      // Emitir la actualización a todos los clientes conectados
      socket.broadcast.emit('updateNodePosition', data);

      try {
        const queryText = `
          UPDATE nodos
          SET text = $1, loc = $2, attributes = $3, methods = $4, typeclass = $5, proyecto_id = $6
          WHERE key = $7
        `;
        const values = [data.text,data.loc,data.attributes,data.methods, data.typeclass, data.proyecto_id,data.key];
        await pool.query(queryText, values);
        console.log('nodo modificado con exito');
      } catch (e) {
        console.error('Error al actualizar el nodo:', e); 
      }
    });


     // Recibir el evento del nodo creado
     socket.on('nodeCreated', async(data) => {
      console.log('Nodo creado:', data);
      socket.broadcast.emit('updateNodeCreated', data);
      try {
        const queryText = `
          INSERT INTO nodos (key, text, loc, attributes, methods, typeclass, proyecto_id, category, padres)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `;
        
        const values = [
          data.key, 
          data.text, 
          data.loc, 
          data.attributes, 
          data.methods, 
          data.typeclass, 
          data.proyecto_id, 
          data.category ? data.category : "",  // Asignar cadena vacía si category es null
          data.padres ? data.padres :[],
        ];
    
        await pool.query(queryText, values);
    } catch (e) {
        console.error('Error al crear el nodo:', e);
    }
    
      
    });


      // Escuchar el evento 'crearEnlace'
  socket.on('LinkCreated', async(nuevoEnlace) => {
    
    console.log(nuevoEnlace);
    // Emitir el nuevo enlace a todos los clientes conectados (broadcast)
    socket.broadcast.emit('updateLinkCreated', nuevoEnlace);
    try {
      const queryText = `
        INSERT INTO enlaces (from_node, to_node, startLabel, endLabel, centerLabel, relationshipType, labelKeys, category, proyecto_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id
      `;
      
      const values = [
        nuevoEnlace.from, 
        nuevoEnlace.to, 
        nuevoEnlace.startLabel, 
        nuevoEnlace.endLabel, 
        nuevoEnlace.centerLabel, 
        nuevoEnlace.relationshipType, 
        nuevoEnlace.labelKeys ? nuevoEnlace.labelKeys:[],     
        nuevoEnlace.category ? nuevoEnlace.category : "",  // Si category es null, usa "".
        nuevoEnlace.proyecto_id
      ];
      
      const result = await pool.query(queryText, values);
      console.log('Enlace agregado a la base de datos con id:', result.rows[0].id);
    } catch (e) {
      console.error('Error al crear el enlace:', e);
    }
    
    
  });



     // Escuchar cuando se renombra un nodo
  socket.on('nodeRenamed', async(data) => {
    console.log('Nodo renombrado:', data);
    // Emitir la actualización de el cualquier campo de el nodo a todos los demás clientes
    socket.broadcast.emit('updateNodeName', data);
    try {
      const queryText = `
        UPDATE nodos
        SET text = $1, loc = $2, attributes = $3, methods = $4, typeclass = $5, proyecto_id = $6
        WHERE key = $7
      `;
      const values = [data.text,data.loc,data.attributes,data.methods, data.typeclass, data.proyecto_id,data.key];
      await pool.query(queryText, values);
      console.log('nodo modificado con exito');
    } catch (e) {
      console.error('Error al actualizar el nodo:', e);
    }
  });


     // Escuchar cuando se renombra un nodo
     socket.on('linkRenamed', async(data) => {
      console.log('link renombrado:', data);
      // Emitir la actualización de los label de los links a todos los demás clientes
      socket.broadcast.emit('updatelinkName', data);
      try {
        const queryText = `
        UPDATE enlaces
        SET startLabel = $1, endLabel = $2, centerLabel = $3, relationshipType = $4, proyecto_id = $5
        WHERE from_node = $6 AND to_node = $7
      `;
        const values =  [ data.startLabel, data.endLabel, data.centerLabel, data.relationshipType, data.proyecto_id, data.from, data.to];
        await pool.query(queryText, values);
        console.log('Enlace actualizado exitosamente');
      } catch (e) {
        console.error('Error al actualizar el enlace:', e);
      }
    });


       // Escuchar cuando se elimina un nodo
       socket.on('nodeDeleted', async(data) => {
        console.log('nodo eliminado:', data);
        // Emitir la actualización de los label de los links a todos los demás clientes
        socket.broadcast.emit('updateNodeDeleted', data);
        try {
          const queryText = 'DELETE FROM nodos WHERE key = $1';
          await pool.query(queryText, [data.key]);
           console.log('Nodo eliminado exitosamente');
        } catch (e) {
          console.error('Error al eliminar el nodo:', e);
        }
      });


      
       // Escuchar cuando se elimina un nodo
       socket.on('LinkDeleted', async(data) => {
        console.log('link eliminado:', data);
        // Emitir la actualización de los label de los links a todos los demás clientes
        socket.broadcast.emit('updateLinkDeleted', data);
        try {
          const queryText = 'DELETE FROM enlaces WHERE from_node = $1 AND to_node = $2';
          await pool.query(queryText, [data.from, data.to]);
           console.log('Enlace eliminado exitosamente');
        } catch (e) {
          console.error('Error al eliminar el enlace:', e);
        }
      });



    


  
  
    socket.on('disconnect', () => {
      console.log('User disconnected');
  
      // Asegúrate de que userId y boardId están definidos
      const { boardId, userId } = socket; // Ahora deberían estar disponibles
    
      // Eliminar al usuario de la lista de usuarios conectados al board
      if (boardId && userId && connectedUsersInBoard[boardId]) {
        connectedUsersInBoard[boardId] = connectedUsersInBoard[boardId].filter(id => id !== userId);
        
        // Emitir la lista actualizada de usuarios conectados al board
        io.to(boardId).emit('clientsInBoard', connectedUsersInBoard[boardId]);
        
        console.log(`Usuario ${userId} (${socket.id}) se ha desconectado del board ${boardId}`);
      }
      
    });
  });

server.listen(3000, () => {
  console.log('Server on port 3000');
});
