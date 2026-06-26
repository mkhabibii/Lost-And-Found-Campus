import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Box,
    Paper,
    Typography,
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
    TextField,
    Grid,
    Card,
    CardMedia,
    CardContent,
    Divider,
} from '@mui/material';
import {
    Visibility,
    CheckCircle,
    Cancel,
    Delete,
    Refresh,
} from '@mui/icons-material';
import { reportsAPI } from '../services/apiServices';
import { format } from 'date-fns';

const API_BASE_URL = 'http://localhost:3000';

export default function ReportsPage() {
    const queryClient = useQueryClient();

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [statusFilter, setStatusFilter] = useState('All');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [actionDialogOpen, setActionDialogOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState(null);
    const [actionType, setActionType] = useState('');
    const [adminNote, setAdminNote] = useState('');
    const [deletePost, setDeletePost] = useState(false);

    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Fetch reports
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['reports', page + 1, rowsPerPage, statusFilter, categoryFilter],
        queryFn: () => reportsAPI.getAll({
            page: page + 1,
            limit: rowsPerPage,
            status: statusFilter,
            category: categoryFilter,
        }),
    });

    // Update report status mutation
    const updateReportMutation = useMutation({
        mutationFn: ({ id, data }) => reportsAPI.updateStatus(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['reports']);
            setSnackbar({ open: true, message: 'Laporan berhasil diperbarui', severity: 'success' });
            setActionDialogOpen(false);
            setAdminNote('');
            setDeletePost(false);
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Gagal memperbarui laporan',
                severity: 'error'
            });
        },
    });

    const handleViewDetail = (report) => {
        setSelectedReport(report);
        setDetailDialogOpen(true);
    };

    const handleOpenAction = (report, type) => {
        setSelectedReport(report);
        setActionType(type);
        setActionDialogOpen(true);
    };

    const handleConfirmAction = () => {
        if (selectedReport) {
            const data = {
                status: actionType === 'resolve' ? 'Resolved' : 'Rejected',
                adminNote,
            };

            if (actionType === 'resolve' && deletePost) {
                data.action = 'delete_post';
            }

            updateReportMutation.mutate({
                id: selectedReport._id,
                data,
            });
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'warning';
            case 'Reviewed': return 'info';
            case 'Resolved': return 'success';
            case 'Rejected': return 'error';
            default: return 'default';
        }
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
                    Manajemen Laporan
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Tinjau dan kelola laporan pengguna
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
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={statusFilter}
                            label="Status"
                            onChange={(e) => setStatusFilter(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="All">Semua</MenuItem>
                            <MenuItem value="Pending">Pending</MenuItem>
                            <MenuItem value="Reviewed">Reviewed</MenuItem>
                            <MenuItem value="Resolved">Resolved</MenuItem>
                            <MenuItem value="Rejected">Rejected</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 200 }}>
                        <InputLabel>Category</InputLabel>
                        <Select
                            value={categoryFilter}
                            label="Category"
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="All">All</MenuItem>
                            <MenuItem value="Spam">Spam</MenuItem>
                            <MenuItem value="Konten Tidak Pantas">Konten Tidak Pantas</MenuItem>
                            <MenuItem value="Informasi Palsu">Informasi Palsu</MenuItem>
                            <MenuItem value="Penipuan">Penipuan</MenuItem>
                            <MenuItem value="Lainnya">Lainnya</MenuItem>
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
                                <TableCell sx={{ fontWeight: 600 }}>Item Dilaporkan</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Kategori</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Pelapor</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : error ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        <Alert severity="error">Gagal memuat laporan: {error.message}</Alert>
                                    </TableCell>
                                </TableRow>
                            ) : data?.reports?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        <Typography color="text.secondary">Tidak ada laporan ditemukan</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data?.reports?.map((report) => (
                                    <TableRow key={report._id} hover>
                                        <TableCell>
                                            {report.reportedItemId?.title || 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={report.category}
                                                size="small"
                                                sx={{ borderRadius: 2, fontWeight: 500 }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {report.reporterId?.name || 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={report.status}
                                                size="small"
                                                sx={{ borderRadius: 2, fontWeight: 500 }}
                                                color={getStatusColor(report.status)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {format(new Date(report.createdAt), 'MMM dd, yyyy')}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box display="flex" gap={1} justifyContent="center">
                                                <IconButton
                                                    size="small"
                                                    color="info"
                                                    onClick={() => handleViewDetail(report)}
                                                    title="Lihat Detail"
                                                >
                                                    <Visibility />
                                                </IconButton>
                                                {report.status === 'Pending' && (
                                                    <>
                                                        <IconButton
                                                            size="small"
                                                            color="success"
                                                            onClick={() => handleOpenAction(report, 'resolve')}
                                                            title="Selesaikan"
                                                        >
                                                            <CheckCircle />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleOpenAction(report, 'reject')}
                                                            title="Tolak"
                                                        >
                                                            <Cancel />
                                                        </IconButton>
                                                    </>
                                                )}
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

            {/* Detail Dialog */}
            <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Detail Laporan</DialogTitle>
                <DialogContent>
                    {selectedReport && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" color="text.secondary">Item Dilaporkan</Typography>
                                <Card sx={{ mt: 1 }}>
                                    {selectedReport.reportedItemId?.imagePath && (
                                        <CardMedia
                                            component="img"
                                            height="200"
                                            image={`${API_BASE_URL}/${selectedReport.reportedItemId.imagePath}`}
                                            alt={selectedReport.reportedItemId.title}
                                        />
                                    )}
                                    <CardContent>
                                        <Typography variant="h6">{selectedReport.reportedItemId?.title}</Typography>
                                        <Chip label={selectedReport.reportedItemId?.category} size="small" sx={{ mt: 1 }} />
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Typography variant="subtitle2" color="text.secondary">Informasi Laporan</Typography>
                                <Box sx={{ mt: 1 }}>
                                    <Typography variant="body2"><strong>Kategori:</strong> {selectedReport.category}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Status:</strong> <Chip label={selectedReport.status} size="small" color={getStatusColor(selectedReport.status)} /></Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Pelapor:</strong> {selectedReport.reporterId?.name}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Tanggal:</strong> {format(new Date(selectedReport.createdAt), 'MMM dd, yyyy HH:mm')}</Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Divider sx={{ my: 2 }} />
                                <Typography variant="subtitle2" color="text.secondary">Deskripsi</Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>{selectedReport.description}</Typography>
                            </Grid>
                            {selectedReport.adminNote && (
                                <Grid item xs={12}>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="subtitle2" color="text.secondary">Catatan Admin</Typography>
                                    <Alert severity="info" sx={{ mt: 1 }}>{selectedReport.adminNote}</Alert>
                                </Grid>
                            )}
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDetailDialogOpen(false)}>Tutup</Button>
                </DialogActions>
            </Dialog>

            {/* Action Dialog */}
            <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {actionType === 'resolve' ? 'Selesaikan Laporan' : 'Tolak Laporan'}
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        Laporan: <strong>{selectedReport?.reportedItemId?.title}</strong>
                    </Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Catatan Admin"
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        placeholder="Masukkan catatan Anda..."
                        sx={{ mt: 2 }}
                    />
                    {actionType === 'resolve' && (
                        <Box sx={{ mt: 2 }}>
                            <FormControl fullWidth>
                                <InputLabel>Tindakan</InputLabel>
                                <Select
                                    value={deletePost ? 'delete' : 'keep'}
                                    label="Tindakan"
                                    onChange={(e) => setDeletePost(e.target.value === 'delete')}
                                >
                                    <MenuItem value="keep">Pertahankan Postingan</MenuItem>
                                    <MenuItem value="delete">Hapus Postingan</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setActionDialogOpen(false)}>Batal</Button>
                    <Button
                        onClick={handleConfirmAction}
                        variant="contained"
                        color={actionType === 'resolve' ? 'success' : 'error'}
                        disabled={!adminNote.trim() || updateReportMutation.isPending}
                    >
                        {updateReportMutation.isPending ? <CircularProgress size={24} /> : 'Konfirmasi'}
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
