import { Container } from '@mui/material';
import Navbar from './components/Navbar';
import AppRoutes from './routes/AppRoutes';

const App = () => (
  <>
    <Navbar />
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <AppRoutes />
    </Container>
  </>
);

export default App;