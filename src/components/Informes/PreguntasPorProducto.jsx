import React, { useState, useEffect } from 'react';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';
import { Box, Button, Container, Typography, useTheme, useMediaQuery } from '@mui/material';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

const PreguntasPorProducto = () => {
    const { usuario } = useUsuario();
    const [preguntas, setPreguntas] = useState([]);
    const [preguntasPorProducto, setPreguntasPorProducto] = useState([]);
    const [userTheme, setUserTheme] = useState(usuario.config.theme);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    console.log(mesActual);

    useEffect(() => {
        const obtenerPreguntas = async () => {
            try {
                const response = await clienteAxios.get('/informes/preguntas-detalladas/' + usuario.mercadolibre.user.user_id);
                setPreguntas(response.data);
            } catch (error) {
                console.log(error);
            }
        };
        obtenerPreguntas();
    }, [usuario.mercadolibre.user.user_id]);

    // en un useEffect obtener las preguntas por producto de las preguntas
    useEffect(() => {
        if (preguntas.length > 0) {
            const preguntasPorProducto = preguntas.reduce((acc, pregunta) => {
                const { item_id, title } = pregunta.item;
                if (!acc[item_id]) {
                    acc[item_id] = {
                        item_id,
                        title,
                        cantidad: 1
                    };
                } else {
                    acc[item_id].cantidad++;
                }
                return acc;
            }, {});
            setPreguntasPorProducto(Object.values(preguntasPorProducto));
        }
    }, [preguntas]);

    console.log(preguntasPorProducto);





    return (
        <div>PreguntasPorProducto</div>
    )
}

export default PreguntasPorProducto