import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { MaterialReactTable } from 'material-react-table';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, useMediaQuery, useTheme, Typography, Chip, FormControlLabel, Checkbox, FormGroup, FormLabel } from '@mui/material';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Delete, Edit, Lock, Security } from '@mui/icons-material';
import clienteAxios from '../config/axios';
import useUsuario from '../hooks/useUsuario';
import PageLayout from '../layout/PageLayout';
import { getEffectivePlan } from '../utils/planUtils';

const rolesDisponibles = ['Admin', 'Supervisor', 'OperadorPreVenta', 'OperadorPostVenta', 'OperadorReclamos', 'SoloLectura'];

const Example = () => {
    const { usuario } = useUsuario();
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [permisosModalOpen, setPermisosModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [tableData, setTableData] = useState([]);
    const [validationErrors, setValidationErrors] = useState({});
    const [rolesConPermisos, setRolesConPermisos] = useState({});
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        const obtenerAppUsers = async () => {
            try {
                const { data } = await clienteAxios.get(`/app-user/obtener-app-users/${usuario._id}`);
                setTableData(data);
            }
            catch (error) {
                console.error(error);
            }
        }
        obtenerAppUsers();
    }, []);

    useEffect(() => {
        const obtenerRolesDisponibles = async () => {
            try {
                const token = localStorage.getItem('token');
                const { data } = await clienteAxios.get('/app-user/roles-disponibles', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setRolesConPermisos(data || {});
            } catch (error) {
                console.error('Error al cargar roles disponibles:', error);
                setRolesConPermisos({});
            }
        };
        obtenerRolesDisponibles();
    }, []);

    const rolesFiltrados = Object.keys(rolesConPermisos).length > 0
        ? Object.keys(rolesConPermisos)
        : rolesDisponibles;

    useEffect(() => {
        const obtenerAppUsers = async () => {
            try {
                const { data } = await clienteAxios.get(`/app-user/obtener-app-users/${usuario._id}`);
                setTableData(data);
            }
            catch (error) {
                console.error(error);
            }
        }
        obtenerAppUsers();
    }, []);

    const handleCreateNewRow = async (values) => {
        values.userAdmin = usuario._id.toString();
        try {
            const response = await clienteAxios.post('/app-user/', values);
            if (response.status === 200) {
                setTableData([...tableData, response.data.appUserGuardado]);
            }
        }
        catch (error) {
            if (error.response && error.response.status === 400) {
                alert(error.response.data.message);
            } else if (error.response && error.response.status === 500) {
                alert(error.response.data.message);
            } else {
                console.error(`Respuesta inesperada: ${error.response ? error.response.status : 'No response'}`);
                alert(`Respuesta inesperada: ${error.response ? error.response.status : 'No response'}`);
            }
        }
    };

    const handleSaveRowEdits = async ({ exitEditingMode, row, values }) => {
        if (!Object.keys(validationErrors).length) {
            tableData[row.index] = values;
            try {
                await clienteAxios.put(`/app-user/actualizar/${values._id}`, values);
                setTableData([...tableData]);
                exitEditingMode();
            }
            catch (error) {
                console.error(error);
            }
        }
    };

    const handleCancelRowEdits = () => {
        setValidationErrors({});
    };

    const handleCambiarPassword = async (userId, newPassword) => {
        try {
            await clienteAxios.put(`/app-user/cambiar-password/${userId}`, { password: newPassword });
        } catch (error) {
            alert(error.response?.data?.message || 'Error al cambiar la contraseña');
        }
    };

    const handleGuardarPermisos = async () => {
        if (!selectedUser) return;
        try {
            const { data } = await clienteAxios.put(`/app-user/permisos/${selectedUser._id}`, {
                rol: selectedUser.rol,
                permisos: selectedUser.permisos || []
            });
            setTableData(prev => prev.map(u => u._id === data._id ? { ...u, rol: data.rol, permisos: data.permisos } : u));
            setPermisosModalOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || 'Error al guardar permisos');
        }
    };

    const handleDeleteRow = useCallback(
        async (row) => {
            if (
                !confirm(`Está seguro que quiere eliminar a ${row.getValue('nombre')}?`)
            ) {
                return;
            }
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
                await clienteAxios.delete(`/app-user/eliminar/${row.getValue('_id')}`, config);
                setTableData(tableData.filter(usuario => usuario._id !== row.getValue('_id')));
            }
            catch (error) {
                console.error(error);
            }

        },
        [tableData],
    );

    const getCommonEditTextFieldProps = useCallback(
        (cell) => {
            return {
                error: !!validationErrors[cell.id],
                helperText: validationErrors[cell.id],
                onBlur: (event) => {
                    const isValid =
                        cell.column.id === 'email'
                            ? validateEmail(event.target.value)
                            : cell.column.id === 'age'
                                ? validateAge(+event.target.value)
                                : validateRequired(event.target.value);
                    if (!isValid) {
                        setValidationErrors({
                            ...validationErrors,
                            [cell.id]: `${cell.column.columnDef.header} is required`,
                        });
                    } else {
                        delete validationErrors[cell.id];
                        setValidationErrors({
                            ...validationErrors,
                        });
                    }
                },
            };
        },
        [validationErrors],
    );

    const columns = useMemo(
        () => [
            {
                accessorKey: '_id',
                header: 'Id',
                enableColumnOrdering: false,
                enableEditing: false,
                enableSorting: false,
                size: 50,
                muiTableBodyCellEditTextFieldProps: {}, // Modificado aquí
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'nombre',
                header: 'Nombre',
                size: 100,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'apellido',
                header: 'Apellido',
                size: 100,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                }),
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'email',
                header: 'Email',
                size: 100,
                muiTableBodyCellEditTextFieldProps: ({ cell }) => ({
                    ...getCommonEditTextFieldProps(cell),
                    type: 'email',
                }),
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'password',
                header: 'Password',
                size: 100,
                enableEditing: false,
                Edit: () => null,
                Cell: () => null,
            },
            {
                accessorKey: 'rol',
                header: 'Rol',
                size: 40,
                muiTableBodyCellEditTextFieldProps: {
                    select: true,
                    children: rolesFiltrados.map((r) => (
                        <MenuItem key={r} value={r}>
                            {r}
                        </MenuItem>
                    )),
                },
                Cell: ({ cell }) =>
                    <Typography variant={isMobile ? 'caption' : 'body1'}>
                        {cell.getValue()}
                    </Typography>
            },
            {
                accessorKey: 'permisos',
                header: 'Permisos',
                size: 180,
                enableEditing: false,
                Cell: ({ cell }) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.3, maxWidth: 180 }}>
                        {(cell.getValue() || []).length === 0 ? (
                            <Typography variant="caption" color="text.secondary">Sin restricciones</Typography>
                        ) : (
                            (cell.getValue() || []).slice(0, 4).map(p => (
                                <Chip key={p} label={p.split(':')[0]} size="small" variant="outlined"
                                    sx={{ height: 18, fontSize: '0.6rem' }} />
                            ))
                        )}
                        {(cell.getValue() || []).length > 4 && (
                            <Chip label={`+${cell.getValue().length - 4}`} size="small"
                                sx={{ height: 18, fontSize: '0.6rem', bgcolor: 'grey.300' }} />
                        )}
                    </Box>
                ),
            },
        ],
        [getCommonEditTextFieldProps, rolesFiltrados, isMobile],
    );

    return (
        <PageLayout>
                <MaterialReactTable
                    displayColumnDefOptions={{
                        'mrt-row-actions': {
                            muiTableHeadCellProps: {
                                align: 'center',
                            },
                            size: 120,
                        },
                    }}
                    columns={columns}
                    data={tableData}
                    localization={{
                        ...MRT_Localization_ES,
                        noRecordsToDisplay: 'Cargando datos, por favor espere',
                    }}
                    muiTablePaperProps={{
                        elevation: 0,
                        sx: {
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            overflow: 'hidden',
                        },
                    }}
                    initialState={{ density: 'comfortable', columnVisibility: { 'password': false, '_id': false } }}
                    positionActionsColumn="last"
                    editingMode="modal"
                    enableColumnOrdering
                    enableEditing
                    onEditingRowSave={handleSaveRowEdits}
                    onEditingRowCancel={handleCancelRowEdits}
                    renderRowActions={({ row, table }) => (
                        <Box sx={{ display: 'flex', gap: '0.5rem' }}>
                            <Tooltip arrow placement="top" title="Permisos">
                                <IconButton onClick={() => { setSelectedUser(row.original); setPermisosModalOpen(true); }}>
                                    <Security fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip arrow placement="left" title="Edit">
                                <IconButton onClick={() => table.setEditingRow(row)}>
                                    <Edit />
                                </IconButton>
                            </Tooltip>
                            <Tooltip arrow placement="top" title="Cambiar contraseña">
                                <IconButton onClick={() => { setSelectedUserId(row.original._id); setPasswordModalOpen(true); }}>
                                    <Lock fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip arrow placement="right" title="Delete">
                                <IconButton color="error" onClick={() => handleDeleteRow(row)}>
                                    <Delete />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    )}
                    renderTopToolbarCustomActions={() => (
                        <Button
                            color="primary"
                            onClick={() => setCreateModalOpen(true)}
                            variant="contained"
                        >
                            Nuevo Usuario
                        </Button>
                    )}
                />
                <CreateNewAccountModal
                    columns={columns}
                    open={createModalOpen}
                    onClose={() => setCreateModalOpen(false)}
                    onSubmit={handleCreateNewRow}
                    rolesConPermisos={rolesConPermisos}
                />
                <CambiarPasswordModal
                    open={passwordModalOpen}
                    onClose={() => { setPasswordModalOpen(false); setSelectedUserId(null); }}
                    onSubmit={(pwd) => handleCambiarPassword(selectedUserId, pwd)}
                />
                <PermisosModal
                    open={permisosModalOpen}
                    usuario={selectedUser}
                    onClose={() => setPermisosModalOpen(false)}
                    onSave={handleGuardarPermisos}
                    onChange={(updated) => setSelectedUser(updated)}
                    rolesConPermisos={rolesConPermisos}
                />
        </PageLayout>
    );
};

const CreateNewAccountModal = ({ open, columns, onClose, onSubmit, rolesConPermisos }) => {
    const [values, setValues] = useState(() =>
        columns
            .filter(column => column.accessorKey && !['_id', 'permisos'].includes(column.accessorKey))
            .reduce((acc, column) => {
                acc[column.accessorKey] = column.accessorKey === 'rol' ? 'OperadorPreVenta' : '';
                return acc;
            }, {}),
    );

    const rolesPermitidos = Object.keys(rolesConPermisos).length > 0
        ? Object.keys(rolesConPermisos)
        : rolesDisponibles;

    const handleSubmit = () => {
        const rolSeleccionado = values.rol || 'OperadorPreVenta';
        const defaults = rolesConPermisos[rolSeleccionado] || [];
        onSubmit({ ...values, permisos: defaults });
        onClose();
    };

    return (
        <Dialog open={open}>
            <DialogTitle textAlign="center">Crear Nuevo Usuario</DialogTitle>
            <DialogContent>
                <form onSubmit={(e) => e.preventDefault()}>
                    <Stack
                        sx={{
                            width: '100%',
                            minWidth: { xs: '300px', sm: '360px', md: '400px' },
                            gap: '1.5rem',
                        }}
                    >
                        {columns
                            .filter(column => column.accessorKey && !['_id', 'permisos'].includes(column.accessorKey))
                            .map((column) => {
                                if (column.accessorKey === 'rol') {
                                    return (
                                        <TextField
                                            key={column.accessorKey}
                                            label={column.header}
                                            select
                                            value={values[column.accessorKey] || 'OperadorPreVenta'}
                                            onChange={(e) =>
                                                setValues({
                                                    ...values,
                                                    [column.accessorKey]: e.target.value,
                                                })
                                            }
                                        >
                                            {rolesPermitidos.map((r) => (
                                                <MenuItem key={r} value={r}>{r}</MenuItem>
                                            ))}
                                        </TextField>
                                    );
                                }
                                return (
                                    <TextField
                                        key={column.accessorKey}
                                        label={column.header}
                                        value={values[column.accessorKey]}
                                        onChange={(e) =>
                                            setValues({
                                                ...values,
                                                [column.accessorKey]: e.target.value,
                                            })
                                        }
                                        {...column.muiTableBodyCellEditTextFieldProps}
                                    />
                                );
                            }
                            )}
                    </Stack>
                </form>
            </DialogContent>
            <DialogActions sx={{ p: '1.25rem' }}>
                <Button onClick={onClose}>Cancelar</Button>
                <Button color="primary" onClick={handleSubmit} variant="contained">
                    Crear Nuevo Usuario
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const validateRequired = (value) => !!value.length;
const validateEmail = (email) =>
    !!email.length &&
    email
        .toLowerCase()
        .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
        );
const CambiarPasswordModal = ({ open, onClose, onSubmit }) => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const handleClose = () => {
        setPassword('');
        setConfirmPassword('');
        setError('');
        onClose();
    };

    const handleSubmit = async () => {
        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            return;
        }
        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }
        await onSubmit(password);
        handleClose();
    };

    return (
        <Dialog open={open} onClose={handleClose}>
            <DialogTitle textAlign="center">Cambiar contraseña</DialogTitle>
            <DialogContent>
                <Stack sx={{ width: '100%', minWidth: { xs: '300px', sm: '360px' }, gap: '1.5rem', mt: 1 }}>
                    <TextField
                        label="Nueva contraseña"
                        type="password"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    />
                    <TextField
                        label="Confirmar contraseña"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                        error={!!error}
                        helperText={error}
                    />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ p: '1.25rem' }}>
                <Button onClick={handleClose}>Cancelar</Button>
                <Button color="primary" onClick={handleSubmit} variant="contained">
                    Guardar contraseña
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const validateAge = (age) => age >= 18 && age <= 50;

const PERMISOS_DISPONIBLES = [
    { id: 'preventa:ver', label: 'Pre-venta: Ver' },
    { id: 'preventa:responder', label: 'Pre-venta: Responder' },
    { id: 'postventa:ver', label: 'Post-venta: Ver' },
    { id: 'postventa:responder', label: 'Post-venta: Responder' },
    { id: 'reclamos:ver', label: 'Reclamos: Ver' },
    { id: 'reclamos:gestionar', label: 'Reclamos: Gestionar' },
    { id: 'devoluciones:ver', label: 'Devoluciones: Ver' },
    { id: 'devoluciones:gestionar', label: 'Devoluciones: Gestionar' },
    { id: 'documentos:ver', label: 'Documentos: Ver' },
    { id: 'documentos:gestionar', label: 'Documentos: Gestionar' },
    { id: 'configuracion:ver', label: 'Configuración: Ver' },
    { id: 'configuracion:editar', label: 'Configuración: Editar' },
    { id: 'metricas:ver', label: 'Métricas: Ver' },
    { id: 'usuarios:gestionar', label: 'Usuarios: Gestionar' },
    { id: 'ventas:ver', label: 'Ventas: Ver' },
];

const PermisosModal = ({ open, usuario, onClose, onSave, onChange, rolesConPermisos }) => {
    if (!usuario) return null;
    const permisos = usuario.permisos || [];

    const rolesPermitidos = Object.keys(rolesConPermisos).length > 0
        ? Object.keys(rolesConPermisos)
        : rolesDisponibles;

    const handleRolChange = (nuevoRol) => {
        const defaults = rolesConPermisos[nuevoRol] || [];
        onChange({ ...usuario, rol: nuevoRol, permisos: defaults });
    };

    const togglePermiso = (permisoId) => {
        const nuevos = permisos.includes(permisoId)
            ? permisos.filter(p => p !== permisoId)
            : [...permisos, permisoId];
        onChange({ ...usuario, permisos: nuevos });
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                Permisos de {usuario.nombre} {usuario.apellido}
                <Typography variant="body2" color="text.secondary">
                    Rol actual: {usuario.rol}
                </Typography>
            </DialogTitle>
            <DialogContent dividers>
                <TextField
                    select
                    fullWidth
                    size="small"
                    label="Rol"
                    value={usuario.rol || ''}
                    onChange={(e) => handleRolChange(e.target.value)}
                    sx={{ mb: 2 }}
                >
                    {rolesPermitidos.map(r => (
                        <MenuItem key={r} value={r}>{r}</MenuItem>
                    ))}
                </TextField>
                <FormLabel component="legend" sx={{ mb: 1 }}>Permisos específicos</FormLabel>
                <FormGroup>
                    {PERMISOS_DISPONIBLES.map(p => (
                        <FormControlLabel
                            key={p.id}
                            control={
                                <Checkbox
                                    size="small"
                                    checked={permisos.includes(p.id)}
                                    onChange={() => togglePermiso(p.id)}
                                />
                            }
                            label={<Typography variant="body2">{p.label}</Typography>}
                        />
                    ))}
                </FormGroup>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button variant="contained" onClick={onSave}>Guardar</Button>
            </DialogActions>
        </Dialog>
    );
};

export default Example;