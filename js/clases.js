class Proyecto {
    constructor(nombre, tarifa, descripcion) {
        this.id = Date.now(); // Fecha como ID único (timestamp)
        this.nombre = nombre;
        this.tarifa = parseFloat(tarifa);
        this.descripcion = descripcion;
        this.estado = "activo"; // Arranca en activo por defecto ('activo' o 'finalizado')
        this.fecha = new Date().toLocaleDateString(); // Se guarda la fecha de creación
    }
}
