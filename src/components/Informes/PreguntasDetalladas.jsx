import React, { useState, useEffect, useRef } from 'react';
import useUsuario from '../../hooks/useUsuario';
import { pedirPreguntasPeriodo } from '../../helpers/informePreguntas';
import { Alert, Box, Button, Container, TextField, ToggleButton, ToggleButtonGroup, Typography, useTheme, useMediaQuery } from '@mui/material';
import { MaterialReactTable } from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

const hoy = () => dayjs().format('YYYY-MM-DD');
const haceDias = (dias) => dayjs().subtract(dias, 'day').format('YYYY-MM-DD');
const INICIO_HISTORIAL = '2020-01-01';

const PreguntasDetalladas = () => {
    const { usuario } = useUsuario();
    const sellerId = usuario.mercadolibre.user.user_id;
    const [preguntas, setPreguntas] = useState([]);
    const [estado, setEstado] = useState('cargando'); // 'cargando' | 'completo' | 'detenido' | 'error'
    const [dias, setDias] = useState(30); // null: fechas elegidas a mano
    const [desde, setDesde] = useState(haceDias(30));
    const [hasta, setHasta] = useState(hoy());
    const periodo = useRef(null); // El que se está mostrando; los campos pueden cambiar sin haber buscado
    const carga = useRef(0); // Al cambiar, la carga anterior se abandona
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const cargar = async (previas) => {
        const turno = ++carga.current;
        const vigente = () => turno === carga.current;
        setEstado('cargando');
        setPreguntas(previas);
        try {
            await pedirPreguntasPeriodo(sellerId, periodo.current, previas, (acumuladas) => {
                if (vigente()) setPreguntas(acumuladas);
                return vigente();
            });
            if (vigente()) setEstado('completo');
        } catch (error) {
            console.error('Error al cargar las preguntas:', error);
            if (vigente()) setEstado('error');
        }
    };

    const buscar = (nuevoDesde, nuevoHasta) => {
        periodo.current = {
            desde: dayjs(nuevoDesde).startOf('day').toISOString(),
            hasta: dayjs(nuevoHasta).endOf('day').toISOString(),
        };
        cargar([]);
    };

    const elegirPeriodo = (cantidad) => {
        if (cantidad === null) return;
        const inicio = cantidad ? haceDias(cantidad) : INICIO_HISTORIAL;
        setDias(cantidad);
        setDesde(inicio);
        setHasta(hoy());
        buscar(inicio, hoy());
    };

    const detener = () => {
        carga.current++;
        setEstado('detenido');
    };

    useEffect(() => {
        elegirPeriodo(30);
        return () => { carga.current++; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sellerId]);

    const cargando = estado === 'cargando';
    const incompleto = estado === 'detenido' || estado === 'error';
    const fechasValidas = Boolean(desde && hasta && desde <= hasta);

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
            return flattenedData.reduce((max, item) => Math.max(max, String(item[header] || '').length), header.length);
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
                        Elegí el período y descargá las preguntas en formato Excel. Podés exportar todo el
                        listado o solo las filas seleccionadas.
                    </Typography>
                </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={dias}
                    onChange={(_, valor) => elegirPeriodo(valor)}
                    aria-label="Período"
                >
                    <ToggleButton value={7}>7 días</ToggleButton>
                    <ToggleButton value={30}>30 días</ToggleButton>
                    <ToggleButton value={90}>90 días</ToggleButton>
                    <ToggleButton value={0}>Todo</ToggleButton>
                </ToggleButtonGroup>
                <TextField
                    label="Desde" type="date" size="small" value={desde} InputLabelProps={{ shrink: true }}
                    onChange={(e) => { setDesde(e.target.value); setDias(null); }}
                />
                <TextField
                    label="Hasta" type="date" size="small" value={hasta} InputLabelProps={{ shrink: true }}
                    onChange={(e) => { setHasta(e.target.value); setDias(null); }}
                />
                <Button variant="outlined" disabled={!fechasValidas} onClick={() => buscar(desde, hasta)}>
                    Buscar
                </Button>
            </Box>
            {cargando && (
                <Alert severity="info" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={detener}>Detener</Button>}>
                    Cargando preguntas: {preguntas.length} hasta ahora. Los períodos largos pueden tardar varios minutos.
                </Alert>
            )}
            {incompleto && (
                <Alert severity="warning" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={() => cargar(preguntas)}>Continuar</Button>}>
                    {estado === 'error' ? 'La carga se interrumpió' : 'Detuviste la carga'}: hay {preguntas.length} preguntas, las más recientes del período. El Excel solo incluirá esas.
                </Alert>
            )}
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
                    noRecordsToDisplay: cargando ? 'Cargando datos, por favor espere' : 'No hay preguntas en este período',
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
                            disabled={cargando || !preguntas.length}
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