import React, { useState, useEffect } from 'react';
import useUsuario from '../../hooks/useUsuario';
import clienteAxios from '../../config/axios';
import { Box, Button, Container, Typography, useTheme, useMediaQuery } from '@mui/material';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

const PreguntasDetalladas = () => {
    const { usuario } = useUsuario();
    const [preguntas, setPreguntas] = useState([]);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        const obtenerPreguntas = async () => {
            try {
                const response = await clienteAxios.get('/informes/preguntas-detalladas/' + usuario.mercadolibre.user.user_id);
                setPreguntas(response.data);
            } catch (error) {
                console.error(error);
            }
        };
        obtenerPreguntas();
    }, [usuario.mercadolibre.user.user_id]);

    const columns = [
        {
            accessorKey: 'id',
            header: 'Pregunta',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'createdAt',
            header: 'Fecha',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {dayjs(renderedCellValue).format('DD-MM-YYYY HH:mm:ss')}
                </Typography>
            )
        },
        {
            accessorKey: 'item.category_id',
            header: 'Categoría',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'item_id',
            header: 'ID Producto',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'item.condition',
            header: 'Condición',
            size: 50,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'item.currency_id',
            header: 'Moneda',
            size: 50,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'item.price',
            header: 'Precio',
            size: 80,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'item.title',
            header: 'Publicación',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'item.permalink',
            header: 'URL',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'from.nickname',
            header: 'Usuario',
            size: 60,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'text',
            header: 'Pregunta',
            size: 200,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'answer.text',
            header: 'Respuesta',
            size: 300,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
        {
            accessorKey: 'answer.date_created',
            header: 'Fecha Respuesta',
            size: 100,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                {renderedCellValue ? dayjs(renderedCellValue).format('DD-MM-YYYY HH:mm:ss') : ''}
            </Typography>
            )
        },
        {
            accessorKey: 'status',
            header: 'Estado',
            size: 50,
            Cell: ({ renderedCellValue }) => (
                <Typography variant={isMobile ? 'caption' : 'body1'}>
                    {renderedCellValue}
                </Typography>
            )
        },
    ];
    const handleExportToExcel = (data) => {
        // Obtener los accessorKey y headers de las columnas en el orden correcto
        const headers = columns.map(column => column.header);
        const accessorKeys = columns.map(column => column.accessorKey);
    
        // Aplanar los datos respetando el orden de los accessorKeys
        const flattenedData = data.map(item => {
            const flattenedItem = {};
            accessorKeys.forEach((accessorKey, index) => {
                const keys = accessorKey.split('.');
                let value = item;
                keys.forEach(key => {
                    value = value ? value[key] : '';
                });
                // Formatear las fechas
                if (accessorKey.includes('createdAt') || accessorKey.includes('answer.date_created')) {
                    value = value ? dayjs(value).format('DD-MM-YYYY HH:mm:ss') : '';
                }
                flattenedItem[headers[index]] = value;
            });
            return flattenedItem;
        });
    
        // Crear una nueva hoja de trabajo
        const worksheet = XLSX.utils.json_to_sheet(flattenedData);
    
        // Ajustar el ancho de las columnas al contenido
        const maxLengths = headers.map(header => {
            return Math.max(
                header.length,
                ...flattenedData.map(item => (item[header] ? item[header].toString().length : 0))
            );
        });
    
        worksheet['!cols'] = maxLengths.map(length => ({ wch: length }));
    
        // Crear un nuevo libro de trabajo
        const workbook = XLSX.utils.book_new();
    
        // Añadir la hoja de trabajo al libro de trabajo
        XLSX.utils.book_append_sheet(workbook, worksheet, 'PreguntasDetalladas');
    
        // Obtener la fecha y hora actuales
        const now = dayjs().format('DD-MM-YYYY_HH-mm-ss');
    
        // Escribir el archivo Excel con un nombre que incluya la fecha y hora
        XLSX.writeFile(workbook, `PreguntasDetalladas_${now}.xlsx`);
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <FileDownloadIcon color="primary" sx={{ fontSize: 32 }} />
                <Box>
                    <Typography variant="h5" fontWeight={600}>
                        Exportar preguntas
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Descargá el historial completo de preguntas en formato Excel. Seleccioná filas
                        específicas o exportá todo el listado.
                    </Typography>
                </Box>
            </Box>
            <MaterialReactTable
                muiTablePaperProps={{
                    elevation: 0,
                    sx: {
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        overflow: 'hidden',
                    }
                }}
                columns={columns}
                data={preguntas}
                localization={{
                    ...MRT_Localization_ES,
                    noRecordsToDisplay: 'Cargando datos, por favor espere',
                }}
                globalFilterFn="contains"
                muiTableContainerProps={{ sx: { maxHeight: 'calc(100vh - 300px)' } }}
                showPaginationBottom
                rowsSelectorOptions={[10, 25, 50, 100]}
                columnVisibilityText="Columnas"
                positionToolbarAlertBanner="bottom"
                enableRowSelection
                renderTopToolbarCustomActions={({ table }) => (
                    <Box sx={{ display: 'flex', gap: '1rem', p: '0.5rem', flexWrap: 'wrap' }}>
                        <Button
                            color="primary"
                            onClick={() => handleExportToExcel(preguntas)}
                            startIcon={<FileDownloadIcon />}
                            variant="contained"
                        >
                            Exportar a Excel
                        </Button>

                        <Button
                            disabled={
                                !table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()
                            }
                            onClick={() =>
                                handleExportToExcel(table.getSelectedRowModel().rows.map((row) => row.original))
                            }
                            startIcon={<FileDownloadIcon />}
                            variant="contained"
                        >
                            Exportar Selección
                        </Button>
                    </Box>
                )}
                initialState={{
                    columnVisibility: {
                        id : false,
                        'item.category_id' : false,
                        'item_id' : false,
                        'item.condition' : false,
                        'item.currency_id' : false,
                        'item.price' : false,
                    },
                    sorting: [{ id: 'createdAt', desc: true }],
                }}
            />
        </Container>
    );
};

export default PreguntasDetalladas;