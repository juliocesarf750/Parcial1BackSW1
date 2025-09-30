import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import util from 'util';

const execPromise = util.promisify(exec);

export const createNestProject = async (req, res) => {
  const { projectName, tableDefinition } = req.body;

  if (!projectName || !tableDefinition) {
    return res.status(400).json({ error: 'Se requiere un nombre de proyecto y la definición de la tabla' });
  }

  const desktopPath = path.join(os.homedir(), 'Desktop');
  const projectPath = path.join(desktopPath, projectName);

  // Verifica si el directorio ya existe
  if (fs.existsSync(projectPath)) {
    return res.status(400).json({ error: 'El proyecto ya existe en el Escritorio' });
  }

  // Asegúrate de que el Escritorio existe
  if (!fs.existsSync(desktopPath)) {
    return res.status(400).json({ error: 'No se pudo encontrar el Escritorio' });
  }

  try {
    // Crea un nuevo proyecto NestJS
    await execPromise(`npx @nestjs/cli new ${projectName} --package-manager npm`, { cwd: desktopPath });

    // Instala TypeORM y sus dependencias
    await execPromise(`npm install --save @nestjs/typeorm typeorm pg`, { cwd: projectPath });

    // Genera un recurso CRUD completo para usuarios
    await execPromise(`npx nest g resource usuarios`, { cwd: projectPath });

    // Genera la entidad Usuario
    const entityContent = generateUserEntity(tableDefinition);
    const entityPath = path.join(projectPath, 'src', 'usuarios', 'entities', 'usuario.entity.ts');

    // Escribe el contenido de la entidad
    fs.writeFileSync(entityPath, entityContent);

    // Limpia el archivo de entidad
    cleanEntityFile(entityPath);

    res.json({ 
      message: `Proyecto NestJS '${projectName}' creado con éxito en el Escritorio con CRUD de Usuario y TypeORM`,
      entityPath: entityPath
    });
  } catch (error) {
    console.error(`Error: ${error}`);
    res.status(500).json({ error: 'Error al crear el proyecto o generar el CRUD' });
  }
};

function generateUserEntity(tableDefinition) {
  const fields = parseTableDefinition(tableDefinition);
  
  let entityContent = `import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';\n\n`;
  entityContent += `@Entity('usuarios')\n`;
  entityContent += `export class Usuario {\n`;

  fields.forEach(field => {
    if (field.name.toLowerCase() === 'id') {
      entityContent += `  @PrimaryGeneratedColumn()\n`;
    } else {
      const columnOptions = getColumnOptions(field);
      entityContent += columnOptions ? `  @Column(${columnOptions})\n` : `  @Column()\n`;
    }
    entityContent += `  ${field.name}: ${mapSqlTypeToTsType(field.type)};\n\n`;
  });

  entityContent += `}\n`;
  return entityContent;
}

function getColumnOptions(field) {
  const options = [];
  if (field.type) options.push(`type: '${field.type}'`);
  if (field.length) options.push(`length: ${field.length}`);
  if (field.unique) options.push('unique: true');
  if (field.nullable === false) options.push('nullable: false');
  
  return options.length > 0 ? `{ ${options.join(', ')} }` : '';
}

function parseTableDefinition(tableDefinition) {
  const lines = tableDefinition.split('\n');
  const fields = [];

  lines.forEach(line => {
    const match = line.match(/\s*(\w+)\s+(\w+)(?:\((\d+)\))?(.+)?/);
    if (match) {
      const [, name, type, length, constraints] = match;
      fields.push({
        name,
        type: type.toLowerCase(),
        length,
        unique: constraints && constraints.toLowerCase().includes('unique'),
        nullable: !(constraints && constraints.toLowerCase().includes('not null'))
      });
    }
  });

  return fields;
}

function mapSqlTypeToTsType(sqlType) {
  const typeMap = {
    'serial': 'number',
    'int': 'number',
    'integer': 'number',
    'varchar': 'string',
    'text': 'string',
    'boolean': 'boolean',
    'date': 'Date',
    'timestamp': 'Date'
  };

  return typeMap[sqlType] || 'any';
}

function cleanEntityFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Elimina la línea problemática si existe
  content = content.replace(/@Column\(\{\s*type:\s*['"]table['"]\s*\}[^;]*;\n*/, '');
  
  // Elimina líneas en blanco adicionales
  content = content.replace(/^\s*[\r\n]/gm, '');
  
  fs.writeFileSync(filePath, content);
}