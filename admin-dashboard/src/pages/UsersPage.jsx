import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Chip,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    CircularProgress,
    Alert,
    Snackbar,
} from '@mui/material';
import {
    Block,
    CheckCircle,
    Delete,
    Search,
    Refresh,
} from '@mui/icons-material';
import { usersAPI } from '../services/apiServices';
import { format } from 'date-fns';

export default function UsersPage() {
    const queryClient = useQueryClient();

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');

    const [banDialogOpen, setBanDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [banReason, setBanReason] = useState('');

    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Fetch users
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['users', page + 1, rowsPerPage, search, roleFilter, statusFilter],
        queryFn: () => usersAPI.getAll({
            page: page + 1,
            limit: rowsPerPage,
            search,
            role: roleFilter,
            status: statusFilter,
        }),
    });

    // Ban/Unban user mutation
    const updateUserMutation = useMutation({
        mutationFn: ({ id, data }) => usersAPI.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            setSnackbar({ open: true, message: 'Pengguna berhasil diperbarui', severity: 'success' });
            setBanDialogOpen(false);
            setBanReason('');
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Gagal memperbarui pengguna',
                severity: 'error'
            });
        },
    });

    // Delete user mutation
    const deleteUserMutation = useMutation({
        mutationFn: (id) => usersAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            setSnackbar({ open: true, message: 'Pengguna berhasil dihapus', severity: 'success' });
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Gagal menghapus pengguna',
                severity: 'error'
            });
        },
    });

    const handleBanUser = (user) => {
        setSelectedUser(user);
        setBanDialogOpen(true);
    };

    const handleConfirmBan = () => {
        if (selectedUser) {
            updateUserMutation.mutate({
                id: selectedUser._id,
                data: { status: 'banned', banReason },
            });
        }
    };

    const handleUnbanUser = (user) => {
        updateUserMutation.mutate({
            id: user._id,
            data: { status: 'active' },
        });
    };

    const handleDeleteUser = (user) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus pengguna "${user.name}"?`)) {
            deleteUserMutation.mutate(user._id);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 1,
                    }}
                >
                    Manajemen Pengguna
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Kelola dan pantau semua pengguna terdaftar
                </Typography>
            </Box>

            {/* Filters */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    width: '100%',
                    maxWidth: '100%',
                }}
            >
                <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                    <TextField
                        placeholder="Cari berdasarkan nama atau email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        size="small"
                        sx={{
                            minWidth: 300,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                            },
                        }}
                        InputProps={{
                            startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                        }}
                    />
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Peran</InputLabel>
                        <Select
                            value={roleFilter}
                            label="Peran"
                            onChange={(e) => setRoleFilter(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="All">Semua</MenuItem>
                            <MenuItem value="user">Pengguna</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={statusFilter}
                            label="Status"
                            onChange={(e) => setStatusFilter(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="All">Semua</MenuItem>
                            <MenuItem value="active">Aktif</MenuItem>
                            <MenuItem value="banned">Diblokir</MenuItem>
                            <MenuItem value="suspended">Ditangguhkan</MenuItem>
                        </Select>
                    </FormControl>
                    <IconButton
                        onClick={() => refetch()}
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            },
                        }}
                    >
                        <Refresh />
                    </IconButton>
                </Box>
            </Paper>

            {/* Table */}
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    width: '100%',
                    maxWidth: '100%',
                }}
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                                <TableCell sx={{ fontWeight: 600 }}>Nama</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>WhatsApp</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Peran</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Bergabung</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : error ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Alert severity="error">Gagal memuat pengguna: {error.message}</Alert>
                                    </TableCell>
                                </TableRow>
                            ) : data?.users?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography color="text.secondary">Tidak ada pengguna ditemukan</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data?.users?.map((user) => (
                                    <TableRow key={user._id} hover>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>{user.whatsapp || '-'}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={user.role}
                                                size="small"
                                                sx={{
                                                    borderRadius: 2,
                                                    fontWeight: 500,
                                                    ...(user.role === 'admin' && {
                                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                        color: 'white',
                                                    }),
                                                }}
                                                color={user.role === 'admin' ? undefined : 'default'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={user.status}
                                                size="small"
                                                sx={{ borderRadius: 2, fontWeight: 500 }}
                                                color={
                                                    user.status === 'active' ? 'success' :
                                                        user.status === 'banned' ? 'error' : 'warning'
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {format(new Date(user.createdAt), 'MMM dd, yyyy')}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box display="flex" gap={1} justifyContent="center">
                                                {user.status === 'active' ? (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleBanUser(user)}
                                                        title="Blokir Pengguna"
                                                    >
                                                        <Block />
                                                    </IconButton>
                                                ) : (
                                                    <IconButton
                                                        size="small"
                                                        color="success"
                                                        onClick={() => handleUnbanUser(user)}
                                                        title="Buka Blokir"
                                                    >
                                                        <CheckCircle />
                                                    </IconButton>
                                                )}
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDeleteUser(user)}
                                                    title="Hapus Pengguna"
                                                >
                                                    <Delete />
                                                </IconButton>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[10, 20, 50]}
                    component="div"
                    count={data?.pagination?.total || 0}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>

            {/* Ban Dialog */}
            <Dialog open={banDialogOpen} onClose={() => setBanDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Blokir Pengguna</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        Anda akan memblokir pengguna: <strong>{selectedUser?.name}</strong>
                    </Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Alasan Pemblokiran"
                        value={banReason}
                        onChange={(e) => setBanReason(e.target.value)}
                        placeholder="Masukkan alasan pemblokiran pengguna ini..."
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBanDialogOpen(false)}>Batal</Button>
                    <Button
                        onClick={handleConfirmBan}
                        variant="contained"
                        color="error"
                        disabled={!banReason.trim() || updateUserMutation.isPending}
                    >
                        {updateUserMutation.isPending ? <CircularProgress size={24} /> : 'Blokir Pengguna'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
