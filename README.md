# UCA — Repositorio académico

> **Máster Universitario en Investigación en Ingeniería de Sistemas y de la Computación (MUIISC)**  
> Escuela Superior de Ingeniería — Universidad de Cádiz

Repositorio con los proyectos desarrollados para las asignaturas del máster. Cada asignatura y cada proyecto incluye su propia documentación, requisitos y puesta en marcha.

## Asignaturas

| Asignatura | Código | ECTS | Semestre | Proyectos |
| --- | --- | --- | --- | --- |
| [Interacción y Experiencia del Usuario (IEU)](IEU/README.md) | 1764103 | 4,5 | 1.º | [n8n — SAST-IA](IEU/n8n/README.md) |
| [Internet de las Cosas (IoT)](IoT/README.md) | 1764104 | 3 | 1.º | [UCA_IoT](IoT/UCA_IoT/), [UCA_IoT_Project](IoT/UCA_IoT_Project/README.md) |

## Estructura

```text
UCA/
├── IEU/                       # Interacción y Experiencia del Usuario
│   ├── README.md              # Información de la asignatura
│   └── n8n/                   # Workflow SAST-IA y guía de montaje
└── IoT/                       # Internet de las Cosas
    ├── README.md              # Información de la asignatura
    ├── UCA_IoT/               # Prácticas: servidores REST y callbacks
    └── UCA_IoT_Project/       # Cinta transportadora: MQTT, Node-RED, REST/WS y panel web
```

## Uso

- Consulta el `README.md` de cada asignatura para ver la descripción y los proyectos disponibles.
- Sigue el `README.md` de cada proyecto para instalar dependencias y ejecutarlo.
- Los archivos `node_modules/`, `.env`, credenciales y configuración personal no se incluyen en el repositorio.

## Recursos oficiales

- [Plan de estudios del MUIISC](https://esingenieria.uca.es/docencia/masteres/muiisc/plan-de-estudios/)
- [Catálogo de asignaturas del MUIISC](https://esingenieria.uca.es/docencia/masteres/muiisc/asignaturas/)
