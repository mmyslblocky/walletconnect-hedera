import Footer from './components/Footer';
import CssBaseline from '@mui/material/CssBaseline';
import NavBar from './components/Navbar';
import { Box, ThemeProvider } from '@mui/material';
import { BrowserRouter as Router } from 'react-router-dom';
import { AllWalletsProvider } from './services/wallets/AllWalletsProvider';
import AppRouter from './AppRouter';
import colorBackground from './assets/colors.png';
import { theme } from './theme';
import { SnackbarProvider } from './contexts/SnackbarContext';
import "./App.css";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <SnackbarProvider>
      <AllWalletsProvider>
        <CssBaseline />
        <Router>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: '100vh',
              backgroundColor: '#222222',
              backgroundImage: `url(${colorBackground})`,
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center'
            }}
          >
            <header>
              <NavBar />
            </header>
            <Box
              flex={1}
              p={3}
            >
              <AppRouter />
            </Box>
            <Footer />
          </Box>
        </Router>
      </AllWalletsProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;