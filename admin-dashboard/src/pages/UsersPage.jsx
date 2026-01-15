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
            setSnackbar({ open: true, message: 'User updated successfully', severity: 'success' });
            setBanDialogOpen(false);
            setBanReason('');
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Failed to update user',
                severity: 'error'
            });
        },
    });

    // Delete user mutation
    const deleteUserMutation = useMutation({
        mutationFn: (id) => usersAPI.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries(['users']);
            setSnackbar({ open: true, message: 'User deleted successfully', severity: 'success' });
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Failed to delete user',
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
        if (window.confirm(`Are you sure you want to delete user "${user.name}"?`)) {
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
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                User Management
            </Typography>

            {/* Filters */}
            <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
                <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                    <TextField
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        size="small"
                        sx={{ minWidth: 300 }}
                        InputProps={{
                            startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                        }}
                    />
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Role</InputLabel>
                        <Select
                            value={roleFilter}
                            label="Role"
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <MenuItem value="All">All</MenuItem>
                            <MenuItem value="user">User</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={statusFilter}
                            label="Status"
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <MenuItem value="All">All</MenuItem>
                            <MenuItem value="active">Active</MenuItem>
                            <MenuItem value="banned">Banned</MenuItem>
                            <MenuItem value="suspended">Suspended</MenuItem>
                        </Select>
                    </FormControl>
                    <IconButton onClick={() => refetch()} color="primary">
                        <Refresh />
                    </IconButton>
                </Box>
            </Paper>

            {/* Table */}
            <Paper elevation={2}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: 'grey.100' }}>
                                <TableCell><strong>Name</strong></TableCell>
                                <TableCell><strong>Email</strong></TableCell>
                                <TableCell><strong>WhatsApp</strong></TableCell>
                                <TableCell><strong>Role</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                                <TableCell><strong>Joined</strong></TableCell>
                                <TableCell align="center"><strong>Actions</strong></TableCell>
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
                                        <Alert severity="error">Error loading users: {error.message}</Alert>
                                    </TableCell>
                                </TableRow>
                            ) : data?.users?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography color="text.secondary">No users found</Typography>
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
                                                color={user.role === 'admin' ? 'primary' : 'default'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={user.status}
                                                size="small"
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
                                                        title="Ban User"
                                                    >
                                                        <Block />
                                                    </IconButton>
                                                ) : (
                                                    <IconButton
                                                        size="small"
                                                        color="success"
                                                        onClick={() => handleUnbanUser(user)}
                                                        title="Unban User"
                                                    >
                                                        <CheckCircle />
                                                    </IconButton>
                                                )}
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDeleteUser(user)}
                                                    title="Delete User"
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
                <DialogTitle>Ban User</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        You are about to ban user: <strong>{selectedUser?.name}</strong>
                    </Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Ban Reason"
                        value={banReason}
                        onChange={(e) => setBanReason(e.target.value)}
                        placeholder="Enter reason for banning this user..."
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setBanDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleConfirmBan}
                        variant="contained"
                        color="error"
                        disabled={!banReason.trim() || updateUserMutation.isPending}
                    >
                        {updateUserMutation.isPending ? <CircularProgress size={24} /> : 'Ban User'}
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
