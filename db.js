import pkg from 'pg';
const { Client } = pkg;


export const pool = new Client({
    host:'nozomi.proxy.rlwy.net',
    user:'postgres',
    password:'CIdzTEuPdEpxISQNQrWMyFXhOGYgBGvF',
    port:'52424',
    database:'railway'
});

async function conectar() {
    try {
      await pool.connect();
      console.log('Conexion con postgres correctamente');
    } catch (err) {
      console.error('Error de conexión', err.stack);
    }
  }
  
  conectar();