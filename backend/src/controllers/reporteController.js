const pool = require('../config/database');


const ESTADOS_VALIDOS = ['PRESENTE', 'AUSENTE', 'RETARDO', 'PENDIENTE'];

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const ENTERO_REGEX = /^\d+$/;


/*
 * Valida los filtros recibidos. Devuelve un mensaje de error
 * o null si todo es válido.
 */
const validarFiltros = ({ periodo_id, docente_id, fecha_inicio, fecha_fin, estado }) => {

    if (periodo_id && !ENTERO_REGEX.test(periodo_id)) {
        return 'El periodo no es válido';
    }

    if (docente_id && !ENTERO_REGEX.test(docente_id)) {
        return 'El docente no es válido';
    }

    for (const fecha of [fecha_inicio, fecha_fin]) {

        if (
            fecha &&
            (!FECHA_REGEX.test(fecha) || Number.isNaN(Date.parse(fecha)))
        ) {
            return 'Las fechas deben tener formato AAAA-MM-DD';
        }
    }

    /* Comparación lexicográfica válida para AAAA-MM-DD */
    if (fecha_inicio && fecha_fin && fecha_inicio > fecha_fin) {
        return 'La fecha inicial no puede ser posterior a la fecha final';
    }

    if (estado && !ESTADOS_VALIDOS.includes(String(estado).toUpperCase())) {
        return 'El estado no es válido';
    }

    return null;
};


const obtenerReporteAsistencias = async (req, res) => {

    try {

        const {
            periodo_id,
            docente_id,
            fecha_inicio,
            fecha_fin,
            estado
        } = req.query;


        const errorValidacion = validarFiltros(req.query);

        if (errorValidacion) {

            return res.status(400).json({
                mensaje: errorValidacion
            });
        }


        let query = `
            SELECT
                ra.id,
                sc.fecha,
                CONCAT(
                    d.nombre, ' ',
                    d.apellido_p, ' ',
                    d.apellido_m
                ) AS docente,
                m.clave AS materia_clave,
                m.nombre AS materia,
                g.clave AS grupo,
                s.numero AS salon,
                sc.hora_inicio,
                sc.hora_fin,
                COALESCE(ra.estado, 'PENDIENTE') AS estado,
                ra.observaciones
            FROM sesion_clase sc

            INNER JOIN asignacion_clase ac
                ON sc.asignacion_id = ac.id

            INNER JOIN docente d
                ON ac.docente_id = d.id

            INNER JOIN materia m
                ON ac.materia_id = m.id

            INNER JOIN grupo g
                ON ac.grupo_id = g.id

            INNER JOIN salon s
                ON ac.salon_id = s.id

            INNER JOIN periodo_escolar p
                ON ac.periodo_id = p.id

            LEFT JOIN registro_asistencia ra
                ON ra.sesion_clase_id = sc.id

            /*
             * Las sesiones de asignaciones dadas de baja solo se
             * muestran si tienen asistencia registrada (historial).
             * Sin esto aparecían como PENDIENTE para siempre.
             */
            WHERE (ac.activo = true OR ra.id IS NOT NULL)
        `;

        const params = [];

        let paramIndex = 1;


        if (periodo_id) {

            query += ` AND ac.periodo_id = $${paramIndex}`;
            params.push(periodo_id);
            paramIndex++;
        }


        if (docente_id) {

            query += ` AND ac.docente_id = $${paramIndex}`;
            params.push(docente_id);
            paramIndex++;
        }


        if (fecha_inicio) {

            query += ` AND sc.fecha >= $${paramIndex}`;
            params.push(fecha_inicio);
            paramIndex++;
        }


        if (fecha_fin) {

            query += ` AND sc.fecha <= $${paramIndex}`;
            params.push(fecha_fin);
            paramIndex++;
        }


        if (estado) {

            if (estado.toUpperCase() === 'PENDIENTE') {

                query += ` AND ra.estado IS NULL`;

            } else {

                query += ` AND UPPER(ra.estado) = UPPER($${paramIndex})`;
                params.push(estado);
                paramIndex++;
            }
        }


        query += `
            ORDER BY
                sc.fecha DESC,
                sc.hora_inicio DESC;
        `;


        const result = await pool.query(query, params);

        res.json(result.rows);

    } catch (error) {

        console.error('Error al obtener reporte de asistencias:', error);

        res.status(500).json({
            mensaje: 'Error al obtener el reporte de asistencias'
        });
    }
};


module.exports = {
    obtenerReporteAsistencias
};
