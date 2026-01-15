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
            setSnackbar({ open: true, message: 'Post deleted successfully', severity: 'success' });
            setDeleteDialogOpen(false);
            setDeleteReason('');
        },
        onError: (error) => {
            setSnackbar({
                open: true,
                message: error.response?.data?.msg || 'Failed to delete post',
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
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                Post Management
            </Typography>

            {/* Filters */}
            <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
                <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                    <TextField
                        placeholder="Search by title or location..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        size="small"
                        sx={{ minWidth: 300 }}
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
                        >
                            <MenuItem value="All">All</MenuItem>
                            <MenuItem value="Hilang">Hilang</MenuItem>
                            <MenuItem value="Ditemukan">Ditemukan</MenuItem>
                            <MenuItem value="Selesai">Selesai</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel>Category</InputLabel>
                        <Select
                            value={categoryFilter}
                            label="Category"
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            <MenuItem value="All">All</MenuItem>
                            <MenuItem value="ID/KTM">ID/KTM</MenuItem>
                            <MenuItem value="Elektronik">Elektronik</MenuItem>
                            <MenuItem value="Kunci">Kunci</MenuItem>
                            <MenuItem value="Tas/Buku">Tas/Buku</MenuItem>
                            <MenuItem value="Dompet/Perhiasan">Dompet/Perhiasan</MenuItem>
                            <MenuItem value="Sepatu">Sepatu</MenuItem>
                            <MenuItem value="Lainnya">Lainnya</MenuItem>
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
                                <TableCell><strong>Title</strong></TableCell>
                                <TableCell><strong>Category</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                                <TableCell><strong>Location</strong></TableCell>
                                <TableCell><strong>Posted By</strong></TableCell>
                                <TableCell><strong>Reports</strong></TableCell>
                                <TableCell><strong>Date</strong></TableCell>
                                <TableCell align="center"><strong>Actions</strong></TableCell>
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
                                        <Alert severity="error">Error loading posts: {error.message}</Alert>
                                    </TableCell>
                                </TableRow>
                            ) : data?.posts?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Typography color="text.secondary">No posts found</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data?.posts?.map((post) => (
                                    <TableRow key={post._id} hover>
                                        <TableCell>{post.title}</TableCell>
                                        <TableCell>
                                            <Chip label={post.category} size="small" />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={post.status}
                                                size="small"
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
                                                    title="View Details"
                                                >
                                                    <Visibility />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleOpenDelete(post)}
                                                    title="Delete Post"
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
                <DialogTitle>Post Details</DialogTitle>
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
                                    <Typography variant="body2"><strong>Category:</strong> {selectedPost.category}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Status:</strong> <Chip label={selectedPost.status} size="small" color={getStatusColor(selectedPost.status)} /></Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Location:</strong> {selectedPost.location}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Posted By:</strong> {selectedPost.userId?.name}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Email:</strong> {selectedPost.userId?.email}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>WhatsApp:</strong> {selectedPost.userId?.whatsapp}</Typography>
                                    <Typography variant="body2" sx={{ mt: 1 }}><strong>Date:</strong> {format(new Date(selectedPost.createdAt), 'MMM dd, yyyy HH:mm')}</Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>Description</Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>{selectedPost.description}</Typography>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDetailDialogOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Delete Post</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        You are about to delete post: <strong>{selectedPost?.title}</strong>
                    </Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Reason for Deletion"
                        value={deleteReason}
                        onChange={(e) => setDeleteReason(e.target.value)}
                        placeholder="Enter reason for deleting this post..."
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleConfirmDelete}
                        variant="contained"
                        color="error"
                        disabled={!deleteReason.trim() || deletePostMutation.isPending}
                    >
                        {deletePostMutation.isPending ? <CircularProgress size={24} /> : 'Delete Post'}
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
