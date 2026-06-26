import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Box,
    Paper,
    Typography,
    TextField,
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
    Button,
    Card,
    CardMedia,
    CardContent,
    Grid,
} from '@mui/material';
import {
    Delete,
    Visibility,
    Search,
    Refresh,
} from '@mui/icons-material';
import { postsAPI } from '../services/apiServices';
import { format } from 'date-fns';

const API_BASE_URL = 'http://localhost:3000';

export default function PostsPage() {
    const queryClient = useQueryClient();

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [deleteReason, setDeleteReason] = useState('');

    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Fetch posts
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['posts', page + 1, rowsPerPage, search, statusFilter, categoryFilter],
        queryFn: () => postsAPI.getAll({
            page: page + 1,
            limit: rowsPerPage,
            search,
            status: statusFilter,
            category: categoryFilter,
        }),
    });

    // Delete post mutation
    const deletePostMutation = useMutation({
        mutationFn: ({ id, reason }) => postsAPI.delete(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries(['posts']);
            setSnackbar({ open: true, message: 'Postingan berhasil dihapus', severity: 'success' });
            setDeleteDialogOpen(false);
            setDeleteReason('');
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Gagal menghapus postingan',
                severity: 'error'
            });
        },
    });

    const handleViewDetail = (post) => {
        setSelectedPost(post);
        setDetailDialogOpen(true);
    };

    const handleOpenDelete = (post) => {
        setSelectedPost(post);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = () => {
        if (selectedPost) {
            deletePostMutation.mutate({
                id: selectedPost._id,
                reason: deleteReason,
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
            case 'Hilang': return 'error';
            case 'Ditemukan': return 'success';
            case 'Selesai': return 'info';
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
                    Manajemen Postingan
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Kelola dan pantau semua postingan barang hilang & ditemukan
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
                }}>
                <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                    <TextField
                        placeholder="Cari berdasarkan judul atau lokasi..."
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
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={statusFilter}
                            label="Status"
                            onChange={(e) => setStatusFilter(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="All">Semua</MenuItem>
                            <MenuItem value="Hilang">Hilang</MenuItem>
                            <MenuItem value="Ditemukan">Ditemukan</MenuItem>
                            <MenuItem value="Selesai">Selesai</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Kategori</InputLabel>
                        <Select
                            value={categoryFilter}
                            label="Kategori"
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            sx={{ borderRadius: 2 }}
                        >
                            <MenuItem value="All">Semua</MenuItem>
                            <MenuItem value="ID/KTM">ID/KTM</MenuItem>
                            <MenuItem value="Elektronik">Elektronik</MenuItem>
                            <MenuItem value="Kunci">Kunci</MenuItem>
                            <MenuItem value="Tas/Buku">Tas/Buku</MenuItem>
                            <MenuItem value="Dompet/Perhiasan">Dompet/Perhiasan</MenuItem>
                            <MenuItem value="Sepatu">Sepatu</MenuItem>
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
                                <TableCell sx={{ fontWeight: 600 }}>Judul</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Kategori</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Lokasi</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Diposting Oleh</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Laporan</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : error ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Alert severity="error">Gagal memuat postingan: {error.message}</Alert>
                                    </TableCell>
                                </TableRow>
                            ) : data?.posts?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Typography color="text.secondary">Tidak ada postingan ditemukan</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data?.posts?.map((post) => (
                                    <TableRow key={post._id} hover>
                                        <TableCell>{post.title}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={post.category}
                                                size="small"
                                                sx={{ borderRadius: 2, fontWeight: 500 }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={post.status}
                                                size="small"
                                                sx={{ borderRadius: 2, fontWeight: 500 }}
                                                color={getStatusColor(post.status)}
                                            />
                                        </TableCell>
                                        <TableCell>{post.location}</TableCell>
                                        <TableCell>{post.userId?.name || 'N/A'}</TableCell>
                                        <TableCell>
                                            {post.reportCount > 0 ? (
                                                <Chip label={post.reportCount} size="small" color="error" />
                                            ) : (
                                                '-'
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {format(new Date(post.createdAt), 'MMM dd, yyyy')}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box display="flex" gap={1} justifyContent="center">
                                                <IconButton
                                                    size="small"
                                                    color="info"
                                                    onClick={() => handleViewDetail(post)}
                                                    title="Lihat Detail"
                                                >
                                                    <Visibility />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleOpenDelete(post)}
                                                    title="Hapus Postingan"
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

            {/* Detail Dialog */}
            <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Detail Postingan</DialogTitle>
                <DialogContent>
                    {selectedPost && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                {selectedPost.imagePath && (
                                    <Card>
                                        <CardMedia
                                            component="img"
                                            height="300"
                                            image={`${API_BASE_URL}/${selectedPost.imagePath}`}
                                            alt={selectedPost.title}
                                        />
                                    </Card>
                                )}
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Typography variant="h6">{selectedPost.title}</Typography>
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="body2"><strong>Kategori:</strong> {selectedPost.category}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Status:</strong> <Chip label={selectedPost.status} size="small" color={getStatusColor(selectedPost.status)} /></Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Lokasi:</strong> {selectedPost.location}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Diposting Oleh:</strong> {selectedPost.userId?.name}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Email:</strong> {selectedPost.userId?.email}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>WhatsApp:</strong> {selectedPost.userId?.whatsapp}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Tanggal:</strong> {format(new Date(selectedPost.createdAt), 'MMM dd, yyyy HH:mm')}</Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Deskripsi</Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>{selectedPost.description}</Typography>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDetailDialogOpen(false)}>Tutup</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Hapus Postingan</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        Anda akan menghapus postingan: <strong>{selectedPost?.title}</strong>
                    </Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Alasan Penghapusan"
                        value={deleteReason}
                        onChange={(e) => setDeleteReason(e.target.value)}
                        placeholder="Masukkan alasan penghapusan postingan ini..."
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Batal</Button>
                    <Button
                        onClick={handleConfirmDelete}
                        variant="contained"
                        color="error"
                        disabled={!deleteReason.trim() || deletePostMutation.isPending}
                    >
                        {deletePostMutation.isPending ? <CircularProgress size={24} /> : 'Hapus Postingan'}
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
