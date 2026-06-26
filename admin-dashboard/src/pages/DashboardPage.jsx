import { useQuery } from '@tanstack/react-query';
import {
    Grid,
    Typography,
    Box,
    Card,
    CardContent,
    CircularProgress,
} from '@mui/material';
import {
    People,
    Article,
    Flag,
    CheckCircle,
} from '@mui/icons-material';
import { dashboardAPI } from '../services/apiServices';

function StatCard({ title, value, icon, gradient, subtitle }) {
    return (
        <Card
            elevation={0}
            sx={{
                height: '100%',
                borderRadius: 3,
                background: gradient,
                color: 'white',
                transition: 'all 0.3s',
                '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                },
            }}
        >
            <CardContent sx={{ p: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box flex={1}>
                        <Typography
                            variant="body2"
                            sx={{
                                opacity: 0.9,
                                fontWeight: 500,
                                mb: 1,
                            }}
                        >
                            {title}
                        </Typography>
                        <Typography
                            variant="h3"
                            fontWeight="bold"
                            sx={{ mb: 1 }}
                        >
                            {value}
                        </Typography>
                        {subtitle && (
                            <Typography
                                variant="body2"
                                sx={{ opacity: 0.8 }}
                            >
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Box
                        sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            backgroundColor: 'rgba(255, 255, 255, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        {icon}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

export default function DashboardPage() {
    const { data: stats, isLoading, error } = useQuery({
        queryKey: ['dashboardStats'],
        queryFn: dashboardAPI.getStats,
    });

    if (isLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress size={48} />
            </Box>
        );
    }

    if (error) {
        return (
            <Box>
                <Typography color="error">Error loading dashboard: {error.message}</Typography>
            </Box>
        );
    }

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
                    Dasboard
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Selamat Datang di Dasbor Admin Lost & Found Kampus
                </Typography>
            </Box>

            {/* Main Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Total Pengguna"
                        value={stats?.users?.total || 0}
                        subtitle={`${stats?.users?.active || 0} pengguna aktif`}
                        icon={<People sx={{ fontSize: 36, color: 'white' }} />}
                        gradient="linear-gradient(135deg, #5B7C99 0%, #4A6B85 100%)"
                    />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Total Postingan"
                        value={stats?.posts?.total || 0}
                        subtitle={`${stats?.posts?.recent || 0} postingan bulan ini`}
                        icon={<Article sx={{ fontSize: 36, color: 'white' }} />}
                        gradient="linear-gradient(135deg, #6B8CAE 0%, #5A7B9D 100%)"
                    />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Laporan Pending"
                        value={stats?.reports?.pending || 0}
                        subtitle={`${stats?.reports?.total || 0} total laporan`}
                        icon={<Flag sx={{ fontSize: 36, color: 'white' }} />}
                        gradient="linear-gradient(135deg, #7A9BB8 0%, #6989A6 100%)"
                    />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Total Klaim"
                        value={stats?.claims?.total || 0}
                        subtitle={`${stats?.claims?.approved || 0} klaim disetujui`}
                        icon={<CheckCircle sx={{ fontSize: 36, color: 'white' }} />}
                        gradient="linear-gradient(135deg, #8AAAC2 0%, #7898B0 100%)"
                    />
                </Grid>
            </Grid>

            {/* Additional Stats Grid */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={3}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            p: 3,
                            textAlign: 'center',
                            transition: 'all 0.3s',
                            '&:hover': {
                                borderColor: 'primary.main',
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                            },
                        }}
                    >
                        <Typography variant="h4" fontWeight="bold" color="primary.main" sx={{ mb: 1 }}>
                            {stats?.posts?.lost || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                            Barang Hilang
                        </Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6} lg={3}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            p: 3,
                            textAlign: 'center',
                            transition: 'all 0.3s',
                            '&:hover': {
                                borderColor: 'success.main',
                                boxShadow: '0 4px 12px rgba(67, 233, 123, 0.15)',
                            },
                        }}
                    >
                        <Typography variant="h4" fontWeight="bold" color="success.main" sx={{ mb: 1 }}>
                            {stats?.posts?.found || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                            Barang Ditemukan
                        </Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6} lg={3}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            p: 3,
                            textAlign: 'center',
                            transition: 'all 0.3s',
                            '&:hover': {
                                borderColor: 'info.main',
                                boxShadow: '0 4px 12px rgba(79, 172, 254, 0.15)',
                            },
                        }}
                    >
                        <Typography variant="h4" fontWeight="bold" color="info.main" sx={{ mb: 1 }}>
                            {stats?.posts?.completed || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                            Selesai
                        </Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6} lg={3}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            p: 3,
                            textAlign: 'center',
                            transition: 'all 0.3s',
                            '&:hover': {
                                borderColor: 'warning.main',
                                boxShadow: '0 4px 12px rgba(245, 87, 108, 0.15)',
                            },
                        }}
                    >
                        <Typography variant="h4" fontWeight="bold" color="warning.main" sx={{ mb: 1 }}>
                            {stats?.users?.banned || 0}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight="500">
                            Pengguna Diblokir
                        </Typography>
                    </Card>
                </Grid>
            </Grid>

            {/* Report Status Summary */}
            <Grid container spacing={3} sx={{ mt: 1 }}>
                <Grid item xs={12}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            p: 3,
                        }}
                    >
                        <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
                            Ringkasan Status Laporan
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={6} sm={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="warning.main">
                                        {stats?.reports?.pending || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Pending
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={6} sm={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="info.main">
                                        {stats?.reports?.reviewed || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Ditinjau
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={6} sm={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="success.main">
                                        {stats?.reports?.resolved || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Diselesaikan
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={6} sm={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="error.main">
                                        {stats?.reports?.rejected || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Ditolak
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
