import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Paper,
    TextField,
    Button,
    Typography,
    Box,
    Alert,
    CircularProgress,
} from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { authAPI } from '../services/apiServices';
import useAuthStore from '../store/authStore';

export default function LoginPage() {
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        console.log('🔐 Attempting login with:', { email, password: '***' });

        try {
            const response = await authAPI.login(email, password);
            console.log('✅ Login response:', response);

            // Check if user is admin
            if (response.user.role !== 'admin') {
                console.log('❌ User is not admin:', response.user.role);
                setError('Akses ditolak. Hanya admin yang bisa login.');
                setLoading(false);
                return;
            }

            console.log('✅ Admin verified, saving token...');
            // Save token and user data
            login(response.token, response.user);

            console.log('✅ Redirecting to dashboard...');
            // Redirect to dashboard
            navigate('/dashboard');
        } catch (err) {
            console.error('❌ Login error:', err);
            console.error('❌ Error response:', err.response);
            const errorMsg = err.response?.data?.msg || err.message || 'Login gagal. Periksa email dan password Anda.';
            console.error('❌ Error message:', errorMsg);
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: '100vw',
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: 3,
                overflow: 'auto',
            }}
        >
            <Paper
                elevation={24}
                sx={{
                    padding: 5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    borderRadius: 4,
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    width: '100%',
                    maxWidth: 450,
                    margin: 'auto',
                }}
            >


                <Typography
                    component="h1"
                    variant="h4"
                    fontWeight="bold"
                    sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}
                >
                    Login Admin
                </Typography>

                <Typography variant="body1" color="text.secondary" sx={{ mt: 1, mb: 4 }}>
                    Dasbor Lost & Found Kampus
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ width: '100%', mb: 3, borderRadius: 2 }}>
                        {error}
                    </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label="Alamat Email"
                        name="email"
                        autoComplete="email"
                        autoFocus
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={loading}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                transition: 'all 0.3s',
                                '&:hover': {
                                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                                },
                                '&.Mui-focused': {
                                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.25)',
                                },
                            },
                        }}
                    />
                    <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password"
                        label="Password"
                        type="password"
                        id="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                transition: 'all 0.3s',
                                '&:hover': {
                                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                                },
                                '&.Mui-focused': {
                                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.25)',
                                },
                            },
                        }}
                    />
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{
                            mt: 4,
                            mb: 2,
                            py: 1.5,
                            borderRadius: 2,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            fontSize: '1.1rem',
                            fontWeight: 'bold',
                            textTransform: 'none',
                            boxShadow: '0 8px 16px rgba(102, 126, 234, 0.3)',
                            transition: 'all 0.3s',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                                boxShadow: '0 12px 24px rgba(102, 126, 234, 0.4)',
                                transform: 'translateY(-2px)',
                            },
                            '&:active': {
                                transform: 'translateY(0)',
                            },
                        }}
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Masuk'}
                    </Button>
                </Box>


            </Paper>
        </Box>
    );
}
