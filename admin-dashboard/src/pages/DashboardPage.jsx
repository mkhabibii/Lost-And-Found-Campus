import { useQuery } from '@tanstack/react-query';
import {
    Grid,
    Paper,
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
    TrendingUp,
} from '@mui/icons-material';
import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { dashboardAPI } from '../services/apiServices';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

function StatCard({ title, value, icon, color, subtitle }) {
    return (
        <Card elevation={2}>
            <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Typography color="text.secondary" variant="body2" gutterBottom>
                            {title}
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                            {value}
                        </Typography>
                        {subtitle && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Box
                        sx={{
                            width: 60,
                            height: 60,
                            borderRadius: 2,
                            backgroundColor: `${color}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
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
                <CircularProgress />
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

    // Prepare data for charts
    const postsByCategory = stats?.posts?.byCategory?.map((item) => ({
        name: item._id,
        value: item.count,
    })) || [];

    const reportsByCategory = stats?.reports?.byCategory?.map((item) => ({
        name: item._id,
        value: item.count,
    })) || [];

    const statusData = [
        { name: 'Pending', value: stats?.reports?.pending || 0 },
        { name: 'Reviewed', value: stats?.reports?.reviewed || 0 },
        { name: 'Resolved', value: stats?.reports?.resolved || 0 },
        { name: 'Rejected', value: stats?.reports?.rejected || 0 },
    ];

    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Welcome to Lost & Found Campus Admin Dashboard
            </Typography>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Users"
                        value={stats?.users?.total || 0}
                        subtitle={`${stats?.users?.active || 0} active`}
                        icon={<People sx={{ fontSize: 32, color: '#0088FE' }} />}
                        color="#0088FE"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Posts"
                        value={stats?.posts?.total || 0}
                        subtitle={`${stats?.posts?.recent || 0} this month`}
                        icon={<Article sx={{ fontSize: 32, color: '#00C49F' }} />}
                        color="#00C49F"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Pending Reports"
                        value={stats?.reports?.pending || 0}
                        subtitle={`${stats?.reports?.total || 0} total reports`}
                        icon={<Flag sx={{ fontSize: 32, color: '#FFBB28' }} />}
                        color="#FFBB28"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Claims"
                        value={stats?.claims?.total || 0}
                        subtitle={`${stats?.claims?.approved || 0} approved`}
                        icon={<CheckCircle sx={{ fontSize: 32, color: '#FF8042' }} />}
                        color="#FF8042"
                    />
                </Grid>
            </Grid>

            {/* Charts */}
            <Grid container spacing={3}>
                {/* Posts by Category */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={2} sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Posts by Category
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={postsByCategory}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {postsByCategory.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Reports Status */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={2} sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Reports Status
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={statusData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="value" fill="#8884d8" />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Reports by Category */}
                <Grid item xs={12}>
                    <Paper elevation={2} sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Reports by Category
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={reportsByCategory}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Quick Stats */}
                <Grid item xs={12}>
                    <Paper elevation={2} sx={{ p: 3 }}>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Quick Statistics
                        </Typography>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} sm={6} md={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="primary">
                                        {stats?.posts?.lost || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Lost Items
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="success.main">
                                        {stats?.posts?.found || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Found Items
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="info.main">
                                        {stats?.posts?.completed || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Completed
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Box textAlign="center">
                                    <Typography variant="h5" fontWeight="bold" color="warning.main">
                                        {stats?.users?.banned || 0}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Banned Users
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}
