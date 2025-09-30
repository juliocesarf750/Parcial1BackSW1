import axios from 'axios';
import fs from 'fs';
import path from 'path';
import os from 'os';
import AdmZip from 'adm-zip';

export const createSpringBootProject = async (req, res) => {
  const { projectName, nodes, links } = req.body;

  if (!projectName || !nodes || !links) {
    return res.status(400).json({ error: 'Se requiere un nombre de proyecto, nodos y enlaces' });
  }

  const desktopPath = path.join(os.homedir(), 'Desktop');
  const projectPath = path.join(desktopPath, projectName);

  if (fs.existsSync(projectPath)) {
    return res.status(400).json({ error: 'El proyecto ya existe en el Escritorio' });
  }

  try {
    console.log('Iniciando la creación del proyecto Spring Boot...');

    const params = {
      type: 'maven-project',
      language: 'java',
      bootVersion: '3.2.0',
      baseDir: projectName,
      groupId: 'com.example',
      artifactId: projectName,
      name: projectName,
      description: `Demo project for ${projectName}`,
      packageName: 'com.example.demo',
      packaging: 'jar',
      javaVersion: '17',
      dependencies: 'web,data-jpa,h2'
    };

    console.log('Solicitando el proyecto a start.spring.io...');
    const response = await axios({
      method: 'get',
      url: 'https://start.spring.io/starter.zip',
      params: params,
      responseType: 'arraybuffer'
    });

    const zipPath = path.join(desktopPath, `${projectName}.zip`);
    fs.writeFileSync(zipPath, response.data);
    console.log(`Proyecto descargado y guardado en: ${zipPath}`);

    console.log('Descomprimiendo el proyecto...');
    const zip = new AdmZip(zipPath);
    zip.extractAllTo(projectPath, true);

    // Generar entidades y repositorios
    console.log('Generando entidades y repositorios...');
    const entityPath = path.join(projectPath, 'src', 'main', 'java', 'com', 'example', 'demo', 'entity');
    const repositoryPath = path.join(projectPath, 'src', 'main', 'java', 'com', 'example', 'demo', 'repository');
    fs.mkdirSync(entityPath, { recursive: true });
    fs.mkdirSync(repositoryPath, { recursive: true });

    nodes.forEach(node => {
      const entityContent = generateEntityClass(node, links, nodes);
      const entityFilePath = path.join(entityPath, `${capitalize(node.text)}.java`);
      fs.writeFileSync(entityFilePath, entityContent);
      console.log(`Entidad generada: ${entityFilePath}`);

      const repositoryContent = generateRepository(capitalize(node.text));
      const repositoryFilePath = path.join(repositoryPath, `${capitalize(node.text)}Repository.java`);
      fs.writeFileSync(repositoryFilePath, repositoryContent);
      console.log(`Repositorio generado: ${repositoryFilePath}`);
    });

    // Generar DataInitializer
    console.log('Generando DataInitializer...');
    const configPath = path.join(projectPath, 'src', 'main', 'java', 'com', 'example', 'demo', 'config');
    fs.mkdirSync(configPath, { recursive: true });
    const dataInitializerContent = generateDataInitializer(nodes);
    fs.writeFileSync(path.join(configPath, 'DataInitializer.java'), dataInitializerContent);

    // Actualizar application.properties
    console.log('Actualizando application.properties...');
    const resourcesPath = path.join(projectPath, 'src', 'main', 'resources');
    const applicationPropertiesContent = generateApplicationProperties();
    fs.writeFileSync(path.join(resourcesPath, 'application.properties'), applicationPropertiesContent);

    // Eliminar archivo ZIP temporal
    fs.unlinkSync(zipPath);
    console.log('Archivo ZIP temporal eliminado.');

    res.json({ 
      message: `Proyecto Spring Boot '${projectName}' creado con éxito en el Escritorio con entidades generadas`,
      projectPath: projectPath
    });
  } catch (error) {
    console.error(`Error: ${error.message}`);
    if (error.response) {
      console.error(`Response data: ${error.response.data}`);
      console.error(`Response status: ${error.response.status}`);
      console.error(`Response headers: ${JSON.stringify(error.response.headers)}`);
    }
    res.status(500).json({ error: 'Error al crear el proyecto Spring Boot', details: error.message });
  }
};

function generateEntityClass(node, links, allNodes) {
  // ... (el código existente para generar la clase de entidad)
}

function generateRepository(entityName) {
  return `
package com.example.demo.repository;

import com.example.demo.entity.${entityName};
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ${entityName}Repository extends JpaRepository<${entityName}, Long> {
}
`;
}

function generateDataInitializer(nodes) {
  let content = `
package com.example.demo.config;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(`;

  nodes.forEach((node, index) => {
    const entityName = capitalize(node.text);
    content += `${entityName}Repository ${node.text.toLowerCase()}Repository${index < nodes.length - 1 ? ', ' : '') }`;
  });

  content += `) {
        return args -> {
`;

  nodes.forEach(node => {
    const entityName = capitalize(node.text);
    content += `
            ${entityName} ${node.text.toLowerCase()} = new ${entityName}();
            // Set properties for ${node.text.toLowerCase()}
            ${node.text.toLowerCase()}Repository.save(${node.text.toLowerCase()});
`;
  });

  content += `
            System.out.println("Base de datos inicializada con datos de prueba");
        };
    }
}
`;

  return content;
}

function generateApplicationProperties() {
  return `
spring.datasource.url=jdbc:h2:mem:testdb
spring.datasource.driverClassName=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=password
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.jpa.hibernate.ddl-auto=update
spring.h2.console.enabled=true
spring.jpa.show-sql=true
`;
}

function capitalize(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}