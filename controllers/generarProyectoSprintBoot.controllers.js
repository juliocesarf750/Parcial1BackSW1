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

  if (!fs.existsSync(desktopPath)) {
    return res.status(400).json({ error: 'No se pudo encontrar el Escritorio' });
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

    // Generar entidades
    console.log('Generando entidades...');
    const modelPath = path.join( projectPath , projectName , 'src', 'main', 'java', 'com', 'example', 'demo', 'model');
    if (!fs.existsSync(modelPath)) {
      fs.mkdirSync(modelPath, { recursive: true });
    }
    console.log(`Directorio de modelo creado/actualizado en: ${modelPath}`);

  // Generar entidades
nodes.forEach(node => {
  const entityContent = generateEntityClass(node, links, nodes);
  const entityFilePath = path.join(modelPath, `${capitalize(node.text)}.java`);
  fs.writeFileSync(entityFilePath, entityContent);
  console.log(`Entidad generada: ${entityFilePath}`);
});

// Generar repositorios y controladores
nodes.forEach(node => {
  // Generar repositorio
  const repositoryContent = generateRepositoryClass(node.text);
  const repositoryPath = path.join(projectPath, projectName, 'src', 'main', 'java', 'com', 'example', 'demo', 'repository');
  if (!fs.existsSync(repositoryPath)) {
    fs.mkdirSync(repositoryPath, { recursive: true });
  }
  const repositoryFilePath = path.join(repositoryPath, `${capitalize(node.text)}Repository.java`);
  fs.writeFileSync(repositoryFilePath, repositoryContent);
  console.log(`Repositorio generado: ${repositoryFilePath}`);

  // Generar controlador
  const controllerContent = generateControllerClass(node.text);
  const controllerPath = path.join(projectPath, projectName, 'src', 'main', 'java', 'com', 'example', 'demo', 'controller');
  if (!fs.existsSync(controllerPath)) {
    fs.mkdirSync(controllerPath, { recursive: true });
  }
  const controllerFilePath = path.join(controllerPath, `${capitalize(node.text)}Controller.java`);
  fs.writeFileSync(controllerFilePath, controllerContent);
  console.log(`Controlador generado: ${controllerFilePath}`);
});


function generateRepositoryClass(entityName) {
  const className = capitalize(entityName);
  
  let repositoryContent = `package com.example.demo.repository;\n\n`;
  repositoryContent += `import com.example.demo.model.${className};\n`;
  repositoryContent += `import org.springframework.data.jpa.repository.JpaRepository;\n`;
  repositoryContent += `import org.springframework.stereotype.Repository;\n\n`;
  repositoryContent += `@Repository\n`;
  repositoryContent += `public interface ${className}Repository extends JpaRepository<${className}, Long> {\n`;
  repositoryContent += `}\n`;

  return repositoryContent;
}

function generateControllerClass(entityName) {
  const className = capitalize(entityName);
  
  let controllerContent = `package com.example.demo.controller;\n\n`;
  controllerContent += `import com.example.demo.model.${className};\n`;
  controllerContent += `import com.example.demo.repository.${className}Repository;\n`;
  controllerContent += `import org.springframework.beans.factory.annotation.Autowired;\n`;
  controllerContent += `import org.springframework.http.ResponseEntity;\n`;
  controllerContent += `import org.springframework.web.bind.annotation.*;\n\n`;
  
  controllerContent += `@RestController\n`;
  controllerContent += `@RequestMapping("/api/${className.toLowerCase()}s")\n`;
  controllerContent += `public class ${className}Controller {\n\n`;
  
  controllerContent += `    @Autowired\n`;
  controllerContent += `    private ${className}Repository ${className.toLowerCase()}Repository;\n\n`;
  
  controllerContent += `    @GetMapping\n`;
  controllerContent += `    public List<${className}> getAll() {\n`;
  controllerContent += `        return ${className.toLowerCase()}Repository.findAll();\n`;
  controllerContent += `    }\n\n`;
  
  controllerContent += `    @GetMapping("/{id}")\n`;
  controllerContent += `    public ResponseEntity<${className}> getById(@PathVariable Long id) {\n`;
  controllerContent += `        return ${className.toLowerCase()}Repository.findById(id)\n`;
  controllerContent += `                .map(ResponseEntity::ok)\n`;
  controllerContent += `                .orElse(ResponseEntity.notFound().build());\n`;
  controllerContent += `    }\n\n`;

  controllerContent += `    @PostMapping\n`;
  controllerContent += `    public ${className} create(@RequestBody ${className} ${className.toLowerCase()}) {\n`;
  controllerContent += `        return ${className.toLowerCase()}Repository.save(${className.toLowerCase()});\n`;
  controllerContent += `    }\n\n`;

  controllerContent += `    @PutMapping("/{id}")\n`;
  controllerContent += `    public ResponseEntity<${className}> update(@PathVariable Long id, @RequestBody ${className} ${className.toLowerCase()}) {\n`;
  controllerContent += `        if (!${className.toLowerCase()}Repository.existsById(id)) {\n`;
  controllerContent += `            return ResponseEntity.notFound().build();\n`;
  controllerContent += `        }\n`;
  controllerContent += `        ${className.toLowerCase()}.setId(id);\n`;
  controllerContent += `        return ResponseEntity.ok(${className.toLowerCase()}Repository.save(${className.toLowerCase()}));\n`;
  controllerContent += `    }\n\n`;

  controllerContent += `    @DeleteMapping("/{id}")\n`;
  controllerContent += `    public ResponseEntity<Void> delete(@PathVariable Long id) {\n`;
  controllerContent += `        if (!${className.toLowerCase()}Repository.existsById(id)) {\n`;
  controllerContent += `            return ResponseEntity.notFound().build();\n`;
  controllerContent += `        }\n`;
  controllerContent += `        ${className.toLowerCase()}Repository.deleteById(id);\n`;
  controllerContent += `        return ResponseEntity.noContent().build();\n`;
  controllerContent += `    }\n`;
  
  controllerContent += `}\n`;

  return controllerContent;
}

    

    fs.unlinkSync(zipPath);
    console.log('Archivo ZIP temporal eliminado.');

    res.json({ 
      message: `Proyecto Spring Boot '${projectName}' creado con éxito en el Escritorio con entidades generadas`,
      projectPath: projectPath,
      modelPath: modelPath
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
  const className = capitalize(node.text);
  const attributes = node.attributes.map(attr => attr.replace(/^[+\-#]\s*/, '').trim()).filter(attr => attr !== '');

  let entityContent = `package com.example.demo.model;\n\n`;
  entityContent += `import jakarta.persistence.*;\n`;
  entityContent += `import java.util.*;\n\n`;
  entityContent += `@Entity\n`;
  entityContent += `@Table(name = "${node.text.toLowerCase()}s")\n`;
  entityContent += `public class ${className} {\n\n`;

  // Generar atributos
  attributes.forEach(attr => {
    const [name, type] = attr.split(':');
    if (name.toLowerCase() === 'id') {
      entityContent += `    @Id\n    @GeneratedValue(strategy = GenerationType.IDENTITY)\n`;
    }
    entityContent += `    private ${mapType(type)} ${name};\n\n`;
  });

  links.forEach(link => {
    if (link.from === node.key || link.to === node.key) {
      const otherNodeKey = link.from === node.key ? link.to : link.from;
      const otherNode = allNodes.find(n => n.key === otherNodeKey);
      
      if (!otherNode) return;
  
      const otherClassName = capitalize(otherNode.text);
      const relationshipType = link.relationshipType;
  
      if (relationshipType === "association") {
        console.log("nodo principal", node.text);
        console.log("nodo otro", otherNode.text);
      
        if (node.key === link.from && link.endLabel === "1..*") {
          // La clase actual tiene la relación One-to-Many
          entityContent += `    @OneToMany(mappedBy = "${node.text.toLowerCase()}")\n`;
          entityContent += `    private List<${otherClassName}> ${otherNode.text.toLowerCase()}s = new ArrayList<>();\n\n`;
        } else if (node.key === link.from && link.startLabel === "1..*") {
          // La clase actual tiene la relación Many-to-One
          entityContent += `    @ManyToOne\n`;
          entityContent += `    @JoinColumn(name = "${otherNode.text.toLowerCase()}_id")\n`;
          entityContent += `    private ${otherClassName} ${otherNode.text.toLowerCase()};\n\n`;
        }

        if (node.key === link.to && link.startLabel === "1..*") {
          // La clase actual tiene la relación One-to-Many
          entityContent += `    @OneToMany(mappedBy = "${node.text.toLowerCase()}")\n`;
          entityContent += `    private List<${otherClassName}> ${otherNode.text.toLowerCase()}s = new ArrayList<>();\n\n`;
        } else if (node.key === link.to && link.endLabel === "1..*") {
          // La clase actual tiene la relación Many-to-One
          entityContent += `    @ManyToOne\n`;
          entityContent += `    @JoinColumn(name = "${otherNode.text.toLowerCase()}_id")\n`;
          entityContent += `    private ${otherClassName} ${otherNode.text.toLowerCase()};\n\n`;
        }
      }
    }
  });

  // Generar getters y setters
  attributes.forEach(attr => {
    const [name, type] = attr.split(':');
    const capitalizedName = capitalize(name);
    entityContent += `    public ${mapType(type)} get${capitalizedName}() {\n`;
    entityContent += `        return ${name};\n    }\n\n`;
    entityContent += `    public void set${capitalizedName}(${mapType(type)} ${name}) {\n`;
    entityContent += `        this.${name} = ${name};\n    }\n\n`;
  });

  entityContent += `}\n`;
  return entityContent;
}

function mapType(type) {
  const typeMap = {
    'int': 'Integer',
    'char': 'String',
    'boolean': 'Boolean',
    'date': 'java.util.Date',
    'timestamp': 'java.sql.Timestamp'
  };
  return typeMap[type] || 'String';
}

function capitalize(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}