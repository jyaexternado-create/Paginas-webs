# COR-001 · Fotos pendientes: qué foto va dónde

La página funciona hoy con ilustraciones. Para reemplazarlas por fotos reales:

1. Descargue cada foto de **Unsplash** (licencia Unsplash: uso comercial gratis, sin atribución obligatoria) o **Pexels** (licencia Pexels: igual).
2. Guárdela con el **nombre exacto** de la tabla en `assets/images/fotos/` (cree la carpeta).
3. En `js/data.js` cambie la ruta indicada.
4. Anote al final de este archivo el enlace de la foto y el nombre del fotógrafo.

| # | Archivo | Dónde se ve | Ruta en data.js | Tamaño | Qué buscar |
|---|---|---|---|---|---|
| 1 | `hero.jpg` | Fondo de la portada | `hero.imagen` | 1920×1200, < 350 KB | Equipo de 2-3 personas trabajando en oficina luminosa, espacio libre a la izquierda para el texto. Buscar: "team meeting office laptop" |
| 2 | `nosotros.jpg` | Sección Nosotros (vertical) | `nosotros.imagen` | 1000×1200, < 250 KB | Taller o reunión alrededor de una mesa, tablero o notas. Buscar: "workshop whiteboard team" |
| 3 | `proyecto-pedidos.jpg` | Proyecto destacado | `proyectos[0].imagen` | 1600×1000, < 300 KB | Persona usando celular en bodega o distribuidora. Buscar: "warehouse smartphone" |
| 4 | `proyecto-ferreterias.jpg` | Proyecto 2 | `proyectos[1].imagen` | 1200×900, < 250 KB | Tablero de gráficos en pantalla. Buscar: "analytics dashboard screen" |
| 5 | `proyecto-facturacion.jpg` | Proyecto 3 | `proyectos[2].imagen` | 1200×900, < 250 KB | Escritorio con portátil y documentos. Buscar: "invoice laptop desk" |
| 6 | `proyecto-capacitacion.jpg` | Proyecto 4 | `proyectos[3].imagen` | 1200×900, < 250 KB | Grupo en capacitación con portátiles. Buscar: "training class adults laptops" |
| 7 | `proyecto-veterinaria.jpg` | Proyecto 5 | `proyectos[4].imagen` | 1200×900, < 250 KB | Recepción de clínica veterinaria o mascota en consulta. Buscar: "veterinary clinic reception" |
| 8 | `proyecto-confeccion.jpg` | Proyecto 6 | `proyectos[5].imagen` | 1200×900, < 250 KB | Rollos de tela o taller de costura. Buscar: "fabric rolls workshop" |
| 9 | `equipo-mariana.jpg` | Retrato equipo 1 | `equipo[0].foto` | 800×1000 (vertical), < 150 KB | Retrato profesional de mujer, fondo neutro |
| 10 | `equipo-julian.jpg` | Retrato equipo 2 | `equipo[1].foto` | 800×1000, < 150 KB | Retrato profesional de hombre, fondo neutro |
| 11 | `equipo-daniela.jpg` | Retrato equipo 3 | `equipo[2].foto` | 800×1000, < 150 KB | Retrato profesional de mujer, fondo neutro |
| 12 | `equipo-camilo.jpg` | Retrato equipo 4 | `equipo[3].foto` | 800×1000, < 150 KB | Retrato profesional de hombre, fondo neutro |

Recomendaciones:
- Que los 4 retratos tengan fondo y luz parecidos, para que el equipo se vea uniforme.
- Las personas de las fotos son modelos de banco de imágenes: la página debe seguir diciendo que son **personas ficticias de demostración**.
- Para reducir el peso, pase cada foto por squoosh.app (formato JPG o WebP, calidad 75-80).
- Después de cambiar fotos, abra la página y revise que se vean todas (ninguna ruta rota).

## Registro de fotos incorporadas
| Archivo | Enlace | Autor | Licencia |
|---|---|---|---|
| (vacío: aún no se ha incorporado ninguna foto) | | | |
