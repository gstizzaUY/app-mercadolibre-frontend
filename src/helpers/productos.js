export const PRODUCTOS_POR_PAGINA = 1500;

const PRIORIDAD = { active: 1, paused: 2, under_review: 3, closed: 4, inactive: 5 };

/** Suma una página a la lista (sin repetir), con sus documentos y los activos primero */
export const agregarProductos = (previos, nuevos, docsPorProducto) => {
    const vistos = new Set(previos.map((p) => p.id));
    const agregados = (nuevos || [])
        .filter((p) => !vistos.has(p.id) && vistos.add(p.id))
        .map((p) => {
            const documents = docsPorProducto[p.id] || [];
            return { ...p, documents, document_count: documents.length };
        });
    return [...previos, ...agregados].sort((a, b) => (PRIORIDAD[a.status] || 999) - (PRIORIDAD[b.status] || 999));
};
